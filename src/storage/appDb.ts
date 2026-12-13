import { IndexedDBManager } from "./IndexedDBManager.js";

export const APP_DB_NAME = "openmathsolver";
export const APP_DB_VERSION = 2;
export const APP_DB_STORES = ["sessions", "preferences", "history"];

let instance: IndexedDBManager | null = null;

export function getAppDb(): IndexedDBManager {
    instance ??= new IndexedDBManager(APP_DB_NAME, APP_DB_VERSION, APP_DB_STORES);
    return instance;
}
