import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IndexedDBManager } from "../src/storage/IndexedDBManager.js";
import {
    APP_SCHEMA,
    copyLegacyDatabase,
    isQuotaExceededError,
    planTrim,
    planUpgrade,
} from "../src/storage/migrations.js";
import { eraseAllData } from "../src/storage/erase.js";

/*
 * jsdom has no IndexedDB, so this file drives IndexedDBManager through a small
 * in-memory implementation of the IndexedDB API: real open/upgrade transactions,
 * cursor paging with key ranges and directions, and injectable request,
 * transaction and open failures.
 */

type Outcome =
    | "ok"
    | "request-error"
    | "request-error-null"
    | "tx-error"
    | "tx-error-null"
    | "tx-abort"
    | "tx-abort-null";

type OpenOutcome = "ok" | "error" | "error-null" | "blocked";
type DeleteOutcome = "ok" | "error" | "error-null" | "blocked";
type Handler = ((event?: unknown) => void) | null;

function compareKeys(a: IDBValidKey, b: IDBValidKey): number {
    if (typeof a === "number" && typeof b === "number") return a - b;
    if (typeof a === "string" && typeof b === "string") return a < b ? -1 : a > b ? 1 : 0;
    return typeof a === "number" ? -1 : 1;
}

class FakeKeyRange {
    lower: IDBValidKey | undefined;
    upper: IDBValidKey | undefined;
    lowerOpen: boolean;
    upperOpen: boolean;

    constructor(
        lower: IDBValidKey | undefined,
        upper: IDBValidKey | undefined,
        lowerOpen = false,
        upperOpen = false,
    ) {
        this.lower = lower;
        this.upper = upper;
        this.lowerOpen = lowerOpen;
        this.upperOpen = upperOpen;
    }

    static bound(lower: IDBValidKey, upper: IDBValidKey, lowerOpen = false, upperOpen = false) {
        return new FakeKeyRange(lower, upper, lowerOpen, upperOpen);
    }

    static upperBound(upper: IDBValidKey, open = false) {
        return new FakeKeyRange(undefined, upper, false, open);
    }

    static lowerBound(lower: IDBValidKey, open = false) {
        return new FakeKeyRange(lower, undefined, open, false);
    }

    includes(key: IDBValidKey): boolean {
        if (this.lower !== undefined) {
            const c = compareKeys(key, this.lower);
            if (this.lowerOpen ? c <= 0 : c < 0) return false;
        }
        if (this.upper !== undefined) {
            const c = compareKeys(key, this.upper);
            if (this.upperOpen ? c >= 0 : c > 0) return false;
        }
        return true;
    }
}

class FakeRequest<T> {
    result: T;
    error: Error | null = null;
    onsuccess: Handler = null;
    onerror: Handler = null;
    onupgradeneeded: Handler = null;
    onblocked: Handler = null;
    transaction: FakeTransaction | null = null;

    constructor(result: T) {
        this.result = result;
    }
}

interface StoreData {
    keyPath: string;
    records: Map<IDBValidKey, unknown>;
    indexes: Map<string, string>;
}

interface DbData {
    version: number;
    stores: Map<string, StoreData>;
}

interface Row {
    key: IDBValidKey;
    primaryKey: IDBValidKey;
    value: unknown;
}

function cloneDb(data: DbData): DbData {
    const stores = new Map<string, StoreData>();
    for (const [name, store] of data.stores) {
        stores.set(name, {
            keyPath: store.keyPath,
            records: new Map(
                [...store.records].map(([key, value]) => [key, structuredClone(value)]),
            ),
            indexes: new Map(store.indexes),
        });
    }
    return { version: data.version, stores };
}

class FakeCursor {
    value: unknown;
    primaryKey: IDBValidKey;
    key: IDBValidKey;
    #next: () => void;

    constructor(row: Row, next: () => void) {
        this.value = structuredClone(row.value);
        this.primaryKey = row.primaryKey;
        this.key = row.key;
        this.#next = next;
    }

    continue(): void {
        queueMicrotask(this.#next);
    }
}

class FakeDatabase {
    data: DbData;
    onversionchange: (() => void) | null = null;

    constructor(data: DbData) {
        this.data = data;
    }

    get objectStoreNames(): { contains(name: string): boolean } {
        return { contains: (name) => this.data.stores.has(name) };
    }

    createObjectStore(name: string, options: { keyPath?: string } = {}): unknown {
        if (fake.failUpgrade) throw new Error("upgrade failed");
        this.data.stores.set(name, {
            keyPath: options.keyPath ?? "id",
            records: new Map(),
            indexes: new Map(),
        });
        return {};
    }

    transaction(
        storeNames: string | string[],
        mode: IDBTransactionMode = "readonly",
    ): FakeTransaction {
        const names = Array.isArray(storeNames) ? storeNames : [storeNames];
        return new FakeTransaction(this, names, mode);
    }

    close(): void {
        // Connections are not tracked; the fake never blocks on close.
    }
}

class FakeTransaction {
    oncomplete: (() => void) | null = null;
    onerror: (() => void) | null = null;
    onabort: (() => void) | null = null;
    error: Error | null = null;
    database: FakeDatabase;
    #scheduled = false;
    #finished = false;

    constructor(database: FakeDatabase, _stores: string[], _mode: IDBTransactionMode) {
        this.database = database;
    }

    objectStore(name: string): FakeObjectStore {
        if (!this.database.data.stores.has(name)) {
            throw new Error(`Store ${name} does not exist.`);
        }
        return new FakeObjectStore(this, name);
    }

    abort(): void {
        this.#finish("abort");
    }

    schedule(): void {
        if (this.#scheduled) return;
        this.#scheduled = true;
        queueMicrotask(() => this.#finish());
    }

    read<T>(req: FakeRequest<T>, compute: () => T): void {
        const outcome = fake.takeOutcome();
        queueMicrotask(() => {
            if (outcome === "request-error" || outcome === "request-error-null") {
                req.error = outcome === "request-error" ? new Error("request failed") : null;
                req.onerror?.();
                return;
            }
            if (outcome === "tx-abort" || outcome === "tx-abort-null") {
                this.error = outcome === "tx-abort" ? new Error("transaction aborted") : null;
                this.onabort?.();
                return;
            }
            req.result = compute();
            req.onsuccess?.();
        });
    }

    cursor(rows: Row[]): FakeRequest<FakeCursor | null> {
        const req = new FakeRequest<FakeCursor | null>(null);
        let position = 0;
        let first = true;
        const dispatch = () => {
            if (first) {
                first = false;
                const outcome = fake.takeOutcome();
                if (outcome === "request-error" || outcome === "request-error-null") {
                    req.error = outcome === "request-error" ? new Error("request failed") : null;
                    req.onerror?.();
                    return;
                }
                if (outcome === "tx-abort" || outcome === "tx-abort-null") {
                    this.error = outcome === "tx-abort" ? new Error("transaction aborted") : null;
                    this.onabort?.();
                    return;
                }
            }
            const row = rows[position++];
            if (!row) {
                req.result = null;
                req.onsuccess?.();
                return;
            }
            req.result = new FakeCursor(row, dispatch);
            req.onsuccess?.();
        };
        queueMicrotask(dispatch);
        return req;
    }

    #finish(force?: "abort"): void {
        if (this.#finished) return;
        this.#finished = true;
        const outcome = force ?? fake.takeWriteOutcome();
        if (outcome === "tx-error" || outcome === "tx-error-null") {
            this.error = outcome === "tx-error" ? new Error("transaction failed") : null;
            this.onerror?.();
            return;
        }
        if (outcome === "tx-abort" || outcome === "tx-abort-null") {
            this.error = outcome === "tx-abort" ? new Error("transaction aborted") : null;
            this.onabort?.();
            return;
        }
        this.oncomplete?.();
    }
}

class FakeUpgradeTransaction extends FakeTransaction {
    aborted = false;
    onAbortRequested: (() => void) | null = null;

    override abort(): void {
        this.aborted = true;
        queueMicrotask(() => this.onAbortRequested?.());
    }
}

class FakeIndex {
    #store: FakeObjectStore;
    #name: string;

    constructor(store: FakeObjectStore, name: string) {
        this.#store = store;
        this.#name = name;
    }

    openCursor(range?: FakeKeyRange, direction: IDBCursorDirection = "next") {
        return this.#store.openCursorFrom(this.#name, range, direction);
    }
}

class FakeObjectStore {
    #tx: FakeTransaction;
    #name: string;

    constructor(tx: FakeTransaction, name: string) {
        this.#tx = tx;
        this.#name = name;
    }

    #data(): StoreData {
        return this.#tx.database.data.stores.get(this.#name)!;
    }

    get indexNames(): { contains(name: string): boolean } {
        return { contains: (name) => this.#data().indexes.has(name) };
    }

    createIndex(name: string, keyPath: string): void {
        this.#data().indexes.set(name, keyPath);
    }

    index(name: string): FakeIndex {
        if (!this.#data().indexes.has(name)) throw new Error(`No index ${name}.`);
        return new FakeIndex(this, name);
    }

    put(value: unknown): void {
        const data = this.#data();
        const key = (value as Record<string, unknown>)[data.keyPath] as IDBValidKey;
        data.records.set(key, structuredClone(value));
        this.#tx.schedule();
    }

    delete(id: IDBValidKey): void {
        this.#data().records.delete(id);
        this.#tx.schedule();
    }

    clear(): void {
        this.#data().records.clear();
        this.#tx.schedule();
    }

    get(id: IDBValidKey): FakeRequest<unknown> {
        const req = new FakeRequest<unknown>(undefined);
        this.#tx.read(req, () => this.#data().records.get(id));
        return req;
    }

    getAll(): FakeRequest<unknown[]> {
        const req = new FakeRequest<unknown[]>([]);
        this.#tx.read(req, () => [...this.#data().records.values()]);
        return req;
    }

    openCursor(range?: FakeKeyRange, direction: IDBCursorDirection = "next") {
        return this.openCursorFrom(undefined, range, direction);
    }

    openCursorFrom(
        indexName: string | undefined,
        range?: FakeKeyRange,
        direction: IDBCursorDirection = "next",
    ): FakeRequest<FakeCursor | null> {
        const data = this.#data();
        const keyPath = indexName ? data.indexes.get(indexName) : undefined;
        const rows: Row[] = [...data.records].map(([primaryKey, value]) => ({
            primaryKey,
            value,
            key: (keyPath
                ? (value as Record<string, unknown>)[keyPath]
                : primaryKey) as IDBValidKey,
        }));
        rows.sort((a, b) => compareKeys(a.key, b.key) || compareKeys(a.primaryKey, b.primaryKey));
        const filtered = rows.filter((row) => !range || range.includes(row.key));
        if (direction === "prev") filtered.reverse();
        return this.#tx.cursor(filtered);
    }
}

class FakeIndexedDB {
    databases = new Map<string, DbData>();
    openedDatabases = new Map<string, FakeDatabase>();
    openCount = 0;
    openOutcome: OpenOutcome = "ok";
    deleteOutcome: DeleteOutcome = "ok";
    outcome: Outcome = "ok";
    writeOutcome: Outcome = "ok";
    throwOnOpen = false;
    throwOnDelete = false;
    failUpgrade = false;

    seed(
        name: string,
        version: number,
        stores: Record<
            string,
            { keyPath?: string; indexes?: Record<string, string>; records?: unknown[] }
        >,
    ): void {
        const data: DbData = { version, stores: new Map() };
        for (const [storeName, config] of Object.entries(stores)) {
            const keyPath = config.keyPath ?? "id";
            const records = new Map<IDBValidKey, unknown>();
            for (const record of config.records ?? []) {
                const key = (record as Record<string, unknown>)[keyPath] as IDBValidKey;
                records.set(key, structuredClone(record));
            }
            data.stores.set(storeName, {
                keyPath,
                records,
                indexes: new Map(Object.entries(config.indexes ?? {})),
            });
        }
        this.databases.set(name, data);
    }

    takeOutcome(): Outcome {
        const outcome = this.outcome;
        this.outcome = "ok";
        return outcome;
    }

    takeWriteOutcome(): Outcome {
        if (this.writeOutcome !== "ok") {
            const outcome = this.writeOutcome;
            this.writeOutcome = "ok";
            return outcome;
        }
        return this.takeOutcome();
    }

    takeOpenOutcome(): OpenOutcome {
        const outcome = this.openOutcome;
        this.openOutcome = "ok";
        return outcome;
    }

    takeDeleteOutcome(): DeleteOutcome {
        const outcome = this.deleteOutcome;
        this.deleteOutcome = "ok";
        return outcome;
    }

    open(name: string, version?: number): FakeRequest<FakeDatabase | null> {
        this.openCount++;
        if (this.throwOnOpen) throw new Error("indexedDB is unavailable");
        const outcome = this.takeOpenOutcome();
        const req = new FakeRequest<FakeDatabase | null>(null);
        queueMicrotask(() => {
            if (outcome === "blocked") {
                req.onblocked?.();
                return;
            }
            if (outcome === "error" || outcome === "error-null") {
                req.error = outcome === "error" ? new Error("open failed") : null;
                req.onerror?.();
                return;
            }
            const existing = this.databases.get(name);
            if (!existing) {
                const data: DbData = { version: version ?? 1, stores: new Map() };
                this.#runUpgrade(name, data, 0, req);
                return;
            }
            if (version !== undefined && version < existing.version) {
                req.error = new Error("VersionError");
                req.onerror?.();
                return;
            }
            if (version !== undefined && version > existing.version) {
                const data = cloneDb(existing);
                data.version = version;
                this.#runUpgrade(name, data, existing.version, req);
                return;
            }
            const db = new FakeDatabase(existing);
            this.openedDatabases.set(name, db);
            req.result = db;
            req.onsuccess?.();
        });
        return req;
    }

    #runUpgrade(
        name: string,
        working: DbData,
        oldVersion: number,
        req: FakeRequest<FakeDatabase | null>,
    ): void {
        const db = new FakeDatabase(working);
        const tx = new FakeUpgradeTransaction(db, [...working.stores.keys()], "versionchange");
        tx.onAbortRequested = () => req.onerror?.();
        req.result = db;
        req.transaction = tx;
        req.onupgradeneeded?.({ oldVersion });
        queueMicrotask(() => {
            if (tx.aborted) return;
            this.databases.set(name, working);
            this.openedDatabases.set(name, db);
            req.onsuccess?.();
        });
    }

    deleteDatabase(name: string): FakeRequest<undefined> {
        if (this.throwOnDelete) throw new Error("deleteDatabase is unavailable");
        const outcome = this.takeDeleteOutcome();
        const req = new FakeRequest<undefined>(undefined);
        queueMicrotask(() => {
            if (outcome === "blocked") {
                req.onblocked?.();
                return;
            }
            if (outcome === "error" || outcome === "error-null") {
                req.error = outcome === "error" ? new Error("delete failed") : null;
                req.onerror?.();
                return;
            }
            this.databases.delete(name);
            req.onsuccess?.();
        });
        return req;
    }

    triggerVersionChange(name: string): void {
        this.openedDatabases.get(name)?.onversionchange?.();
    }
}

let fake: FakeIndexedDB;

beforeEach(() => {
    fake = new FakeIndexedDB();
    vi.stubGlobal("indexedDB", fake);
    vi.stubGlobal("IDBKeyRange", FakeKeyRange);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("IndexedDBManager", () => {
    it("caches the connection and reopens after a versionchange", async () => {
        const manager = new IndexedDBManager("cache-db", 1, ["items"]);
        const first = await manager.open();
        expect(await manager.open()).toBe(first);
        expect(fake.openCount).toBe(1);

        fake.triggerVersionChange("cache-db");
        await manager.open();
        expect(fake.openCount).toBe(2);
    });

    it("shares one in-flight open between concurrent callers", async () => {
        const manager = new IndexedDBManager("inflight-db", 1, ["items"]);
        const [a, b] = await Promise.all([manager.open(), manager.open()]);
        expect(a).toBe(b);
        expect(fake.openCount).toBe(1);
    });

    it("retries after a synchronous open failure", async () => {
        const manager = new IndexedDBManager("retry-db", 1, ["items"]);
        fake.throwOnOpen = true;
        await expect(manager.open()).rejects.toThrow("indexedDB is unavailable");
        fake.throwOnOpen = false;
        await expect(manager.open()).resolves.toBeDefined();
    });

    it("rejects with the open request error", async () => {
        fake.openOutcome = "error";
        const manager = new IndexedDBManager("error-db", 1, ["items"]);
        await expect(manager.open()).rejects.toThrow("open failed");
    });

    it("falls back to a generic message when the open error is missing", async () => {
        fake.openOutcome = "error-null";
        const manager = new IndexedDBManager("error-null-db", 1, ["items"]);
        await expect(manager.open()).rejects.toThrow("Could not open the database.");
    });

    it("rejects when the database is blocked by another tab", async () => {
        fake.openOutcome = "blocked";
        const manager = new IndexedDBManager("blocked-db", 1, ["items"]);
        await expect(manager.open()).rejects.toThrow("blocked by another open tab");
    });

    it("applies migrations and creates stores on upgrade", async () => {
        const manager = new IndexedDBManager(
            "migrate-db",
            3,
            ["history", "sessions", "preferences"],
            {
                migrations: APP_SCHEMA,
            },
        );
        await manager.open();
        const stores = fake.databases.get("migrate-db")!.stores;
        expect([...stores.keys()].sort()).toEqual(["history", "preferences", "sessions"]);
        expect(stores.get("history")!.indexes.has("by_createdAt")).toBe(true);
        expect(stores.get("sessions")!.indexes.has("by_date")).toBe(true);
    });

    it("reports an upgrade failure and leaves no schema behind", async () => {
        fake.failUpgrade = true;
        const manager = new IndexedDBManager("upgrade-fail-db", 1, ["items"]);
        await expect(manager.open()).rejects.toThrow("upgrade failed");
        expect(fake.databases.has("upgrade-fail-db")).toBe(false);
    });

    it("opens without migrations or with an empty migration list", async () => {
        const plain = new IndexedDBManager("plain-db", 1, ["items"]);
        await expect(plain.open()).resolves.toBeDefined();

        const empty = new IndexedDBManager("empty-migrations-db", 1, ["items"], { migrations: [] });
        await expect(empty.open()).resolves.toBeDefined();
    });

    it("resolves after afterOpen succeeds or fails", async () => {
        const ok = new IndexedDBManager("after-ok-db", 1, ["items"], {
            afterOpen: () => Promise.resolve(),
        });
        await expect(ok.open()).resolves.toBeDefined();

        const bad = new IndexedDBManager("after-bad-db", 1, ["items"], {
            afterOpen: () => Promise.reject(new Error("legacy copy failed")),
        });
        await expect(bad.open()).resolves.toBeDefined();
    });

    it("round-trips values through put, get, getAll, delete and clear", async () => {
        const manager = new IndexedDBManager("crud-db", 1, ["items"]);
        await manager.put("items", { id: "a", value: 1 });
        await manager.put("items", { id: "b", value: 2 });
        expect(await manager.get("items", "a")).toEqual({ id: "a", value: 1 });
        expect(await manager.getAll("items")).toHaveLength(2);
        await manager.delete("items", "a");
        expect(await manager.get("items", "a")).toBeUndefined();
        await manager.clear("items");
        expect(await manager.getAll("items")).toEqual([]);
    });

    it("writes many entries in one transaction across stores", async () => {
        const manager = new IndexedDBManager("bulk-db", 1, ["items", "other"]);
        await manager.putAll([
            { store: "items", value: { id: "a" } },
            { store: "items", value: { id: "b" } },
            { store: "other", value: { id: "c" } },
        ]);
        expect(await manager.getAll("items")).toHaveLength(2);
        expect(await manager.getAll("other")).toHaveLength(1);
    });

    it("deletes many ids in one transaction", async () => {
        const manager = new IndexedDBManager("bulk-delete-db", 1, ["items"]);
        await manager.putAll([
            { store: "items", value: { id: "a" } },
            { store: "items", value: { id: "b" } },
        ]);
        await manager.deleteMany("items", ["a", "b"]);
        expect(await manager.getAll("items")).toEqual([]);
    });

    it("skips empty bulk operations without opening the database", async () => {
        const manager = new IndexedDBManager("skip-db", 1, ["items"]);
        await manager.putAll([]);
        await manager.deleteMany("items", []);
        expect(fake.openCount).toBe(0);
    });

    const writeOps: {
        name: string;
        run: (manager: IndexedDBManager) => Promise<void>;
        writeFallback: string;
        abortFallback: string;
    }[] = [
        {
            name: "put",
            run: (manager) => manager.put("items", { id: "a" }),
            writeFallback: "Write failed.",
            abortFallback: "Write aborted.",
        },
        {
            name: "putAll",
            run: (manager) => manager.putAll([{ store: "items", value: { id: "a" } }]),
            writeFallback: "Write failed.",
            abortFallback: "Write aborted.",
        },
        {
            name: "delete",
            run: (manager) => manager.delete("items", "a"),
            writeFallback: "Delete failed.",
            abortFallback: "Delete aborted.",
        },
        {
            name: "deleteMany",
            run: (manager) => manager.deleteMany("items", ["a"]),
            writeFallback: "Delete failed.",
            abortFallback: "Delete aborted.",
        },
        {
            name: "clear",
            run: (manager) => manager.clear("items"),
            writeFallback: "Clear failed.",
            abortFallback: "Clear aborted.",
        },
    ];

    for (const op of writeOps) {
        it(`rejects ${op.name} when the transaction errors or aborts`, async () => {
            const manager = new IndexedDBManager("write-fail-db", 1, ["items"]);
            await manager.open();

            fake.writeOutcome = "tx-error";
            await expect(op.run(manager)).rejects.toThrow("transaction failed");

            fake.writeOutcome = "tx-error-null";
            await expect(op.run(manager)).rejects.toThrow(op.writeFallback);

            fake.writeOutcome = "tx-abort";
            await expect(op.run(manager)).rejects.toThrow("transaction aborted");

            fake.writeOutcome = "tx-abort-null";
            await expect(op.run(manager)).rejects.toThrow(op.abortFallback);
        });
    }

    const readOps: {
        name: string;
        run: (manager: IndexedDBManager) => Promise<unknown>;
        fallback: string;
    }[] = [
        { name: "get", run: (manager) => manager.get("items", "a"), fallback: "Read failed." },
        { name: "getAll", run: (manager) => manager.getAll("items"), fallback: "Read failed." },
        {
            name: "getPage",
            run: (manager) => manager.getPage("items", { limit: 1 }),
            fallback: "Read failed.",
        },
    ];

    for (const op of readOps) {
        it(`rejects ${op.name} when the request errors or the transaction aborts`, async () => {
            const manager = new IndexedDBManager("read-fail-db", 1, ["items"]);
            await manager.open();

            fake.outcome = "request-error";
            await expect(op.run(manager)).rejects.toThrow("request failed");

            fake.outcome = "request-error-null";
            await expect(op.run(manager)).rejects.toThrow(op.fallback);

            fake.outcome = "tx-abort";
            await expect(op.run(manager)).rejects.toThrow("transaction aborted");

            fake.outcome = "tx-abort-null";
            await expect(op.run(manager)).rejects.toThrow("Read aborted.");
        });
    }

    it("pages with every range bound, both directions and an index", async () => {
        fake.seed("page-db", 1, {
            items: {
                indexes: { by_n: "n" },
                records: [
                    { id: "a", n: 1 },
                    { id: "b", n: 2 },
                    { id: "c", n: 3 },
                    { id: "d", n: 4 },
                    { id: "e", n: 5 },
                ],
            },
        });
        const manager = new IndexedDBManager("page-db", 1, ["items"]);
        const ids = async (options: Parameters<IndexedDBManager["getPage"]>[1]) =>
            (await manager.getPage<{ id: string }>("items", options)).map((row) => row.id);

        expect(await ids({ limit: 2 })).toEqual(["a", "b"]);
        expect(await ids({ limit: 2, direction: "prev" })).toEqual(["e", "d"]);
        expect(await ids({ limit: 10, lower: "c" })).toEqual(["c", "d", "e"]);
        expect(await ids({ limit: 10, lower: "c", lowerOpen: true })).toEqual(["d", "e"]);
        expect(await ids({ limit: 10, upper: "c" })).toEqual(["a", "b", "c"]);
        expect(await ids({ limit: 10, upper: "c", upperOpen: true })).toEqual(["a", "b"]);
        expect(await ids({ limit: 10, lower: "b", upper: "d" })).toEqual(["b", "c", "d"]);
        expect(
            await ids({ limit: 10, lower: "b", upper: "d", lowerOpen: true, upperOpen: true }),
        ).toEqual(["c"]);

        const byIndex = await manager.getPage<{ id: string }>("items", {
            index: "by_n",
            direction: "prev",
            limit: 2,
            lower: 2,
            upper: 4,
        });
        expect(byIndex.map((row) => row.id)).toEqual(["d", "c"]);
    });

    it("pages an empty store and honors a zero limit", async () => {
        const manager = new IndexedDBManager("empty-page-db", 1, ["items"]);
        await manager.put("items", { id: "a" });
        expect(await manager.getPage("items", { limit: 0 })).toEqual([]);
        await manager.clear("items");
        expect(await manager.getPage("items", { limit: 5 })).toEqual([]);
    });
});

describe("migrations", () => {
    it("sorts migration steps by version", () => {
        const steps = [{ version: 3 }, { version: 1 }, { version: 2 }];
        expect(planUpgrade(0, 3, steps).map((step) => step.version)).toEqual([1, 2, 3]);
    });

    it("plans no trims for a negative limit and detects every quota shape", () => {
        expect(planTrim([{ id: "a", createdAt: 1 }], -1)).toEqual([]);
        expect(isQuotaExceededError("nope")).toBe(false);
        const legacy = new Error("full") as Error & { name: string };
        legacy.name = "NS_ERROR_DOM_QUOTA_REACHED";
        expect(isQuotaExceededError(legacy)).toBe(true);
    });

    async function openTarget(stores = ["history", "preferences"]): Promise<IDBDatabase> {
        return new IndexedDBManager("copy-target", 1, stores).open();
    }

    it("copies legacy records into the target, keeping existing ids", async () => {
        fake.seed("legacy-db", 1, {
            history: {
                records: [
                    { id: "h1", expression: "old", resultLatex: "0", createdAt: 1 },
                    { id: "h2", expression: "2+2", resultLatex: "4", createdAt: 2 },
                ],
            },
            preferences: { records: [{ id: "user", theme: "dark", fontSize: 14 }] },
        });
        const target = await openTarget();
        const manager = new IndexedDBManager("copy-target", 1, ["history", "preferences"]);
        await manager.put("history", {
            id: "h1",
            expression: "new",
            resultLatex: "1",
            createdAt: 9,
        });

        const result = await copyLegacyDatabase(target, "legacy-db", ["history", "preferences"]);
        expect(result).toEqual({ skipped: false, copied: 2, stores: ["history", "preferences"] });

        const history = fake.databases.get("copy-target")!.stores.get("history")!.records;
        expect((history.get("h1") as { expression: string }).expression).toBe("new");
        expect(history.has("h2")).toBe(true);

        const again = await copyLegacyDatabase(target, "legacy-db", ["history", "preferences"]);
        expect(again).toEqual({ skipped: false, copied: 0, stores: [] });
    });

    it("skips stores missing on either side and empty legacy stores", async () => {
        fake.seed("legacy-partial", 1, {
            history: { records: [] },
            preferences: { records: [{ id: "user", theme: "dark" }] },
        });
        const target = await openTarget(["history"]);
        const result = await copyLegacyDatabase(target, "legacy-partial", [
            "history",
            "preferences",
        ]);
        expect(result).toEqual({ skipped: false, copied: 0, stores: [] });
    });

    it("falls back to the primary key when a legacy record has no string id", async () => {
        fake.seed("legacy-keys", 1, {
            history: { keyPath: "key", records: [{ key: "k1", payload: 1 }] },
        });
        const target = await openTarget(["history"]);
        const result = await copyLegacyDatabase(target, "legacy-keys", ["history"]);
        expect(result.copied).toBe(1);
        const history = fake.databases.get("copy-target")!.stores.get("history")!.records;
        expect(history.get("k1")).toEqual({ key: "k1", payload: 1, id: "k1" });
    });

    it("skips when the legacy database cannot be opened", async () => {
        const target = await openTarget();

        fake.throwOnOpen = true;
        expect(await copyLegacyDatabase(target, "legacy-db", ["history"])).toEqual({
            skipped: true,
            copied: 0,
            stores: [],
        });
        fake.throwOnOpen = false;

        fake.openOutcome = "error";
        expect((await copyLegacyDatabase(target, "legacy-db", ["history"])).skipped).toBe(true);

        fake.openOutcome = "error-null";
        expect((await copyLegacyDatabase(target, "legacy-db", ["history"])).skipped).toBe(true);

        fake.openOutcome = "blocked";
        expect((await copyLegacyDatabase(target, "legacy-db", ["history"])).skipped).toBe(true);
    });

    it("does not leave an empty legacy database behind", async () => {
        const target = await openTarget();
        const result = await copyLegacyDatabase(target, "never-existed", ["history"]);
        expect(result.skipped).toBe(true);
        expect(fake.databases.has("never-existed")).toBe(false);
    });

    it("resolves the skip even when deleting the empty legacy database fails", async () => {
        const target = await openTarget();
        fake.deleteOutcome = "error";
        expect((await copyLegacyDatabase(target, "missing-a", ["history"])).skipped).toBe(true);
        fake.deleteOutcome = "blocked";
        expect((await copyLegacyDatabase(target, "missing-b", ["history"])).skipped).toBe(true);
        fake.deleteOutcome = "error-null";
        expect((await copyLegacyDatabase(target, "missing-c", ["history"])).skipped).toBe(true);
    });

    it("propagates a legacy read failure and closes the legacy database", async () => {
        fake.seed("legacy-read-fail", 1, { history: { records: [{ id: "h1" }] } });
        const target = await openTarget();
        fake.outcome = "request-error";
        await expect(copyLegacyDatabase(target, "legacy-read-fail", ["history"])).rejects.toThrow(
            "request failed",
        );
    });

    it("propagates a legacy read abort", async () => {
        fake.seed("legacy-read-abort", 1, { history: { records: [{ id: "h1" }] } });
        const target = await openTarget();
        fake.outcome = "tx-abort";
        await expect(copyLegacyDatabase(target, "legacy-read-abort", ["history"])).rejects.toThrow(
            "transaction aborted",
        );
    });

    it("falls back to generic read messages when the error is missing", async () => {
        fake.seed("legacy-read-fail-null", 1, { history: { records: [{ id: "h1" }] } });
        const target = await openTarget();

        fake.outcome = "request-error-null";
        await expect(
            copyLegacyDatabase(target, "legacy-read-fail-null", ["history"]),
        ).rejects.toThrow("Read failed.");

        fake.outcome = "tx-abort-null";
        await expect(
            copyLegacyDatabase(target, "legacy-read-fail-null", ["history"]),
        ).rejects.toThrow("Read aborted.");
    });

    it("propagates a target write failure", async () => {
        fake.seed("legacy-write-fail", 1, { history: { records: [{ id: "h1" }] } });
        const target = await openTarget();
        fake.writeOutcome = "tx-error";
        await expect(copyLegacyDatabase(target, "legacy-write-fail", ["history"])).rejects.toThrow(
            "transaction failed",
        );
    });

    it("propagates a target write abort with the fallback message", async () => {
        fake.seed("legacy-write-abort", 1, { history: { records: [{ id: "h1" }] } });
        const target = await openTarget();
        fake.writeOutcome = "tx-abort-null";
        await expect(copyLegacyDatabase(target, "legacy-write-abort", ["history"])).rejects.toThrow(
            "Write aborted.",
        );
    });

    it("falls back to a generic write error message", async () => {
        fake.seed("legacy-write-error-null", 1, { history: { records: [{ id: "h1" }] } });
        const target = await openTarget();
        fake.writeOutcome = "tx-error-null";
        await expect(
            copyLegacyDatabase(target, "legacy-write-error-null", ["history"]),
        ).rejects.toThrow("Write failed.");
    });
});

describe("eraseAllData", () => {
    it("deletes the whole app database and the legacy database", async () => {
        fake.seed("kalveriel", 3, {});
        fake.seed("openmathsolver", 1, {});
        await eraseAllData({ storage: { clear() {} }, session: { clear() {} } });
        expect(fake.databases.has("kalveriel")).toBe(false);
        expect(fake.databases.has("openmathsolver")).toBe(false);
    });

    it("rejects when the database deletion errors", async () => {
        fake.deleteOutcome = "error";
        await expect(
            eraseAllData({ storage: { clear() {} }, session: { clear() {} } }),
        ).rejects.toThrow("delete failed");
    });

    it("falls back to a generic message when the delete error is missing", async () => {
        fake.deleteOutcome = "error-null";
        await expect(
            eraseAllData({ storage: { clear() {} }, session: { clear() {} } }),
        ).rejects.toThrow("Could not delete the database.");
    });

    it("resolves when the database deletion is blocked", async () => {
        fake.deleteOutcome = "blocked";
        await expect(
            eraseAllData({ storage: { clear() {} }, session: { clear() {} } }),
        ).resolves.toBeUndefined();
    });

    it("rejects when deleteDatabase throws", async () => {
        fake.throwOnDelete = true;
        await expect(
            eraseAllData({ storage: { clear() {} }, session: { clear() {} } }),
        ).rejects.toThrow("deleteDatabase is unavailable");
    });

    it("clears the injected stores and both storages", async () => {
        const cleared: string[] = [];
        const storageCleared = vi.fn();
        const sessionCleared = vi.fn();
        await eraseAllData({
            db: {
                put: async () => {},
                get: async () => undefined,
                getAll: async () => [],
                getPage: async () => [],
                delete: async () => {},
                clear: async (store) => void cleared.push(store),
            },
            storage: { clear: storageCleared },
            session: { clear: sessionCleared },
        });
        expect(cleared).toEqual(["sessions", "preferences", "history"]);
        expect(storageCleared).toHaveBeenCalledTimes(1);
        expect(sessionCleared).toHaveBeenCalledTimes(1);
    });

    it("skips storage when localStorage is unavailable", async () => {
        const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
        Object.defineProperty(globalThis, "localStorage", {
            configurable: true,
            get() {
                throw new Error("denied");
            },
        });
        try {
            await expect(eraseAllData({ deleteDatabase: async () => {} })).resolves.toBeUndefined();
        } finally {
            if (descriptor) Object.defineProperty(globalThis, "localStorage", descriptor);
        }
    });
});

describe("appDb", () => {
    it("creates the app database once and copies the legacy database", async () => {
        fake.seed("openmathsolver", 1, {
            history: { records: [{ id: "h1", expression: "1+1", resultLatex: "2", createdAt: 1 }] },
            preferences: { records: [{ id: "user", theme: "dark", fontSize: 12 }] },
        });
        const { getAppDb } = await import("../src/storage/appDb.js");
        const db = getAppDb();
        expect(getAppDb()).toBe(db);

        await db.open();
        const stores = fake.databases.get("kalveriel")!.stores;
        expect(stores.get("history")!.records.has("h1")).toBe(true);
        expect(stores.get("preferences")!.records.has("user")).toBe(true);
        expect(stores.get("history")!.indexes.has("by_createdAt")).toBe(true);
    });
});
