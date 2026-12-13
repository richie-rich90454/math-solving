export interface IndexPlan {
    name: string;
    keyPath: string;
}

export interface StorePlan {
    name: string;
    keyPath?: string;
    indexes?: IndexPlan[];
}

export interface IndexAddition {
    store: string;
    name: string;
    keyPath: string;
}

export interface MigrationStep {
    version: number;
    stores?: StorePlan[];
    indexes?: IndexAddition[];
}

/**
 * The versioned layout of the app database. Version 2 is the legacy layout that
 * shipped before indexes existed; version 3 adds the indexes used for paging.
 */
export const APP_SCHEMA: MigrationStep[] = [
    {
        version: 1,
        stores: [{ name: "sessions" }, { name: "preferences" }, { name: "history" }],
    },
    { version: 2 },
    {
        version: 3,
        indexes: [
            { store: "history", name: "by_createdAt", keyPath: "createdAt" },
            { store: "sessions", name: "by_date", keyPath: "date" },
        ],
    },
];

export function planUpgrade(
    fromVersion: number,
    toVersion: number,
    migrations: MigrationStep[] = APP_SCHEMA,
): MigrationStep[] {
    return migrations
        .filter((step) => step.version > fromVersion && step.version <= toVersion)
        .sort((a, b) => a.version - b.version);
}

export interface UpgradeObjectStore {
    indexNames: { contains(name: string): boolean };
    createIndex(name: string, keyPath: string): unknown;
}

export interface UpgradeTransaction {
    objectStore(name: string): UpgradeObjectStore;
}

export interface UpgradeDatabase {
    objectStoreNames: { contains(name: string): boolean };
    createObjectStore(name: string, options?: { keyPath?: string }): UpgradeObjectStore;
}

/**
 * Applies every migration step in (fromVersion, toVersion]. Each operation checks
 * for existing stores and indexes first, so running a step twice is a no-op.
 */
export function applyMigrations(
    db: UpgradeDatabase,
    tx: UpgradeTransaction,
    fromVersion: number,
    toVersion: number,
    migrations: MigrationStep[] = APP_SCHEMA,
): number {
    let applied = 0;
    for (const step of planUpgrade(fromVersion, toVersion, migrations)) {
        for (const store of step.stores ?? []) {
            if (!db.objectStoreNames.contains(store.name)) {
                db.createObjectStore(store.name, { keyPath: store.keyPath ?? "id" });
            }
            for (const index of store.indexes ?? []) ensureIndex(db, tx, store.name, index);
        }
        for (const index of step.indexes ?? []) ensureIndex(db, tx, index.store, index);
        applied++;
    }
    return applied;
}

function ensureIndex(
    db: UpgradeDatabase,
    tx: UpgradeTransaction,
    storeName: string,
    index: IndexPlan,
): boolean {
    if (!db.objectStoreNames.contains(storeName)) return false;
    const store = tx.objectStore(storeName);
    if (store.indexNames.contains(index.name)) return false;
    store.createIndex(index.name, index.keyPath);
    return true;
}

export interface LegacyCopyResult {
    skipped: boolean;
    copied: number;
    stores: string[];
}

/**
 * Copies records from a legacy database into the current one. Existing ids win,
 * so the copy is idempotent and never overwrites newer data. The legacy database
 * is only ever read (never deleted), so a failed copy cannot lose data.
 */
export async function copyLegacyDatabase(
    target: IDBDatabase,
    legacyName: string,
    storeNames: string[],
): Promise<LegacyCopyResult> {
    let legacy: IDBDatabase | null;
    try {
        legacy = await openExistingDatabase(legacyName);
    } catch {
        return { skipped: true, copied: 0, stores: [] };
    }
    if (!legacy) return { skipped: true, copied: 0, stores: [] };

    const copiedStores: string[] = [];
    let copied = 0;
    try {
        for (const storeName of storeNames) {
            if (
                !legacy.objectStoreNames.contains(storeName) ||
                !target.objectStoreNames.contains(storeName)
            ) {
                continue;
            }
            const legacyRecords = await readAllWithKeys(legacy, storeName);
            if (legacyRecords.length === 0) continue;
            const existing = new Set(
                (await readAllWithKeys(target, storeName)).map((record) => record.id),
            );
            const pending = legacyRecords
                .filter((record) => !existing.has(record.id))
                .map((record) => record.value);
            if (pending.length === 0) continue;
            await writeAll(target, storeName, pending);
            copied += pending.length;
            copiedStores.push(storeName);
        }
    } finally {
        legacy.close();
    }
    return { skipped: false, copied, stores: copiedStores };
}

function openExistingDatabase(name: string): Promise<IDBDatabase | null> {
    return new Promise((resolve, reject) => {
        let req: IDBOpenDBRequest;
        try {
            req = indexedDB.open(name);
        } catch (error) {
            reject(error);
            return;
        }
        let created = false;
        req.onupgradeneeded = () => {
            // The legacy database does not exist; do not leave an empty one behind.
            created = true;
            req.result.close();
        };
        req.onsuccess = () => {
            const db = req.result;
            if (!created) {
                resolve(db);
                return;
            }
            db.close();
            const deletion = indexedDB.deleteDatabase(name);
            deletion.onsuccess = () => resolve(null);
            deletion.onerror = () => resolve(null);
            deletion.onblocked = () => resolve(null);
        };
        req.onerror = () => reject(req.error ?? new Error("Could not open the legacy database."));
        req.onblocked = () => resolve(null);
    });
}

function readAllWithKeys(
    db: IDBDatabase,
    storeName: string,
): Promise<{ id: string; value: { id: string } }[]> {
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, "readonly");
        const req = tx.objectStore(storeName).openCursor();
        const records: { id: string; value: { id: string } }[] = [];
        req.onsuccess = () => {
            const cursor = req.result;
            if (!cursor) {
                resolve(records);
                return;
            }
            const value = cursor.value as { id?: unknown };
            const id = typeof value?.id === "string" ? value.id : String(cursor.primaryKey);
            records.push({ id, value: { ...(value as object), id } as { id: string } });
            cursor.continue();
        };
        req.onerror = () => reject(req.error ?? new Error("Read failed."));
        tx.onabort = () => reject(tx.error ?? new Error("Read aborted."));
    });
}

function writeAll<T extends { id: string }>(
    db: IDBDatabase,
    storeName: string,
    records: T[],
): Promise<void> {
    if (records.length === 0) return Promise.resolve();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, "readwrite");
        const store = tx.objectStore(storeName);
        for (const record of records) store.put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error("Write failed."));
        tx.onabort = () => reject(tx.error ?? new Error("Write aborted."));
    });
}

/** Ids of the oldest entries beyond `limit`, newest-first input order preserved. */
export function planTrim<T extends { id: string; createdAt: number }>(
    entries: T[],
    limit: number,
): string[] {
    if (limit < 0) return [];
    return [...entries]
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(limit)
        .map((entry) => entry.id);
}

export function isQuotaExceededError(error: unknown): boolean {
    if (!error || typeof error !== "object") return false;
    const candidate = error as { name?: unknown; code?: unknown };
    return (
        candidate.name === "QuotaExceededError" ||
        candidate.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
        candidate.code === 22
    );
}

/** Merges legacy records into current ones; current ids win. */
export function mergeRecords<T extends { id: string }>(current: T[], legacy: T[]): T[] {
    const seen = new Set(current.map((record) => record.id));
    const merged = [...current];
    for (const record of legacy) {
        if (seen.has(record.id)) continue;
        seen.add(record.id);
        merged.push(record);
    }
    return merged;
}
