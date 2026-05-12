export class IndexedDBManager {
    #db: IDBDatabase | null = null;
    #name: string;
    #version: number;
    #stores: string[];

    constructor(name: string, version: number, stores: string[]) {
        this.#name = name;
        this.#version = version;
        this.#stores = stores;
    }

    async open(): Promise<IDBDatabase> {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(this.#name, this.#version);
            req.onupgradeneeded = () => {
                const db = req.result;
                for (const store of this.#stores) {
                    if (!db.objectStoreNames.contains(store)) {
                        db.createObjectStore(store, { keyPath: "id" });
                    }
                }
            };
            req.onsuccess = () => {
                this.#db = req.result;
                resolve(this.#db);
            };
            req.onerror = () => reject(req.error);
        });
    }

    async put<T>(store: string, value: T & { id: string }): Promise<void> {
        await this.#ensureOpen();
        return new Promise((resolve, reject) => {
            const tx = this.#db!.transaction(store, "readwrite");
            tx.objectStore(store).put(value);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    }

    async get<T>(store: string, id: string): Promise<T | undefined> {
        await this.#ensureOpen();
        return new Promise((resolve, reject) => {
            const tx = this.#db!.transaction(store, "readonly");
            const req = tx.objectStore(store).get(id);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async getAll<T>(store: string): Promise<T[]> {
        await this.#ensureOpen();
        return new Promise((resolve, reject) => {
            const tx = this.#db!.transaction(store, "readonly");
            const req = tx.objectStore(store).getAll();
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async delete(store: string, id: string): Promise<void> {
        await this.#ensureOpen();
        return new Promise((resolve, reject) => {
            const tx = this.#db!.transaction(store, "readwrite");
            tx.objectStore(store).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    }

    async #ensureOpen(): Promise<void> {
        if (!this.#db) await this.open();
    }
}
