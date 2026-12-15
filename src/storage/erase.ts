import { APP_DB_NAME, APP_DB_STORES, LEGACY_DB_NAME } from "./appDb.js";
import type { StorageBackend } from "./IndexedDBManager.js";

/**
 * Every localStorage key the app writes. Keep in sync when a page adds one;
 * the erase is only as complete as this list.
 */
export const APP_STORAGE_KEYS = [
    // ThemeManager and usePreferences (current + pre-rename legacy keys).
    "kalveriel-theme",
    "openmathsolver-theme",
    "kalveriel-font-size",
    "openmathsolver-font-size",
    // i18n/detect.ts, exported there as LOCALE_STORAGE_KEY.
    "kalveriel-locale",
    // practice/PracticeSrs.ts, exported there as SRS_KEY, SETS_KEY, STREAK_KEY.
    "kalveriel-srs",
    "kalveriel-practice-sets",
    "kalveriel-practice-streak",
    // PracticePage.tsx, SEED_HANDLED_KEY.
    "kalveriel-practice-seed-handled",
    // Page-local keys owned by ToolsPage, FormulasPage and NotebookPage.
    "kalveriel-units-visible",
    "kalveriel-units-filters",
    "kalveriel-formula-favorites",
    "kalveriel-formula-compact",
    "kalveriel-notebook",
    // NotebookPage.tsx, handled workspace seed revision.
    "kalveriel-notebook-seed",
    // GraphPage.tsx, handled graph seed revision.
    "kalveriel-graph-seed",
    // session/workspace.ts
    "kalveriel-workspace",
] as const;

export interface EraseOptions {
    /** When given, only these stores are cleared and the database is kept. */
    db?: StorageBackend;
    storage?: Pick<Storage, "clear">;
    session?: Pick<Storage, "clear">;
    deleteDatabase?: (name: string) => Promise<void>;
}

export function deleteIndexedDatabase(name: string): Promise<void> {
    return new Promise((resolve, reject) => {
        let request: IDBOpenDBRequest;
        try {
            request = indexedDB.deleteDatabase(name);
        } catch (error) {
            reject(error);
            return;
        }
        request.onsuccess = () => resolve();
        request.onerror = () =>
            reject(request.error ?? new Error("Could not delete the database."));
        // Another tab still holds a connection: the stores may be gone, so
        // finish rather than failing the whole erase.
        request.onblocked = () => resolve();
    });
}

function defaultStorage(): Pick<Storage, "clear"> | undefined {
    try {
        return globalThis.localStorage;
    } catch {
        // Accessing localStorage itself can throw in locked-down contexts.
        return undefined;
    }
}

function defaultSession(): Pick<Storage, "clear"> | undefined {
    try {
        return globalThis.sessionStorage;
    } catch {
        return undefined;
    }
}

/**
 * Erases local data: clears the app stores (or deletes the whole database),
 * deletes the legacy database that would otherwise be copied back on the next
 * start, and empties localStorage and sessionStorage. In-memory copies are the
 * caller's responsibility, e.g. by dispatching the data-cleared event.
 */
export async function eraseAllData(options: EraseOptions = {}): Promise<void> {
    const {
        db,
        storage = defaultStorage(),
        session = defaultSession(),
        deleteDatabase: removeDatabase = deleteIndexedDatabase,
    } = options;
    if (db) {
        for (const store of APP_DB_STORES) await db.clear(store);
    } else {
        await removeDatabase(APP_DB_NAME);
    }
    // Best effort: the app database is already empty, so a blocked legacy
    // deletion must not fail the whole erase.
    try {
        await removeDatabase(LEGACY_DB_NAME);
    } catch {
        // Another tab may still hold the legacy database open.
    }
    try {
        storage?.clear();
    } catch {
        // Storage can be unavailable in private modes.
    }
    try {
        session?.clear();
    } catch {
        // Storage can be unavailable in private modes.
    }
}
