import type { StorageBackend } from "./IndexedDBManager.js";
import { isQuotaExceededError } from "./migrations.js";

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

/** Newest entries kept; imports and writes both honor it. */
export const HISTORY_LIMIT = 50;

function messageOf(error: unknown): string {
    return error instanceof Error ? error.message : "The write failed.";
}

/** A corrupted record (old schema or bad manual edit) would break paging. */
function isEntry(value: unknown): value is HistoryEntry {
    const entry = value as Partial<HistoryEntry> | null;
    return (
        typeof entry?.id === "string" &&
        typeof entry.expression === "string" &&
        typeof entry.resultLatex === "string" &&
        Number.isFinite(entry.createdAt)
    );
}

/** Newest first, then highest id, matching the by_createdAt index order. */
function newestFirst(a: HistoryEntry, b: HistoryEntry): number {
    return b.createdAt - a.createdAt || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0);
}

export class HistoryStore {
    #db: StorageBackend;
    #limit = HISTORY_LIMIT;

    constructor(db: StorageBackend) {
        this.#db = db;
    }

    async list(): Promise<HistoryEntry[]> {
        const all = await this.#db.getAll<HistoryEntry>("history");
        return all.filter(isEntry).sort(newestFirst);
    }

    /** One page from the newest entries, continuing strictly after `before`. */
    async page(limit = 20, before?: HistoryCursor): Promise<HistoryPage> {
        const collected: HistoryEntry[] = [];
        if (before) {
            // Entries sharing the cursor's timestamp come after it by id. The
            // index only keys on createdAt, so scan that timestamp group once.
            // shortcut: a store with thousands of entries on one millisecond
            // could page short; the history cap makes that unreachable today.
            const ties = await this.#db.getPage<HistoryEntry>("history", {
                index: "by_createdAt",
                direction: "prev",
                limit: this.#limit + limit,
                lower: before.createdAt,
                upper: before.createdAt,
            });
            collected.push(
                ...ties
                    .filter(
                        (entry) =>
                            isEntry(entry) &&
                            entry.createdAt === before.createdAt &&
                            entry.id < before.id,
                    )
                    .sort(newestFirst)
                    .slice(0, limit),
            );
        }
        if (collected.length < limit) {
            const older = await this.#db.getPage<HistoryEntry>("history", {
                index: "by_createdAt",
                direction: "prev",
                limit: limit - collected.length,
                ...(before ? { upper: before.createdAt, upperOpen: true } : {}),
            });
            collected.push(...older.filter(isEntry).sort(newestFirst));
        }
        const entries = collected.slice(0, limit);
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

    async #deleteMany(ids: string[]): Promise<void> {
        if (ids.length === 0) return;
        if (this.#db.deleteMany) {
            await this.#db.deleteMany("history", ids);
            return;
        }
        for (const id of ids) await this.#db.delete("history", id);
    }

    async #trimOldest(count: number): Promise<number> {
        const oldest = await this.#oldest(count);
        await this.#deleteMany(oldest.map((entry) => entry.id));
        return oldest.length;
    }

    /** Deletes everything past the newest `#limit` entries, walking the index. */
    async #enforceLimit(): Promise<void> {
        const newest = await this.page(this.#limit);
        if (!newest.nextCursor) return;
        const doomed: string[] = [];
        let cursor = newest.nextCursor;
        for (;;) {
            const next = await this.page(100, cursor);
            doomed.push(...next.entries.map((entry) => entry.id));
            if (!next.nextCursor) break;
            cursor = next.nextCursor;
        }
        await this.#deleteMany(doomed);
    }
}
