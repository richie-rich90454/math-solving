export class ThemeManager {
    #key = "openmathsolver-theme";

    init(): void {
        const saved = localStorage.getItem(this.#key) as "light" | "dark" | "auto" | null;
        const theme = saved ?? "auto";
        this.apply(theme);
        if (theme === "auto") this.#watchSystem();
    }

    set(theme: "light" | "dark" | "auto"): void {
        localStorage.setItem(this.#key, theme);
        this.apply(theme);
    }

    private apply(theme: "light" | "dark" | "auto"): void {
        const resolved = theme === "auto" ? this.#systemPreference() : theme;
        document.documentElement.setAttribute("data-theme", resolved);
    }

    #systemPreference(): "light" | "dark" {
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }

    #watchSystem(): void {
        window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
            const saved = localStorage.getItem(this.#key);
            if (saved === "auto") this.apply("auto");
        });
    }
}
