export class ThemeManager {
    #key = "openmathsolver-theme";
    #current: "light" | "dark" = "light";
    #provider: HTMLElement | null = null;

    init(provider: HTMLElement): void {
        this.#provider = provider;
        const saved = localStorage.getItem(this.#key) as "light" | "dark" | null;
        this.apply(saved ?? this.#systemPref());
    }

    get current(): "light" | "dark" {
        return this.#current;
    }

    toggle(): void {
        this.apply(this.#current === "light" ? "dark" : "light");
    }

    private apply(theme: "light" | "dark"): void {
        this.#current = theme;
        localStorage.setItem(this.#key, theme);
        if (!this.#provider) return;

        if (theme === "dark") {
            this.#provider.setAttribute("fill-color", "#1a1a1a");
            this.#provider.setAttribute("base-layer-luminance", "0.15");
            this.#provider.setAttribute("accent-base-color", "#00A6A6");
        } else {
            this.#provider.setAttribute("fill-color", "#ffffff");
            this.#provider.setAttribute("base-layer-luminance", "1");
            this.#provider.setAttribute("accent-base-color", "#00A6A6");
        }
    }

    #systemPref(): "light" | "dark" {
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
}
