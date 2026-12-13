import { IndexedDBManager } from "./IndexedDBManager.js";
import { APP_SCHEMA, copyLegacyDatabase } from "./migrations.js";

export const APP_DB_NAME = "kalveriel";
export const APP_DB_VERSION = 3;
export const APP_DB_STORES = ["sessions", "preferences", "history"];
export const LEGACY_DB_NAME = "openmathsolver";
export const LEGACY_DB_STORES = ["history", "preferences"];

let instance: IndexedDBManager | null = null;

export function getAppDb(): IndexedDBManager {
    instance ??= new IndexedDBManager(APP_DB_NAME, APP_DB_VERSION, APP_DB_STORES, {
        migrations: APP_SCHEMA,
        afterOpen: (db) =>
            copyLegacyDatabase(db, LEGACY_DB_NAME, LEGACY_DB_STORES).then(() => undefined),
    });
    return instance;
}
