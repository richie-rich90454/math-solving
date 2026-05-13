import { FluentUIRenderer } from "../FluentUIRenderer.js";
import type { Sidebar } from "./Sidebar.js";
import type { ThemeManager } from "../ThemeManager.js";

export class TopBar {
    #sidebar: Sidebar;
    #theme: ThemeManager;
    #renderer = new FluentUIRenderer();

    constructor(sidebar: Sidebar, theme: ThemeManager) {
        this.#sidebar = sidebar;
        this.#theme = theme;
    }

    render(): HTMLElement {
        const menuBtn = this.#renderer.el(
            "button",
            {
                class: "topbar__menu-btn",
                "aria-label": "Toggle navigation",
            },
            ["☰"],
        );
        menuBtn.addEventListener("click", () => this.#sidebar.toggle());

        const logo = this.#renderer.el("div", { class: "topbar__logo" }, [
            this.#renderer.el("span", { class: "topbar__logo-icon" }, ["📐"]),
            this.#renderer.el("span", { class: "topbar__logo-text" }, ["Math Solver"]),
        ]);

        const spacer = this.#renderer.el("div", { style: "flex:1" });

        const themeBtn = this.#renderer.el(
            "button",
            {
                class: "topbar__menu-btn",
                "aria-label": "Toggle theme",
            },
            [this.#theme.current === "dark" ? "☀" : "🌙"],
        );
        themeBtn.addEventListener("click", () => {
            this.#theme.toggle();
            themeBtn.textContent = this.#theme.current === "dark" ? "☀" : "🌙";
        });

        return this.#renderer.el("header", { class: "topbar" }, [menuBtn, logo, spacer, themeBtn]);
    }
}
