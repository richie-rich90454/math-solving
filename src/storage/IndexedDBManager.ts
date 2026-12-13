export class IndexedDBManager {
    #db: IDBDatabase | null = null;
    #opening: Promise<IDBDatabase> | null = null;
    #name: string;
    #version: number;
    #stores: string[];

    constructor(name: string, version: number, stores: string[]) {
        this.#name = name;
        this.#version = version;
        this.#stores = stores;
    }

    async open(): Promise<IDBDatabase> {
        if (this.#db) return this.#db;
        this.#opening ??= this.#openDatabase();
        return this.#opening;
    }

    #openDatabase(): Promise<IDBDatabase> {
        return new Promise<IDBDatabase>((resolve, reject) => {
            let req: IDBOpenDBRequest;
            try {
                req = indexedDB.open(this.#name, this.#version);
            } catch (e) {
                reject(e);
                return;
            }
            req.onupgradeneeded = () => {
                const db = req.result;
                for (const store of this.#stores) {
                    if (!db.objectStoreNames.contains(store)) {
                        db.createObjectStore(store, { keyPath: "id" });
                    }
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
                resolve(db);
            };
            req.onerror = () => reject(req.error ?? new Error("Could not open the database."));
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
