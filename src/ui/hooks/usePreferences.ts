import { useCallback, useEffect, useRef, useState } from "react";
import { ThemeManager, type ThemeMode } from "../ThemeManager.js";
import { PreferencesStore } from "../../storage/PreferencesStore.js";
import { getAppDb } from "../../storage/appDb.js";

export type FontSize = 14 | 16 | 18;

const FONT_KEY = "openmathsolver-font-size";
const DEFAULT_FONT: FontSize = 16;

const isFontSize = (value: number): value is FontSize =>
    value === 14 || value === 16 || value === 18;

function readFont(): FontSize {
    try {
        const value = parseInt(localStorage.getItem(FONT_KEY) ?? "");
        return isFontSize(value) ? value : DEFAULT_FONT;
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
    const managerRef = useRef<ThemeManager | null>(null);
    managerRef.current ??= new ThemeManager();
    const manager = managerRef.current;

    const [theme, setThemeState] = useState<ThemeMode>(() => manager.init());
    const [fontSize, setFontSizeState] = useState<FontSize>(readFont);
    const latest = useRef({ theme, fontSize });
    latest.current = { theme, fontSize };

    useEffect(() => {
        document.documentElement.dataset.fontSize =
            fontSize === 14 ? "small" : fontSize === 18 ? "large" : "medium";
    }, [fontSize]);

    useEffect(() => {
        new PreferencesStore(getAppDb())
            .load()
            .then((saved) => {
                if (!saved) return;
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
        new PreferencesStore(getAppDb())
            .save({ id: "user", theme: next.theme, fontSize: next.fontSize })
            .catch(() => {});
    }, []);

    const setTheme = useCallback(
        (next: ThemeMode) => {
            manager.set(next);
            setThemeState(next);
            persist({ theme: next, fontSize: latest.current.fontSize });
        },
        [manager, persist],
    );

    const setFontSize = useCallback(
        (next: FontSize) => {
            setFontSizeState(next);
            persist({ theme: latest.current.theme, fontSize: next });
        },
        [persist],
    );

    return { theme, fontSize, setTheme, setFontSize };
}
