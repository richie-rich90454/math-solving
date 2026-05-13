export class ThemeManager {
    #key = "openmathsolver-theme";
    #current: "light" | "dark" = "light";

    init(): void {
        const saved = localStorage.getItem(this.#key) as "light" | "dark" | null;
        const theme = saved ?? this.#systemPref();
        this.apply(theme);
    }

    get current(): "light" | "dark" {
        return this.#current;
    }

    toggle(): void {
        const next = this.#current === "light" ? "dark" : "light";
        this.apply(next);
    }

    set(theme: "light" | "dark"): void {
        this.apply(theme);
    }

    private apply(theme: "light" | "dark"): void {
        this.#current = theme;
        localStorage.setItem(this.#key, theme);

        const root = document.documentElement;

        if (theme === "dark") {
            root.style.setProperty("--fill-color", "#ffffff");
            root.style.setProperty("--neutral-fill-input-rest", "#1a1a1a");
            root.style.setProperty("--neutral-fill-input-hover", "#2a2a2a");
            root.style.setProperty("--neutral-fill-input-focus", "#2a2a2a");
            root.style.setProperty("--neutral-fill-input-active", "#303030");
            root.style.setProperty("--neutral-fill-stealth-rest", "rgba(255,255,255,0.06)");
            root.style.setProperty("--neutral-fill-stealth-hover", "rgba(255,255,255,0.1)");
            root.style.setProperty("--neutral-fill-layer-rest", "#242424");
            root.style.setProperty("--neutral-layer-1", "#1a1a1a");
            root.style.setProperty("--neutral-layer-2", "#242424");
            root.style.setProperty("--neutral-layer-3", "#2e2e2e");
            root.style.setProperty("--neutral-layer-4", "#383838");
            root.style.setProperty("--neutral-layer-card-container", "#242424");
            root.style.setProperty("--neutral-stroke-layer-1", "#383838");
            root.style.setProperty("--neutral-foreground-1", "#f0f0f0");
            root.style.setProperty("--neutral-foreground-2", "#d6d6d6");
            root.style.setProperty("--neutral-foreground-3", "#adadad");
            root.style.setProperty("--neutral-foreground-hint", "#6e6e6e");
            root.style.setProperty("--accent-fill-rest", "#00A6A6");
            root.style.setProperty("--accent-fill-hover", "#009393");
            root.style.setProperty("--accent-foreground-rest", "#00A6A6");
            root.style.setProperty("--error-foreground-rest", "#E74856");
            root.style.setProperty("--body-font", '"Noto Sans", "Segoe UI", system-ui, sans-serif');
        } else {
            root.style.setProperty("--fill-color", "#000000");
            root.style.setProperty("--neutral-fill-input-rest", "#ffffff");
            root.style.setProperty("--neutral-fill-input-hover", "#f5f5f5");
            root.style.setProperty("--neutral-fill-input-focus", "#f5f5f5");
            root.style.setProperty("--neutral-fill-input-active", "#ebebeb");
            root.style.setProperty("--neutral-fill-stealth-rest", "rgba(0,0,0,0.04)");
            root.style.setProperty("--neutral-fill-stealth-hover", "rgba(0,0,0,0.06)");
            root.style.setProperty("--neutral-fill-layer-rest", "#fafafa");
            root.style.setProperty("--neutral-layer-1", "#ffffff");
            root.style.setProperty("--neutral-layer-2", "#fafafa");
            root.style.setProperty("--neutral-layer-3", "#f0f0f0");
            root.style.setProperty("--neutral-layer-4", "#e8e8e8");
            root.style.setProperty("--neutral-layer-card-container", "#ffffff");
            root.style.setProperty("--neutral-stroke-layer-1", "#e0e0e0");
            root.style.setProperty("--neutral-foreground-1", "#1a1a1a");
            root.style.setProperty("--neutral-foreground-2", "#333333");
            root.style.setProperty("--neutral-foreground-3", "#616161");
            root.style.setProperty("--neutral-foreground-hint", "#8a8a8a");
            root.style.setProperty("--accent-fill-rest", "#00A6A6");
            root.style.setProperty("--accent-fill-hover", "#009393");
            root.style.setProperty("--accent-foreground-rest", "#00A6A6");
            root.style.setProperty("--error-foreground-rest", "#C42B1C");
            root.style.setProperty("--body-font", '"Noto Sans", "Segoe UI", system-ui, sans-serif');
        }
    }

    #systemPref(): "light" | "dark" {
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
}
