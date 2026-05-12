import { IndexedDBManager } from "./IndexedDBManager.js";

export class PreferencesStore {
    #db: IndexedDBManager;

    constructor(db: IndexedDBManager) {
        this.#db = db;
    }

    async save(prefs: { id: string; theme: string; fontSize: number }): Promise<void> {
        await this.#db.put("preferences", prefs);
    }

    async load(): Promise<{ theme: string; fontSize: number } | undefined> {
        return this.#db.get("preferences", "user");
    }
}
