import { describe, expect, it } from "vitest";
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
    importSnapshot,
    MAX_SNAPSHOT_LENGTH,
    MAX_SNAPSHOT_RECORDS,
    mergeSnapshot,
    parseSnapshot,
    serializeSnapshot,
    validateSnapshot,
} from "../src/storage/snapshot.js";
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

    async getPage<T>(store: string, options: PageOptions): Promise<T[]> {
        const key = options.index?.replace(/^by_/, "") ?? "id";
        let rows = [...this.#bucket(store).values()] as Record<string, unknown>[];
        rows = rows.sort((a, b) => Number(a[key]) - Number(b[key]));
        if (options.upper !== undefined) {
            rows = rows.filter((row) =>
                options.direction === "prev"
                    ? Number(row[key]) < Number(options.upper)
                    : Number(row[key]) > Number(options.upper),
            );
        }
        if (options.direction === "prev") rows.reverse();
        return rows.slice(0, options.limit) as T[];
    }

    async delete(store: string, id: string): Promise<void> {
        this.#bucket(store).delete(id);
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

class FailingPutAllBackend extends MemoryBackend {
    async putAll(): Promise<void> {
        throw new Error("Storage is full.");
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
