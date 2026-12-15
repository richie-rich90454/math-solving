import { BRAND_ACCENT, CANVAS_COLOR } from "./theme.js";

export type ThemeMode = "light" | "dark";

export class ThemeManager {
    #key = "kalveriel-theme";
    #legacyKey = "openmathsolver-theme";
    #current: ThemeMode = "light";
    #provider: HTMLElement | null = null;

    get current(): ThemeMode {
        return this.#current;
    }

    init(provider?: HTMLElement): ThemeMode {
        this.#provider = provider ?? null;
        this.#apply(this.#read() ?? this.#systemPref());
        return this.#current;
    }

    toggle(): ThemeMode {
        this.#apply(this.#current === "light" ? "dark" : "light");
        return this.#current;
    }

    set(theme: ThemeMode): void {
        this.#apply(theme);
    }

    #read(): ThemeMode | null {
        try {
            const value = localStorage.getItem(this.#key) ?? localStorage.getItem(this.#legacyKey);
            return value === "light" || value === "dark" ? value : null;
        } catch {
            return null;
        }
    }

    #apply(theme: ThemeMode): void {
        this.#current = theme;
        try {
            localStorage.setItem(this.#key, theme);
        } catch {
            // storage can be unavailable in private modes
        }
        document.documentElement.dataset.theme = theme;
        if (!this.#provider) return;
        this.#provider.setAttribute("fill-color", CANVAS_COLOR[theme]);
        this.#provider.setAttribute("base-layer-luminance", theme === "dark" ? "0.15" : "1");
        this.#provider.setAttribute("accent-base-color", BRAND_ACCENT);
    }

    #systemPref(): ThemeMode {
        return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
}
