import type { StorageBackend } from "./IndexedDBManager.js";

export interface SavedPreferences {
    theme: string;
    fontSize: number;
}

export class PreferencesStore {
    #db: StorageBackend;

    constructor(db: StorageBackend) {
        this.#db = db;
    }

    async save(prefs: { id: string; theme: string; fontSize: number }): Promise<void> {
        await this.#db.put("preferences", prefs);
    }

    async load(): Promise<SavedPreferences | undefined> {
        const saved = await this.#db.get<{
            id: string;
            theme?: unknown;
            fontSize?: unknown;
        }>("preferences", "user");
        if (
            !saved ||
            typeof saved.theme !== "string" ||
            typeof saved.fontSize !== "number" ||
            !Number.isFinite(saved.fontSize)
        ) {
            return undefined;
        }
        return { theme: saved.theme, fontSize: saved.fontSize };
    }
}
