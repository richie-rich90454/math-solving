import { useCallback, useSyncExternalStore } from "react";
import { ThemeManager, type ThemeMode } from "../ThemeManager.js";
import { PreferencesStore } from "../../storage/PreferencesStore.js";
import { getAppDb } from "../../storage/appDb.js";

export type FontSize = 14 | 16 | 18;

const FONT_KEY = "kalveriel-font-size";
const LEGACY_FONT_KEY = "openmathsolver-font-size";
const DEFAULT_FONT: FontSize = 16;

export const isFontSize = (value: number): value is FontSize =>
    value === 14 || value === 16 || value === 18;

function readFont(): FontSize {
    try {
        const stored = localStorage.getItem(FONT_KEY);
        const legacy = stored === null ? localStorage.getItem(LEGACY_FONT_KEY) : null;
        const value = parseInt(stored ?? legacy ?? "");
        const size = isFontSize(value) ? value : DEFAULT_FONT;
        // Migrate the pre-rename key so it only has to be read once.
        if (legacy !== null && isFontSize(value)) localStorage.setItem(FONT_KEY, String(size));
        return size;
    } catch {
        return DEFAULT_FONT;
    }
}

interface PreferencesState {
    theme: ThemeMode;
    fontSize: FontSize;
}

const DEFAULT_STATE: PreferencesState = { theme: "light", fontSize: DEFAULT_FONT };

// One module-level store so every usePreferences caller (App, SettingsPage,
// dialogs) sees and writes the same state instead of fighting over it.
let state: PreferencesState | null = null;
let manager = new ThemeManager();
let changed = false;
let generation = 0;
let loading: Promise<void> | null = null;
let saveChain: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();

function emit(next: PreferencesState): void {
    state = next;
    for (const listener of listeners) listener();
}

function getState(): PreferencesState {
    if (!state) {
        state = { theme: manager.init(), fontSize: readFont() };
    }
    return state;
}

function ensureLoaded(): void {
    if (loading) return;
    const loadGeneration = generation;
    loading = new PreferencesStore(getAppDb())
        .load()
        .then((saved) => {
            // A load started before a data clear must not restore what was erased.
            if (loadGeneration !== generation) return;
            // A saved record must not overwrite a choice the user made while it was loading.
            if (!saved || changed) return;
            const current = getState();
            let next = current;
            if (saved.theme === "light" || saved.theme === "dark") {
                manager.set(saved.theme);
                next = { ...next, theme: saved.theme };
            }
            if (isFontSize(saved.fontSize)) next = { ...next, fontSize: saved.fontSize };
            if (next !== current) emit(next);
        })
        .catch(() => {});
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    ensureLoaded();
    return () => {
        listeners.delete(listener);
    };
}

function persist(next: PreferencesState): void {
    try {
        localStorage.setItem(FONT_KEY, String(next.fontSize));
    } catch {
        // storage can be unavailable in private modes
    }
    // Saves are chained so an older snapshot cannot land after a newer one.
    saveChain = saveChain
        .then(() =>
            new PreferencesStore(getAppDb()).save({
                id: "user",
                theme: next.theme,
                fontSize: next.fontSize,
            }),
        )
        .catch(() => {});
}

function setTheme(next: ThemeMode): void {
    changed = true;
    manager.set(next);
    const current = getState();
    emit({ theme: next, fontSize: current.fontSize });
    persist({ theme: next, fontSize: current.fontSize });
}

function setFontSize(next: FontSize): void {
    changed = true;
    const current = getState();
    emit({ theme: current.theme, fontSize: next });
    persist({ theme: current.theme, fontSize: next });
}

/**
 * Drops every in-memory preference, for "clear local data" and for tests.
 * By default the defaults are applied without writing to storage. With
 * `fromStorage` the next read re-reads storage instead (a reload simulation).
 */
export function resetPreferences(fromStorage = false): void {
    manager = new ThemeManager();
    changed = false;
    generation += 1;
    loading = null;
    saveChain = Promise.resolve();
    state = fromStorage ? null : { ...DEFAULT_STATE };
    document.documentElement.dataset.theme = DEFAULT_STATE.theme;
    for (const listener of listeners) listener();
}

export function usePreferences(): {
    theme: ThemeMode;
    fontSize: FontSize;
    setTheme: (theme: ThemeMode) => void;
    setFontSize: (size: FontSize) => void;
} {
    const current = useSyncExternalStore(subscribe, getState, () => DEFAULT_STATE);
    const changeTheme = useCallback((theme: ThemeMode) => setTheme(theme), []);
    const changeFontSize = useCallback((size: FontSize) => setFontSize(size), []);
    return {
        theme: current.theme,
        fontSize: current.fontSize,
        setTheme: changeTheme,
        setFontSize: changeFontSize,
    };
}
