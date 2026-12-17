import { describe, expect, it, vi } from "vitest";
import { HistoryStore, type HistoryEntry } from "../src/storage/HistoryStore.js";
import type { PageOptions, StorageBackend, StorageEntry } from "../src/storage/IndexedDBManager.js";
import { PreferencesStore } from "../src/storage/PreferencesStore.js";
import { PracticeStore } from "../src/storage/PracticeStore.js";
import {
    applyMigrations,
    isQuotaExceededError,
    mergeRecords,
    planTrim,
    planUpgrade,
    type UpgradeDatabase,
    type UpgradeTransaction,
} from "../src/storage/migrations.js";
import {
    createSnapshot,
    exportSnapshot,
    exportSnapshotJson,
    importSnapshot,
    MAX_SNAPSHOT_LENGTH,
    MAX_SNAPSHOT_RECORDS,
    mergeSnapshot,
    parseSnapshot,
    restoreSnapshot,
    serializeSnapshot,
    validateSnapshot,
} from "../src/storage/snapshot.js";
import { APP_STORAGE_KEYS, deleteIndexedDatabase, eraseAllData } from "../src/storage/erase.js";
import { APP_DB_NAME, LEGACY_DB_NAME } from "../src/storage/appDb.js";
import type { PracticeSession } from "../src/types/index.js";

/*
 * jsdom does not implement IndexedDB, so the real upgrade transaction, cursor
 * paging and legacy database copy cannot be integration-tested here. This file
 * tests the pure migration/snapshot helpers plus HistoryStore against an
 * in-memory StorageBackend.
 */

class MemoryBackend implements StorageBackend {
    data = new Map<string, Map<string, unknown>>();
    quotaFailures = 0;
    deleteManyCalls: string[][] = [];

    #bucket(store: string): Map<string, unknown> {
        let bucket = this.data.get(store);
        if (!bucket) {
            bucket = new Map();
            this.data.set(store, bucket);
        }
        return bucket;
    }

    async put<T>(store: string, value: T & { id: string }): Promise<void> {
        if (this.quotaFailures > 0) {
            this.quotaFailures--;
            const error = new Error("quota") as Error & { name: string };
            error.name = "QuotaExceededError";
            throw error;
        }
        this.#bucket(store).set(value.id, structuredClone(value));
    }

    async get<T>(store: string, id: string): Promise<T | undefined> {
        return this.#bucket(store).get(id) as T | undefined;
    }

    async getAll<T>(store: string): Promise<T[]> {
        return [...this.#bucket(store).values()] as T[];
    }

    // Mimics an IndexedDB cursor: honors every bound flag and orders equal
    // index keys by primary key, descending in the "prev" direction.
    async getPage<T>(store: string, options: PageOptions): Promise<T[]> {
        const key = options.index?.replace(/^by_/, "") ?? "id";
        const compare = (a: unknown, b: unknown): number => {
            if (typeof a === "number" && typeof b === "number") return a - b;
            return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0;
        };
        const within = (value: unknown): boolean => {
            if (options.lower !== undefined) {
                const lower = compare(value, options.lower);
                if (options.lowerOpen ? lower <= 0 : lower < 0) return false;
            }
            if (options.upper !== undefined) {
                const upper = compare(value, options.upper);
                if (options.upperOpen ? upper >= 0 : upper > 0) return false;
            }
            return true;
        };
        const direction = options.direction === "prev" ? -1 : 1;
        const keyOf = (row: Record<string, unknown>): unknown => row[key];
        return ([...this.#bucket(store).values()] as Record<string, unknown>[])
            .filter((row) => within(keyOf(row)))
            .sort((a, b) => {
                const byKey = compare(keyOf(a), keyOf(b));
                if (byKey !== 0) return byKey * direction;
                return (
                    (String(a.id) < String(b.id) ? -1 : String(a.id) > String(b.id) ? 1 : 0) *
                    direction
                );
            })
            .slice(0, options.limit) as T[];
    }

    async delete(store: string, id: string): Promise<void> {
        this.#bucket(store).delete(id);
    }

    async deleteMany(store: string, ids: string[]): Promise<void> {
        this.deleteManyCalls.push(ids);
        for (const id of ids) this.#bucket(store).delete(id);
    }

    async putAll(entries: StorageEntry[]): Promise<void> {
        for (const { store, value } of entries) {
            this.#bucket(store).set(value.id, structuredClone(value));
        }
    }

    async clear(store: string): Promise<void> {
        this.#bucket(store).clear();
    }
}

/** Proves a code path only reads through the index, never the whole store. */
class IndexOnlyBackend extends MemoryBackend {
    override async getAll<T>(): Promise<T[]> {
        throw new Error("getAll must not be used.");
    }
}

class FailingPutAllBackend extends MemoryBackend {
    override async putAll(): Promise<void> {
        throw new Error("Storage is full.");
    }
}

class StringFailingPutAllBackend extends MemoryBackend {
    override async putAll(): Promise<void> {
        throw "boom";
    }
}

/** A backend with only the required methods: no bulk delete or bulk write. */
class MinimalBackend implements StorageBackend {
    #inner: MemoryBackend;

    constructor(inner: MemoryBackend) {
        this.#inner = inner;
    }

    put<T>(store: string, value: T & { id: string }): Promise<void> {
        return this.#inner.put(store, value);
    }

    get<T>(store: string, id: string): Promise<T | undefined> {
        return this.#inner.get(store, id);
    }

    getAll<T>(store: string): Promise<T[]> {
        return this.#inner.getAll(store);
    }

    getPage<T>(store: string, options: PageOptions): Promise<T[]> {
        return this.#inner.getPage(store, options);
    }

    delete(store: string, id: string): Promise<void> {
        return this.#inner.delete(store, id);
    }

    clear(store: string): Promise<void> {
        return this.#inner.clear(store);
    }
}

function fakeUpgradeDatabase(existing: Record<string, string[]> = {}): {
    db: UpgradeDatabase;
    tx: UpgradeTransaction;
    stores: Map<string, Set<string>>;
} {
    const stores = new Map<string, Set<string>>();
    for (const [name, indexes] of Object.entries(existing)) stores.set(name, new Set(indexes));

    const db = {
        objectStoreNames: { contains: (name: string) => stores.has(name) },
        createObjectStore(name: string) {
            if (stores.has(name)) throw new Error(`Store ${name} already exists.`);
            stores.set(name, new Set());
            return {};
        },
    } as unknown as UpgradeDatabase;

    const tx = {
        objectStore(name: string) {
            const indexes = stores.get(name);
            if (!indexes) throw new Error(`Store ${name} does not exist.`);
            return {
                indexNames: { contains: (index: string) => indexes.has(index) },
                createIndex(index: string) {
                    if (indexes.has(index)) throw new Error(`Index ${index} already exists.`);
                    indexes.add(index);
                },
            };
        },
    };

    return { db, tx, stores };
}

function historyEntry(id: string, createdAt: number): HistoryEntry {
    return { id, expression: "1+1", resultLatex: "2", createdAt };
}

const session: PracticeSession = {
    id: "session-1",
    date: 10,
    problems: [{ problemId: "p1", correct: true, timeMs: 100 }],
    score: 100,
};

const preferences = { id: "user", theme: "dark", fontSize: 16 };

describe("migrations", () => {
    it("plans only the steps between versions", () => {
        expect(planUpgrade(0, 3).map((step) => step.version)).toEqual([1, 2, 3]);
        expect(planUpgrade(2, 3).map((step) => step.version)).toEqual([3]);
        expect(planUpgrade(3, 3)).toEqual([]);
    });

    it("creates the full schema from scratch", () => {
        const { db, tx, stores } = fakeUpgradeDatabase();
        expect(applyMigrations(db, tx, 0, 3)).toBe(3);
        expect([...stores.keys()].sort()).toEqual(["history", "preferences", "sessions"]);
        expect(stores.get("history")).toEqual(new Set(["by_createdAt"]));
        expect(stores.get("sessions")).toEqual(new Set(["by_date"]));
    });

    it("is idempotent when re-run", () => {
        const { db, tx, stores } = fakeUpgradeDatabase();
        applyMigrations(db, tx, 0, 3);
        expect(() => applyMigrations(db, tx, 0, 3)).not.toThrow();
        expect(stores.size).toBe(3);
        expect(stores.get("history")?.size).toBe(1);
    });

    it("adds indexes to an existing v2 database without recreating stores", () => {
        const { db, tx, stores } = fakeUpgradeDatabase({
            sessions: [],
            preferences: [],
            history: [],
        });
        applyMigrations(db, tx, 2, 3);
        expect(stores.get("history")).toEqual(new Set(["by_createdAt"]));
        expect(stores.get("sessions")).toEqual(new Set(["by_date"]));
        expect(stores.get("preferences")).toEqual(new Set());
    });

    it("skips indexes for stores that do not exist", () => {
        const { db, tx, stores } = fakeUpgradeDatabase({ history: [] });
        applyMigrations(db, tx, 2, 3);
        expect(stores.get("history")).toEqual(new Set(["by_createdAt"]));
        expect(stores.has("sessions")).toBe(false);
    });

    it("merges legacy records without overwriting current ids", () => {
        expect(
            mergeRecords(
                [{ id: "a", value: 1 }],
                [
                    { id: "a", value: 2 },
                    { id: "b", value: 3 },
                ],
            ),
        ).toEqual([
            { id: "a", value: 1 },
            { id: "b", value: 3 },
        ]);
    });

    it("creates indexes declared on a store plan", () => {
        const { db, tx, stores } = fakeUpgradeDatabase();
        applyMigrations(db, tx, 0, 1, [
            {
                version: 1,
                stores: [{ name: "items", indexes: [{ name: "by_name", keyPath: "name" }] }],
            },
        ]);
        expect(stores.get("items")).toEqual(new Set(["by_name"]));
    });
});

describe("quota helpers", () => {
    it("plans trims of the oldest entries", () => {
        const entries = [historyEntry("a", 1), historyEntry("b", 3), historyEntry("c", 2)];
        expect(planTrim(entries, 2)).toEqual(["a"]);
        expect(planTrim(entries, 3)).toEqual([]);
        expect(planTrim(entries, 0)).toEqual(["b", "c", "a"]);
    });

    it("detects quota errors by name and legacy code", () => {
        const named = new Error("full") as Error & { name: string };
        named.name = "QuotaExceededError";
        expect(isQuotaExceededError(named)).toBe(true);
        expect(isQuotaExceededError(new DOMException("full", "QuotaExceededError"))).toBe(true);
        expect(isQuotaExceededError({ code: 22 })).toBe(true);
        expect(isQuotaExceededError(new Error("other"))).toBe(false);
        expect(isQuotaExceededError(null)).toBe(false);
    });
});

describe("HistoryStore", () => {
    it("pages through history newest-first with a cursor", async () => {
        const backend = new MemoryBackend();
        for (let i = 0; i < 5; i++) await backend.put("history", historyEntry(`h${i}`, i));
        const store = new HistoryStore(backend);

        const first = await store.page(2);
        expect(first.entries.map((entry) => entry.createdAt)).toEqual([4, 3]);
        expect(first.nextCursor).toEqual({ createdAt: 3, id: "h3" });

        const second = await store.page(2, first.nextCursor ?? undefined);
        expect(second.entries.map((entry) => entry.createdAt)).toEqual([2, 1]);
        expect(second.nextCursor).toEqual({ createdAt: 1, id: "h1" });

        const last = await store.page(2, second.nextCursor ?? undefined);
        expect(last.entries.map((entry) => entry.createdAt)).toEqual([0]);
        expect(last.nextCursor).toBeNull();
    });

    it("does not drop or duplicate entries that share a createdAt", async () => {
        const backend = new MemoryBackend();
        for (const [id, createdAt] of [
            ["a", 5],
            ["b", 4],
            ["c", 4],
            ["d", 4],
            ["e", 3],
        ] as const) {
            await backend.put("history", historyEntry(id, createdAt));
        }
        const store = new HistoryStore(backend);

        const seen: string[] = [];
        let cursor = await store.page(2);
        seen.push(...cursor.entries.map((entry) => entry.id));
        while (cursor.nextCursor) {
            cursor = await store.page(2, cursor.nextCursor);
            seen.push(...cursor.entries.map((entry) => entry.id));
        }
        expect(seen.sort()).toEqual(["a", "b", "c", "d", "e"]);
    });

    it("ignores corrupted history records when listing and paging", async () => {
        const backend = new MemoryBackend();
        await backend.put("history", historyEntry("good-1", 2));
        await backend.put("history", { id: "missing-fields" } as unknown as HistoryEntry);
        await backend.put("history", {
            id: "bad-date",
            expression: "1+1",
            resultLatex: "2",
            createdAt: "nope",
        } as unknown as HistoryEntry);
        await backend.put("history", historyEntry("good-2", 1));
        const store = new HistoryStore(backend);

        expect((await store.list()).map((entry) => entry.id)).toEqual(["good-1", "good-2"]);
        expect((await store.page(10)).entries.map((entry) => entry.id)).toEqual([
            "good-1",
            "good-2",
        ]);
    });

    it("trims the oldest entries and retries after a quota error", async () => {
        const backend = new MemoryBackend();
        for (let i = 0; i < 12; i++) await backend.put("history", historyEntry(`h${i}`, i));
        backend.quotaFailures = 1;
        const store = new HistoryStore(backend);

        const result = await store.addWithResult("2+2", "4");
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.trimmed).toBe(10);
        expect(await backend.get("history", "h0")).toBeUndefined();
        expect(await backend.get("history", "h10")).toBeDefined();
        expect(result.entry.expression).toBe("2+2");
    });

    it("does not trim on the final quota attempt that cannot succeed", async () => {
        const backend = new MemoryBackend();
        for (let i = 0; i < 50; i++) await backend.put("history", historyEntry(`h${i}`, i));
        backend.quotaFailures = 5;
        const store = new HistoryStore(backend);

        const result = await store.addWithResult("2+2", "4");
        expect(result).toEqual({ ok: false, reason: "quota", error: "Storage is full." });
        // Four retries trimmed ten each; the fifth failure must not delete more.
        expect(await backend.getAll("history")).toHaveLength(10);
    });

    it("returns a typed quota result when nothing can be trimmed", async () => {
        const backend = new MemoryBackend();
        backend.quotaFailures = 5;
        const store = new HistoryStore(backend);

        const result = await store.addWithResult("2+2", "4");
        expect(result).toEqual({ ok: false, reason: "quota", error: "Storage is full." });
    });

    it("still rejects from add() for backwards compatibility", async () => {
        const backend = new MemoryBackend();
        backend.quotaFailures = 1;
        const store = new HistoryStore(backend);
        await expect(store.add("2+2", "4")).rejects.toThrow("Storage is full.");
    });

    it("pages from the by_createdAt index without reading the whole store", async () => {
        const backend = new IndexOnlyBackend();
        for (let i = 0; i < 5; i++) await backend.put("history", historyEntry(`h${i}`, i));
        const store = new HistoryStore(backend);

        const first = await store.page(2);
        expect(first.entries.map((entry) => entry.id)).toEqual(["h4", "h3"]);
        const second = await store.page(2, first.nextCursor ?? undefined);
        expect(second.entries.map((entry) => entry.id)).toEqual(["h2", "h1"]);
    });

    it("trims entries past the limit through the index in one batched delete", async () => {
        const backend = new MemoryBackend();
        for (let i = 0; i < 55; i++) await backend.put("history", historyEntry(`h${i}`, i));
        const store = new HistoryStore(backend);

        await store.add("2+2", "4");

        const remaining = await backend.getAll<HistoryEntry>("history");
        expect(remaining).toHaveLength(50);
        expect(remaining.map((entry) => entry.id)).not.toContain("h0");
        expect(backend.deleteManyCalls).toHaveLength(1);
        expect(backend.deleteManyCalls[0]).toHaveLength(6);
    });

    it("walks every page when trimming far past the limit", async () => {
        const backend = new MemoryBackend();
        for (let i = 0; i < 260; i++) await backend.put("history", historyEntry(`h${i}`, i));
        const store = new HistoryStore(backend);

        await store.add("2+2", "4");

        expect(await backend.getAll("history")).toHaveLength(50);
    });

    it("falls back to getAll when the index paging fails while trimming", async () => {
        class FlakyIndexBackend extends MemoryBackend {
            failures = 1;
            override async getPage<T>(store: string, options: PageOptions): Promise<T[]> {
                if (this.failures > 0) {
                    this.failures--;
                    throw new Error("index unavailable");
                }
                return super.getPage(store, options);
            }
        }
        const backend = new FlakyIndexBackend();
        for (let i = 0; i < 12; i++) await backend.put("history", historyEntry(`h${i}`, i));
        backend.quotaFailures = 1;
        const store = new HistoryStore(backend);

        const result = await store.addWithResult("2+2", "4");
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.trimmed).toBe(10);
        expect(await backend.get("history", "h0")).toBeUndefined();
    });

    it("deletes trimmed entries one by one when the backend has no bulk delete", async () => {
        const inner = new MemoryBackend();
        for (let i = 0; i < 55; i++) await inner.put("history", historyEntry(`h${i}`, i));
        const store = new HistoryStore(new MinimalBackend(inner));

        await store.add("2+2", "4");

        expect(await inner.getAll("history")).toHaveLength(50);
        expect(await inner.get("history", "h0")).toBeUndefined();
    });

    it("reports a generic message for a non-Error write failure", async () => {
        class ThrowingBackend extends MemoryBackend {
            override async put(): Promise<void> {
                throw "boom";
            }
        }
        const result = await new HistoryStore(new ThrowingBackend()).addWithResult("1", "1");
        expect(result).toEqual({ ok: false, reason: "error", error: "The write failed." });
    });

    it("ignores a null history record", async () => {
        const backend = new MemoryBackend();
        backend.data.set("history", new Map([["null", null]]));
        expect(await new HistoryStore(backend).list()).toEqual([]);
    });

    it("removes and clears entries", async () => {
        const backend = new MemoryBackend();
        await backend.put("history", historyEntry("a", 1));
        await backend.put("history", historyEntry("b", 2));
        const store = new HistoryStore(backend);
        await store.remove("a");
        expect(await backend.getAll("history")).toHaveLength(1);
        await store.clear();
        expect(await backend.getAll("history")).toEqual([]);
    });

    it("reports the message of a non-quota Error", async () => {
        class FailingBackend extends MemoryBackend {
            override async put(): Promise<void> {
                throw new Error("disk on fire");
            }
        }
        const result = await new HistoryStore(new FailingBackend()).addWithResult("1", "1");
        expect(result).toEqual({ ok: false, reason: "error", error: "disk on fire" });
    });

    it("orders duplicate index rows deterministically", async () => {
        class DuplicateTieBackend extends MemoryBackend {
            override async getPage<T>(store: string, options: PageOptions): Promise<T[]> {
                const rows = await super.getPage<T>(store, options);
                return options.lower !== undefined && options.upper !== undefined
                    ? [...rows, ...rows]
                    : rows;
            }
        }
        const backend = new DuplicateTieBackend();
        for (const [id, createdAt] of [
            ["a", 5],
            ["b", 4],
            ["c", 4],
            ["d", 4],
            ["e", 3],
        ] as const) {
            await backend.put("history", historyEntry(id, createdAt));
        }
        const page = await new HistoryStore(backend).page(2, { createdAt: 4, id: "e" });
        expect(page.entries.map((entry) => entry.id)).toEqual(["d", "d"]);
    });
});

describe("snapshots", () => {
    it("validates and round-trips a full snapshot", () => {
        const snapshot = createSnapshot({
            history: [historyEntry("h1", 1)],
            sessions: [session],
            preferences: [preferences],
            exportedAt: 5,
        });
        const parsed = parseSnapshot(serializeSnapshot(snapshot));
        expect(parsed.ok).toBe(true);
        if (!parsed.ok) return;
        expect(parsed.snapshot.history).toHaveLength(1);
        expect(parsed.snapshot.sessions[0]?.id).toBe("session-1");
        expect(parsed.snapshot.preferences[0]?.theme).toBe("dark");
    });

    it("rejects malformed snapshots", () => {
        expect(parseSnapshot("{not json").ok).toBe(false);
        expect(validateSnapshot(null).ok).toBe(false);
        expect(validateSnapshot({ history: "nope" }).ok).toBe(false);
        const invalid = validateSnapshot({ history: [{ id: 1 }] });
        expect(invalid.ok).toBe(false);
        if (invalid.ok) return;
        expect(invalid.errors).toContain("history[0] is invalid.");
    });

    it("rejects an oversized snapshot before parsing it", () => {
        const oversized = "x".repeat(MAX_SNAPSHOT_LENGTH + 1);
        const result = parseSnapshot(oversized);
        expect(result.ok).toBe(false);
        if (result.ok) return;
        expect(result.errors[0]).toContain("Snapshot is too large");
    });

    it("treats missing collections as empty", () => {
        const result = validateSnapshot({ version: 1, exportedAt: 0 });
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.snapshot).toMatchObject({ history: [], sessions: [], preferences: [] });
    });

    it("merges by id, letting newer records win", () => {
        const merged = mergeSnapshot(
            {
                history: [historyEntry("h1", 5)],
                sessions: [session],
                preferences: [{ ...preferences, theme: "light" }],
            },
            createSnapshot({
                history: [historyEntry("h1", 10), historyEntry("h2", 3)],
                sessions: [{ ...session, date: 20, score: 80 }],
                preferences: [preferences],
            }),
        );
        expect(merged.history.map((entry) => entry.id).sort()).toEqual(["h1", "h2"]);
        expect(merged.history.find((entry) => entry.id === "h1")?.createdAt).toBe(10);
        expect(merged.sessions[0]?.score).toBe(80);
        expect(merged.preferences[0]?.theme).toBe("dark");
        expect(merged.stats.history).toEqual({ added: 1, updated: 1, kept: 0 });
    });

    it("exports from and imports into a backend", async () => {
        const source = new MemoryBackend();
        await source.put("history", historyEntry("h1", 1));
        await source.put("sessions", session);
        await source.put("preferences", preferences);

        const json = serializeSnapshot(await exportSnapshot(source));
        const target = new MemoryBackend();
        const imported = await importSnapshot(target, json);
        expect(imported.ok).toBe(true);
        expect(await target.getAll("history")).toHaveLength(1);
        expect(await target.getAll("sessions")).toHaveLength(1);
        expect(await target.getAll("preferences")).toHaveLength(1);

        const again = await importSnapshot(target, json);
        expect(again.ok).toBe(true);
        expect(await target.getAll("history")).toHaveLength(1);
    });

    it("returns validation errors instead of writing on import", async () => {
        const target = new MemoryBackend();
        const result = await importSnapshot(target, JSON.stringify({ history: [{ id: 1 }] }));
        expect(result.ok).toBe(false);
        expect(await target.getAll("history")).toEqual([]);
    });

    it("rejects an array as the snapshot root", () => {
        expect(validateSnapshot([]).ok).toBe(false);
    });

    it("rejects a non-number version or exportedAt", () => {
        const version = validateSnapshot({ version: "1" });
        expect(version.ok).toBe(false);
        if (version.ok) return;
        expect(version.errors).toContain("version must be a number.");

        const exported = validateSnapshot({ exportedAt: "today" });
        expect(exported.ok).toBe(false);
        if (exported.ok) return;
        expect(exported.errors).toContain("exportedAt must be a number.");
    });

    it("rejects invalid sessions, problems, preferences and history records", () => {
        expect(validateSnapshot({ sessions: [null] }).ok).toBe(false);
        expect(
            validateSnapshot({ sessions: [{ id: "s", date: 1, score: 2, problems: "x" }] }).ok,
        ).toBe(false);
        expect(
            validateSnapshot({
                sessions: [
                    { id: "s", date: 1, score: 2, problems: [{ problemId: 1, correct: true }] },
                ],
            }).ok,
        ).toBe(false);
        expect(validateSnapshot({ preferences: [{ id: "u" }] }).ok).toBe(false);
        expect(validateSnapshot({ history: [{ id: "h" }] }).ok).toBe(false);
    });

    it("keeps default metadata when creating a snapshot", () => {
        const snapshot = createSnapshot({ history: [], sessions: [], preferences: [] });
        expect(snapshot.version).toBe(1);
        expect(typeof snapshot.exportedAt).toBe("number");
        expect(
            createSnapshot({ history: [], sessions: [], preferences: [], version: 2 }).version,
        ).toBe(2);
    });

    it("rejects collections above the record cap with a clear reason", async () => {
        const history = Array.from({ length: MAX_SNAPSHOT_RECORDS + 1 }, (_, i) =>
            historyEntry(`h${i}`, i),
        );
        const result = validateSnapshot({ history });
        expect(result.ok).toBe(false);
        if (result.ok) return;
        expect(result.errors).toContain(
            `history must contain at most ${MAX_SNAPSHOT_RECORDS} records, got ${MAX_SNAPSHOT_RECORDS + 1}.`,
        );

        const target = new MemoryBackend();
        const imported = await importSnapshot(target, JSON.stringify({ history }));
        expect(imported.ok).toBe(false);
        expect(await target.getAll("history")).toEqual([]);
    });

    it("accepts exactly the record cap", () => {
        const history = Array.from({ length: MAX_SNAPSHOT_RECORDS }, (_, i) =>
            historyEntry(`h${i}`, i),
        );
        expect(validateSnapshot({ history }).ok).toBe(true);
    });

    it("does not pollute prototypes from hostile keys", () => {
        const json =
            '{"history":[{"id":"__proto__","expression":"x","resultLatex":"y","createdAt":1,"__proto__":{"polluted":true}}],"__proto__":{"polluted":true}}';
        const parsed = parseSnapshot(json);
        expect(parsed.ok).toBe(true);
        expect(({} as Record<string, unknown>).polluted).toBeUndefined();
        expect(Object.prototype).not.toHaveProperty("polluted");
    });

    it("writes nothing when the batched import fails", async () => {
        const target = new FailingPutAllBackend();
        const snapshot = serializeSnapshot(
            createSnapshot({
                history: [historyEntry("h1", 1)],
                sessions: [session],
                preferences: [preferences],
            }),
        );
        const result = await importSnapshot(target, snapshot);
        expect(result).toEqual({ ok: false, errors: ["Storage is full."] });
        expect([...target.data.values()].every((bucket) => bucket.size === 0)).toBe(true);
    });

    it("imports one record at a time when the backend has no bulk write", async () => {
        const inner = new MemoryBackend();
        const snapshot = serializeSnapshot(
            createSnapshot({
                history: [historyEntry("h1", 1)],
                sessions: [session],
                preferences: [preferences],
            }),
        );
        const result = await importSnapshot(new MinimalBackend(inner), snapshot);
        expect(result.ok).toBe(true);
        expect(await inner.getAll("history")).toHaveLength(1);
        expect(await inner.getAll("sessions")).toHaveLength(1);
        expect(await inner.getAll("preferences")).toHaveLength(1);
    });

    it("reports a generic import failure for a non-Error", async () => {
        const snapshot = serializeSnapshot(
            createSnapshot({ history: [historyEntry("h1", 1)], sessions: [], preferences: [] }),
        );
        expect(await importSnapshot(new StringFailingPutAllBackend(), snapshot)).toEqual({
            ok: false,
            errors: ["Import failed."],
        });
    });

    it("keeps current records that are newer than the import", () => {
        const merged = mergeSnapshot(
            {
                history: [historyEntry("h1", 10)],
                sessions: [{ ...session, date: 20 }],
                preferences: [preferences],
            },
            createSnapshot({
                history: [historyEntry("h1", 5)],
                sessions: [{ ...session, date: 5 }],
                preferences: [{ ...preferences, theme: "light" }],
            }),
        );
        expect(merged.stats.history).toEqual({ added: 0, updated: 0, kept: 1 });
        expect(merged.stats.sessions).toEqual({ added: 0, updated: 0, kept: 1 });
        expect(merged.stats.preferences).toEqual({ added: 0, updated: 1, kept: 0 });
        expect(merged.preferences[0]?.theme).toBe("light");
    });

    it("backs up and restores through the JSON helpers", async () => {
        const source = new MemoryBackend();
        await source.put("history", historyEntry("h1", 1));
        await source.put("sessions", session);
        await source.put("preferences", preferences);

        const json = await exportSnapshotJson(source);
        const target = new MemoryBackend();
        const restored = await restoreSnapshot(target, json);

        expect(restored.ok).toBe(true);
        expect(await target.getAll("history")).toHaveLength(1);
        expect(await target.getAll("sessions")).toHaveLength(1);
        expect(await target.getAll("preferences")).toHaveLength(1);
    });

    it("trims an oversized history import to the store cap with a warning", async () => {
        const target = new MemoryBackend();
        const history = Array.from({ length: 60 }, (_, i) => historyEntry(`h${i}`, i));
        const result = await importSnapshot(target, JSON.stringify({ history }));
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.warnings[0]).toContain("trimmed to the newest 50");
        const stored = await target.getAll<HistoryEntry>("history");
        expect(stored).toHaveLength(50);
        expect(stored.map((entry) => entry.id)).not.toContain("h0");
    });
});

describe("eraseAllData", () => {
    it("clears the injected stores, deletes the legacy database and empties both storages", async () => {
        const db = new MemoryBackend();
        await db.put("history", historyEntry("h1", 1));
        const cleared = vi.fn();
        const sessionCleared = vi.fn();
        const deleted: string[] = [];

        await eraseAllData({
            db,
            storage: { clear: cleared },
            session: { clear: sessionCleared },
            deleteDatabase: async (name) => void deleted.push(name),
        });

        expect(await db.getAll("history")).toEqual([]);
        // The legacy database would otherwise be copied back on the next start.
        expect(deleted).toEqual([LEGACY_DB_NAME]);
        expect(cleared).toHaveBeenCalledTimes(1);
        expect(sessionCleared).toHaveBeenCalledTimes(1);
    });

    it("deletes the whole app database as well when no backend is injected", async () => {
        const deleted: string[] = [];
        await eraseAllData({
            storage: { clear() {} },
            session: { clear() {} },
            deleteDatabase: async (name) => void deleted.push(name),
        });
        expect(deleted).toEqual([APP_DB_NAME, LEGACY_DB_NAME]);
    });

    it("still clears the storages when the legacy deletion fails", async () => {
        const cleared = vi.fn();
        const sessionCleared = vi.fn();
        await eraseAllData({
            db: new MemoryBackend(),
            storage: { clear: cleared },
            session: { clear: sessionCleared },
            deleteDatabase: async () => {
                throw new Error("blocked");
            },
        });
        expect(cleared).toHaveBeenCalled();
        expect(sessionCleared).toHaveBeenCalled();
    });

    it("keeps clearing the other storage when one clear throws", async () => {
        const sessionCleared = vi.fn();
        await eraseAllData({
            db: new MemoryBackend(),
            storage: {
                clear: () => {
                    throw new Error("blocked");
                },
            },
            session: { clear: sessionCleared },
            deleteDatabase: async () => {},
        });
        expect(sessionCleared).toHaveBeenCalled();
    });

    it("uses the real storages by default", async () => {
        localStorage.setItem("a", "1");
        sessionStorage.setItem("b", "2");
        await eraseAllData({ db: new MemoryBackend(), deleteDatabase: async () => {} });
        expect(localStorage.length).toBe(0);
        expect(sessionStorage.length).toBe(0);
    });

    it("deletes an IndexedDB database through the request callbacks", async () => {
        const requests: {
            onsuccess?: () => void;
            onerror?: () => void;
            onblocked?: () => void;
            error?: Error;
        }[] = [];
        Object.defineProperty(globalThis, "indexedDB", {
            configurable: true,
            value: {
                deleteDatabase: () => {
                    const request = {};
                    requests.push(request);
                    return request;
                },
            },
        });
        try {
            const ok = deleteIndexedDatabase("a");
            requests[0]?.onsuccess?.();
            await expect(ok).resolves.toBeUndefined();

            const blocked = deleteIndexedDatabase("b");
            requests[1]?.onblocked?.();
            await expect(blocked).resolves.toBeUndefined();

            const failed = deleteIndexedDatabase("c");
            requests[2]!.error = new Error("cannot delete");
            requests[2]?.onerror?.();
            await expect(failed).rejects.toThrow("cannot delete");

            const generic = deleteIndexedDatabase("d");
            requests[3]?.onerror?.();
            await expect(generic).rejects.toThrow("Could not delete the database.");
        } finally {
            Reflect.deleteProperty(globalThis, "indexedDB");
        }
    });

    it("survives storages that cannot be accessed", async () => {
        const local = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
        const session = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
        Object.defineProperty(globalThis, "localStorage", {
            configurable: true,
            get() {
                throw new Error("blocked");
            },
        });
        Object.defineProperty(globalThis, "sessionStorage", {
            configurable: true,
            get() {
                throw new Error("blocked");
            },
        });
        try {
            await expect(
                eraseAllData({ db: new MemoryBackend(), deleteDatabase: async () => {} }),
            ).resolves.toBeUndefined();
        } finally {
            if (local) Object.defineProperty(globalThis, "localStorage", local);
            if (session) Object.defineProperty(globalThis, "sessionStorage", session);
        }
    });
});

describe("APP_STORAGE_KEYS", () => {
    // Raw sources, so a key added in any file (even one owned by another
    // change) is discovered without importing that module.
    const sources = import.meta.glob("../src/**/*.{ts,tsx}", {
        query: "?raw",
        import: "default",
        eager: true,
    }) as Record<string, string>;
    const KEY_LITERAL = /["'`](kalveriel-[a-z0-9-]+|openmathsolver-[a-z0-9-]+)["'`]/g;
    const used = new Set<string>();
    for (const [path, source] of Object.entries(sources)) {
        // The list under test cannot vouch for itself.
        if (path.endsWith("storage/erase.ts")) continue;
        for (const match of source.matchAll(KEY_LITERAL)) used.add(match[1]!);
    }
    const listed = APP_STORAGE_KEYS as readonly string[];

    it("finds the keys used across the app", () => {
        expect(used.size).toBeGreaterThan(10);
    });

    it("lists every localStorage key literal used under src/", () => {
        expect([...used].sort().filter((key) => !listed.includes(key))).toEqual([]);
    });

    it("has no duplicate or stale entries", () => {
        expect(new Set(APP_STORAGE_KEYS).size).toBe(APP_STORAGE_KEYS.length);
        expect(APP_STORAGE_KEYS.filter((key) => !used.has(key))).toEqual([]);
    });
});

describe("PreferencesStore", () => {
    it("returns valid saved preferences", async () => {
        const backend = new MemoryBackend();
        await backend.put("preferences", { id: "user", theme: "dark", fontSize: 18 });
        expect(await new PreferencesStore(backend).load()).toEqual({ theme: "dark", fontSize: 18 });
    });

    it("ignores corrupted saved values", async () => {
        const backend = new MemoryBackend();
        await backend.put("preferences", { id: "user", theme: 42, fontSize: "big" });
        expect(await new PreferencesStore(backend).load()).toBeUndefined();
    });

    it("saves and reloads preferences", async () => {
        const backend = new MemoryBackend();
        const store = new PreferencesStore(backend);
        await store.save({ id: "user", theme: "light", fontSize: 14 });
        expect(await store.load()).toEqual({ theme: "light", fontSize: 14 });
    });

    it("rejects a non-finite font size", async () => {
        const backend = new MemoryBackend();
        await backend.put("preferences", { id: "user", theme: "light", fontSize: Infinity });
        expect(await new PreferencesStore(backend).load()).toBeUndefined();
    });
});

describe("PracticeStore", () => {
    const session = (id: string, date: number): PracticeSession => ({
        id,
        date,
        problems: [],
        score: 0,
    });

    it("keeps only the 500 most recent sessions", async () => {
        const backend = new MemoryBackend();
        const store = new PracticeStore(backend);
        for (let i = 0; i < 505; i++) await store.save(session(`s${i}`, i));

        const all = await store.getAll();
        expect(all).toHaveLength(500);
        const dates = all.map((entry) => entry.date).sort((a, b) => a - b);
        expect(dates[0]).toBe(5);
        expect(dates[dates.length - 1]).toBe(504);
        expect(await backend.get("sessions", "s0")).toBeUndefined();
        expect(await backend.get("sessions", "s504")).toBeDefined();
    });

    it("drops a newly saved session older than the retained window", async () => {
        const backend = new MemoryBackend();
        const store = new PracticeStore(backend);
        for (let i = 0; i < 500; i++) await store.save(session(`s${i}`, i + 1));

        await store.save(session("old", 0));

        expect(await backend.get("sessions", "old")).toBeUndefined();
        expect(await store.getAll()).toHaveLength(500);
    });
});
