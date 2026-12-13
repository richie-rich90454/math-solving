import type { StorageBackend } from "./IndexedDBManager.js";
import { isQuotaExceededError, planTrim } from "./migrations.js";

export interface HistoryEntry {
    id: string;
    expression: string;
    resultLatex: string;
    createdAt: number;
}

export interface HistoryCursor {
    createdAt: number;
    id: string;
}

export interface HistoryPage {
    entries: HistoryEntry[];
    nextCursor: HistoryCursor | null;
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
        // A corrupted record (from an old schema or a bad manual edit) would make
        // the sort comparator produce NaN and break cursor paging.
        return all
            .filter(
                (entry): entry is HistoryEntry =>
                    typeof entry?.id === "string" &&
                    typeof entry.expression === "string" &&
                    typeof entry.resultLatex === "string" &&
                    Number.isFinite(entry.createdAt),
            )
            .sort((a, b) => b.createdAt - a.createdAt || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0));
    }

    /** One page from the newest entries, continuing strictly after `before`. */
    async page(limit = 20, before?: HistoryCursor): Promise<HistoryPage> {
        const all = await this.list();
        let start = 0;
        if (before) {
            start = all.findIndex(
                (entry) =>
                    entry.createdAt < before.createdAt ||
                    (entry.createdAt === before.createdAt && entry.id < before.id),
            );
            if (start < 0) start = all.length;
        }
        const entries = all.slice(start, start + limit);
        const last = entries[entries.length - 1];
        return {
            entries,
            nextCursor:
                entries.length === limit && last
                    ? { createdAt: last.createdAt, id: last.id }
                    : null,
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
                // Trimming on the last attempt would only destroy data: the
                // retry that could have used the freed space never happens.
                if (attempt === QUOTA_ATTEMPTS - 1) break;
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
