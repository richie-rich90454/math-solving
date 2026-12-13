import type { StorageBackend } from "./IndexedDBManager.js";
import { isQuotaExceededError, planTrim } from "./migrations.js";

export interface HistoryEntry {
    id: string;
    expression: string;
    resultLatex: string;
    createdAt: number;
}

export interface HistoryPage {
    entries: HistoryEntry[];
    nextCursor: number | null;
}

export type HistoryWriteResult =
    | { ok: true; entry: HistoryEntry; trimmed: number }
    | { ok: false; reason: "quota" | "error"; error: string };

const QUOTA_ATTEMPTS = 5;

function messageOf(error: unknown): string {
    return error instanceof Error ? error.message : "The write failed.";
}

export class HistoryStore {
    #db: StorageBackend;
    #limit = 50;

    constructor(db: StorageBackend) {
        this.#db = db;
    }

    async list(): Promise<HistoryEntry[]> {
        const all = await this.#db.getAll<HistoryEntry>("history");
        return all.sort((a, b) => b.createdAt - a.createdAt);
    }

    /** One page from the newest entries, using the createdAt index cursor. */
    async page(limit = 20, before?: number): Promise<HistoryPage> {
        const entries = await this.#db.getPage<HistoryEntry>("history", {
            index: "by_createdAt",
            direction: "prev",
            limit,
            ...(before !== undefined ? { upper: before, upperOpen: true } : {}),
        });
        const last = entries[entries.length - 1];
        return {
            entries,
            nextCursor: entries.length === limit && last ? last.createdAt : null,
        };
    }

    async add(expression: string, resultLatex: string): Promise<HistoryEntry> {
        const result = await this.addWithResult(expression, resultLatex);
        if (!result.ok) throw new Error(result.error);
        return result.entry;
    }

    /** Same as add, but reports quota failures as a typed result instead of throwing. */
    async addWithResult(expression: string, resultLatex: string): Promise<HistoryWriteResult> {
        const entry: HistoryEntry = {
            id: `history-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            expression,
            resultLatex,
            createdAt: Date.now(),
        };
        const write = await this.#writeWithQuotaRetry(entry);
        if (!write.ok) return write;
        await this.#enforceLimit();
        return { ok: true, entry, trimmed: write.trimmed };
    }

    async remove(id: string): Promise<void> {
        await this.#db.delete("history", id);
    }

    async clear(): Promise<void> {
        await this.#db.clear("history");
    }

    async #writeWithQuotaRetry(
        entry: HistoryEntry,
    ): Promise<
        { ok: true; trimmed: number } | { ok: false; reason: "quota" | "error"; error: string }
    > {
        let trimmed = 0;
        for (let attempt = 0; attempt < QUOTA_ATTEMPTS; attempt++) {
            try {
                await this.#db.put("history", entry);
                return { ok: true, trimmed };
            } catch (error) {
                if (!isQuotaExceededError(error)) {
                    return { ok: false, reason: "error", error: messageOf(error) };
                }
                const removed = await this.#trimOldest(Math.max(1, Math.ceil(this.#limit / 5)));
                if (removed === 0) {
                    return { ok: false, reason: "quota", error: "Storage is full." };
                }
                trimmed += removed;
            }
        }
        return { ok: false, reason: "quota", error: "Storage is full." };
    }

    async #oldest(limit: number): Promise<HistoryEntry[]> {
        try {
            return await this.#db.getPage<HistoryEntry>("history", {
                index: "by_createdAt",
                direction: "next",
                limit,
            });
        } catch {
            // Databases created before the createdAt index existed.
            const all = await this.#db.getAll<HistoryEntry>("history");
            return all.sort((a, b) => a.createdAt - b.createdAt).slice(0, limit);
        }
    }

    async #trimOldest(count: number): Promise<number> {
        const oldest = await this.#oldest(count);
        for (const entry of oldest) await this.#db.delete("history", entry.id);
        return oldest.length;
    }

    async #enforceLimit(): Promise<void> {
        const all = await this.list();
        for (const id of planTrim(all, this.#limit)) await this.#db.delete("history", id);
    }
}
