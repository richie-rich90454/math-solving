import { useCallback, useEffect, useRef, useState } from "react";
import { ThemeManager, type ThemeMode } from "../ThemeManager.js";
import { PreferencesStore } from "../../storage/PreferencesStore.js";
import { getAppDb } from "../../storage/appDb.js";

export type FontSize = 14 | 16 | 18;

const FONT_KEY = "kalveriel-font-size";
const LEGACY_FONT_KEY = "openmathsolver-font-size";
const DEFAULT_FONT: FontSize = 16;

const isFontSize = (value: number): value is FontSize =>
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

export function usePreferences(): {
    theme: ThemeMode;
    fontSize: FontSize;
    setTheme: (theme: ThemeMode) => void;
    setFontSize: (size: FontSize) => void;
} {
    const [manager] = useState(() => new ThemeManager());
    const [theme, setThemeState] = useState<ThemeMode>(() => manager.init());
    const [fontSize, setFontSizeState] = useState<FontSize>(readFont);
    const latest = useRef({ theme, fontSize });
    // A saved record must not overwrite a choice the user made while it was loading.
    const changed = useRef(false);
    // Saves are chained so an older snapshot cannot land after a newer one.
    const saveChain = useRef<Promise<void>>(Promise.resolve());

    useEffect(() => {
        latest.current = { theme, fontSize };
    }, [theme, fontSize]);

    useEffect(() => {
        new PreferencesStore(getAppDb())
            .load()
            .then((saved) => {
                if (!saved || changed.current) return;
                if (saved.theme === "light" || saved.theme === "dark") {
                    manager.set(saved.theme);
                    setThemeState(saved.theme);
                }
                if (isFontSize(saved.fontSize)) setFontSizeState(saved.fontSize);
            })
            .catch(() => {});
    }, [manager]);

    const persist = useCallback((next: { theme: ThemeMode; fontSize: FontSize }) => {
        try {
            localStorage.setItem(FONT_KEY, String(next.fontSize));
        } catch {
            // storage can be unavailable in private modes
        }
        saveChain.current = saveChain.current
            .then(() =>
                new PreferencesStore(getAppDb()).save({
                    id: "user",
                    theme: next.theme,
                    fontSize: next.fontSize,
                }),
            )
            .catch(() => {});
    }, []);

    const setTheme = useCallback(
        (next: ThemeMode) => {
            changed.current = true;
            manager.set(next);
            setThemeState(next);
            const nextState = { theme: next, fontSize: latest.current.fontSize };
            latest.current = nextState;
            persist(nextState);
        },
        [manager, persist],
    );

    const setFontSize = useCallback(
        (next: FontSize) => {
            changed.current = true;
            setFontSizeState(next);
            const nextState = { theme: latest.current.theme, fontSize: next };
            latest.current = nextState;
            persist(nextState);
        },
        [persist],
    );

    return { theme, fontSize, setTheme, setFontSize };
}
