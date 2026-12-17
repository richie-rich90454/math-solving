import { applyMigrations, type MigrationStep } from "./migrations.js";

export interface PageOptions {
    index?: string;
    direction?: IDBCursorDirection;
    limit: number;
    upper?: IDBValidKey;
    lower?: IDBValidKey;
    upperOpen?: boolean;
    lowerOpen?: boolean;
}

export interface StorageEntry {
    store: string;
    value: { id: string };
}

export interface StorageBackend {
    put<T>(store: string, value: T & { id: string }): Promise<void>;
    get<T>(store: string, id: string): Promise<T | undefined>;
    getAll<T>(store: string): Promise<T[]>;
    getPage<T>(store: string, options: PageOptions): Promise<T[]>;
    delete(store: string, id: string): Promise<void>;
    /** Deletes every id in one transaction when the backend supports it. */
    deleteMany?(store: string, ids: string[]): Promise<void>;
    clear(store: string): Promise<void>;
    /** Writes every entry in one transaction when the backend supports it. */
    putAll?(entries: StorageEntry[]): Promise<void>;
}

export interface IndexedDBManagerOptions {
    migrations?: MigrationStep[];
    afterOpen?: (db: IDBDatabase) => Promise<void>;
}

export class IndexedDBManager implements StorageBackend {
    #db: IDBDatabase | null = null;
    #opening: Promise<IDBDatabase> | null = null;
    #name: string;
    #version: number;
    #stores: string[];
    #migrations: MigrationStep[] | undefined;
    #afterOpen: ((db: IDBDatabase) => Promise<void>) | undefined;

    constructor(
        name: string,
        version: number,
        stores: string[],
        options: IndexedDBManagerOptions = {},
    ) {
        this.#name = name;
        this.#version = version;
        this.#stores = stores;
        this.#migrations = options.migrations;
        this.#afterOpen = options.afterOpen;
    }

    async open(): Promise<IDBDatabase> {
        if (this.#db) return this.#db;
        this.#opening ??= this.#openDatabase();
        return this.#opening;
    }

    #openDatabase(): Promise<IDBDatabase> {
        return new Promise<IDBDatabase>((resolve, reject) => {
            let req: IDBOpenDBRequest;
            let upgradeError: unknown;
            try {
                req = indexedDB.open(this.#name, this.#version);
            } catch (e) {
                reject(e);
                return;
            }
            req.onupgradeneeded = (event) => {
                const db = req.result;
                const tx = req.transaction;
                try {
                    if (this.#migrations && this.#migrations.length > 0 && tx) {
                        applyMigrations(db, tx, event.oldVersion, this.#version, this.#migrations);
                    }
                    for (const store of this.#stores) {
                        if (!db.objectStoreNames.contains(store)) {
                            db.createObjectStore(store, { keyPath: "id" });
                        }
                    }
                } catch (error) {
                    // An exception here would otherwise let the upgrade commit
                    // with a half-applied schema. Abort and surface the cause.
                    upgradeError = error;
                    tx?.abort();
                }
            };
            req.onsuccess = () => {
                const db = req.result;
                db.onversionchange = () => {
                    db.close();
                    this.#db = null;
                    this.#opening = null;
                };
                this.#db = db;
                const afterOpen = this.#afterOpen;
                if (!afterOpen) {
                    resolve(db);
                    return;
                }
                // Legacy migration is best effort: a failure must not block the app.
                afterOpen(db).then(
                    () => resolve(db),
                    () => resolve(db),
                );
            };
            req.onerror = () =>
                reject(upgradeError ?? req.error ?? new Error("Could not open the database."));
            req.onblocked = () =>
                reject(
                    new Error(
                        "The database is blocked by another open tab. Close it and try again.",
                    ),
                );
        }).catch((e) => {
            this.#opening = null;
            throw e;
        });
    }

    async put<T>(store: string, value: T & { id: string }): Promise<void> {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(store, "readwrite");
            tx.objectStore(store).put(value);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error ?? new Error("Write failed."));
            tx.onabort = () => reject(tx.error ?? new Error("Write aborted."));
        });
    }

    /** All entries land in a single transaction: a failure writes nothing. */
    async putAll(entries: StorageEntry[]): Promise<void> {
        if (entries.length === 0) return;
        const db = await this.open();
        const storeNames = [...new Set(entries.map((entry) => entry.store))];
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeNames, "readwrite");
            for (const { store, value } of entries) tx.objectStore(store).put(value);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error ?? new Error("Write failed."));
            tx.onabort = () => reject(tx.error ?? new Error("Write aborted."));
        });
    }

    async get<T>(store: string, id: string): Promise<T | undefined> {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(store, "readonly");
            const req = tx.objectStore(store).get(id);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error ?? new Error("Read failed."));
            tx.onabort = () => reject(tx.error ?? new Error("Read aborted."));
        });
    }

    async getAll<T>(store: string): Promise<T[]> {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(store, "readonly");
            const req = tx.objectStore(store).getAll();
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error ?? new Error("Read failed."));
            tx.onabort = () => reject(tx.error ?? new Error("Read aborted."));
        });
    }

    async getPage<T>(store: string, options: PageOptions): Promise<T[]> {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(store, "readonly");
            const objectStore = tx.objectStore(store);
            const source: IDBObjectStore | IDBIndex = options.index
                ? objectStore.index(options.index)
                : objectStore;
            const req = source.openCursor(this.#range(options), options.direction ?? "next");
            const page: T[] = [];
            req.onsuccess = () => {
                const cursor = req.result;
                if (!cursor || page.length >= options.limit) {
                    resolve(page);
                    return;
                }
                page.push(cursor.value as T);
                cursor.continue();
            };
            req.onerror = () => reject(req.error ?? new Error("Read failed."));
            tx.onabort = () => reject(tx.error ?? new Error("Read aborted."));
        });
    }

    #range(options: PageOptions): IDBKeyRange | undefined {
        if (options.lower !== undefined && options.upper !== undefined) {
            return IDBKeyRange.bound(
                options.lower,
                options.upper,
                options.lowerOpen,
                options.upperOpen,
            );
        }
        if (options.upper !== undefined) {
            return IDBKeyRange.upperBound(options.upper, options.upperOpen);
        }
        if (options.lower !== undefined) {
            return IDBKeyRange.lowerBound(options.lower, options.lowerOpen);
        }
        return undefined;
    }

    async delete(store: string, id: string): Promise<void> {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(store, "readwrite");
            tx.objectStore(store).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error ?? new Error("Delete failed."));
            tx.onabort = () => reject(tx.error ?? new Error("Delete aborted."));
        });
    }

    /** Deletes every id in a single transaction: a failure deletes nothing. */
    async deleteMany(store: string, ids: string[]): Promise<void> {
        if (ids.length === 0) return;
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(store, "readwrite");
            const objectStore = tx.objectStore(store);
            for (const id of ids) objectStore.delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error ?? new Error("Delete failed."));
            tx.onabort = () => reject(tx.error ?? new Error("Delete aborted."));
        });
    }

    async clear(store: string): Promise<void> {
        const db = await this.open();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(store, "readwrite");
            tx.objectStore(store).clear();
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error ?? new Error("Clear failed."));
            tx.onabort = () => reject(tx.error ?? new Error("Clear aborted."));
        });
    }
}
