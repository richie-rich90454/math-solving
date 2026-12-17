import type { PracticeSession } from "../types/index.js";
import { HISTORY_LIMIT, type HistoryEntry } from "./HistoryStore.js";
import type { StorageBackend } from "./IndexedDBManager.js";

export interface PreferencesRecord {
    id: string;
    theme: string;
    fontSize: number;
}

export interface SnapshotContents {
    history: HistoryEntry[];
    sessions: PracticeSession[];
    preferences: PreferencesRecord[];
}

export interface StorageSnapshot extends SnapshotContents {
    version: number;
    exportedAt: number;
}

export const SNAPSHOT_VERSION = 1;

/** Upper bound per collection so a hostile backup cannot exhaust memory. */
export const MAX_SNAPSHOT_RECORDS = 10_000;

/**
 * Upper bound on the raw snapshot text, checked before JSON.parse so a hostile
 * file cannot exhaust memory while being parsed. Measured in UTF-16 code units,
 * which is a cheap lower bound on the file size and the dominant cost in memory.
 */
export const MAX_SNAPSHOT_LENGTH = 25 * 1024 * 1024;

export type SnapshotValidation =
    | { ok: true; snapshot: StorageSnapshot }
    | { ok: false; errors: string[] };

export interface MergeStats {
    added: number;
    updated: number;
    kept: number;
}

export interface MergeStatsMap {
    history: MergeStats;
    sessions: MergeStats;
    preferences: MergeStats;
}

export interface MergeResult extends SnapshotContents {
    stats: MergeStatsMap;
}

export type ImportResult =
    | { ok: true; stats: MergeStatsMap; warnings: string[] }
    | { ok: false; errors: string[] };

export function createSnapshot(
    input: SnapshotContents & { exportedAt?: number; version?: number },
): StorageSnapshot {
    return {
        version: input.version ?? SNAPSHOT_VERSION,
        exportedAt: input.exportedAt ?? Date.now(),
        history: [...input.history],
        sessions: [...input.sessions],
        preferences: [...input.preferences],
    };
}

export function serializeSnapshot(snapshot: StorageSnapshot): string {
    return JSON.stringify(snapshot, null, 2);
}

export function parseSnapshot(json: string): SnapshotValidation {
    if (json.length > MAX_SNAPSHOT_LENGTH) {
        return {
            ok: false,
            errors: [
                `Snapshot is too large: ${json.length} characters exceeds the ${MAX_SNAPSHOT_LENGTH} character limit.`,
            ],
        };
    }
    let value: unknown;
    try {
        value = JSON.parse(json);
    } catch {
        return { ok: false, errors: ["Snapshot is not valid JSON."] };
    }
    return validateSnapshot(value);
}

export function validateSnapshot(value: unknown): SnapshotValidation {
    if (!isObject(value)) {
        return { ok: false, errors: ["Snapshot must be a JSON object."] };
    }
    const errors: string[] = [];
    if (value.version !== undefined && typeof value.version !== "number") {
        errors.push("version must be a number.");
    }
    if (value.exportedAt !== undefined && typeof value.exportedAt !== "number") {
        errors.push("exportedAt must be a number.");
    }
    const history = collect(value.history, "history", isHistoryEntry, errors);
    const sessions = collect(value.sessions, "sessions", isPracticeSession, errors);
    const preferences = collect(value.preferences, "preferences", isPreferences, errors);
    if (errors.length > 0) return { ok: false, errors };
    return {
        ok: true,
        snapshot: {
            version: typeof value.version === "number" ? value.version : SNAPSHOT_VERSION,
            exportedAt: typeof value.exportedAt === "number" ? value.exportedAt : Date.now(),
            history,
            sessions,
            preferences,
        },
    };
}

/**
 * Merges an imported snapshot into the current contents. Records are keyed by
 * id: newer history entries and sessions win, preferences always take the
 * imported value.
 */
export function mergeSnapshot(current: SnapshotContents, snapshot: StorageSnapshot): MergeResult {
    const history = mergeById(
        current.history,
        snapshot.history,
        (a, b) => b.createdAt >= a.createdAt,
    );
    const sessions = mergeById(current.sessions, snapshot.sessions, (a, b) => b.date >= a.date);
    const preferences = mergeById(current.preferences, snapshot.preferences, () => true);
    return {
        history: history.records,
        sessions: sessions.records,
        preferences: preferences.records,
        stats: {
            history: history.stats,
            sessions: sessions.stats,
            preferences: preferences.stats,
        },
    };
}

export async function exportSnapshot(db: StorageBackend): Promise<StorageSnapshot> {
    const [history, sessions, preferences] = await Promise.all([
        db.getAll<HistoryEntry>("history"),
        db.getAll<PracticeSession>("sessions"),
        db.getAll<PreferencesRecord>("preferences"),
    ]);
    return createSnapshot({ history, sessions, preferences });
}

/** Serialized backup, ready to download from the Settings page. */
export async function exportSnapshotJson(db: StorageBackend): Promise<string> {
    return serializeSnapshot(await exportSnapshot(db));
}

/** Restores a downloaded backup, merging it into the current stores. */
export async function restoreSnapshot(db: StorageBackend, json: string): Promise<ImportResult> {
    return importSnapshot(db, json);
}

export async function importSnapshot(db: StorageBackend, json: string): Promise<ImportResult> {
    const parsed = parseSnapshot(json);
    if (!parsed.ok) return parsed;
    const [history, sessions, preferences] = await Promise.all([
        db.getAll<HistoryEntry>("history"),
        db.getAll<PracticeSession>("sessions"),
        db.getAll<PreferencesRecord>("preferences"),
    ]);
    const merged = mergeSnapshot({ history, sessions, preferences }, parsed.snapshot);
    const warnings: string[] = [];
    // The next history write enforces HISTORY_LIMIT, so an import must not
    // silently create records that would be deleted moments later.
    let mergedHistory = merged.history;
    if (mergedHistory.length > HISTORY_LIMIT) {
        mergedHistory = [...mergedHistory]
            .sort((a, b) => b.createdAt - a.createdAt)
            .slice(0, HISTORY_LIMIT);
        warnings.push(
            `history was trimmed to the newest ${HISTORY_LIMIT} of ${merged.history.length} records.`,
        );
    }
    const entries = [
        ...mergedHistory.map((value) => ({ store: "history", value })),
        ...merged.sessions.map((value) => ({ store: "sessions", value })),
        ...merged.preferences.map((value) => ({ store: "preferences", value })),
    ];
    try {
        if (db.putAll) {
            await db.putAll(entries);
        } else {
            for (const { store, value } of entries) await db.put(store, value);
        }
    } catch (error) {
        return { ok: false, errors: [error instanceof Error ? error.message : "Import failed."] };
    }
    return { ok: true, stats: merged.stats, warnings };
}

function mergeById<T extends { id: string }>(
    current: T[],
    incoming: T[],
    preferIncoming: (current: T, incoming: T) => boolean,
): { records: T[]; stats: MergeStats } {
    const records = new Map(current.map((record) => [record.id, record]));
    const stats: MergeStats = { added: 0, updated: 0, kept: 0 };
    for (const record of incoming) {
        const existing = records.get(record.id);
        if (!existing) {
            records.set(record.id, record);
            stats.added++;
        } else if (preferIncoming(existing, record)) {
            records.set(record.id, record);
            stats.updated++;
        } else {
            stats.kept++;
        }
    }
    return { records: [...records.values()], stats };
}

function collect<T>(
    input: unknown,
    label: string,
    guard: (value: unknown) => value is T,
    errors: string[],
): T[] {
    if (input === undefined) return [];
    if (!Array.isArray(input)) {
        errors.push(`${label} must be an array.`);
        return [];
    }
    if (input.length > MAX_SNAPSHOT_RECORDS) {
        errors.push(
            `${label} must contain at most ${MAX_SNAPSHOT_RECORDS} records, got ${input.length}.`,
        );
        return [];
    }
    const out: T[] = [];
    input.forEach((item, index) => {
        if (guard(item)) out.push(item);
        else errors.push(`${label}[${index}] is invalid.`);
    });
    return out;
}

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
    return (
        isObject(value) &&
        typeof value.id === "string" &&
        typeof value.expression === "string" &&
        typeof value.resultLatex === "string" &&
        typeof value.createdAt === "number"
    );
}

function isPracticeSession(value: unknown): value is PracticeSession {
    if (!isObject(value)) return false;
    return (
        typeof value.id === "string" &&
        typeof value.date === "number" &&
        typeof value.score === "number" &&
        Array.isArray(value.problems) &&
        value.problems.every(
            (problem) =>
                isObject(problem) &&
                typeof problem.problemId === "string" &&
                typeof problem.correct === "boolean" &&
                typeof problem.timeMs === "number",
        )
    );
}

function isPreferences(value: unknown): value is PreferencesRecord {
    return (
        isObject(value) &&
        typeof value.id === "string" &&
        typeof value.theme === "string" &&
        typeof value.fontSize === "number"
    );
}
