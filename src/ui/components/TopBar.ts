import { FluentUIRenderer } from "../FluentUIRenderer.js";
import type { Sidebar } from "./Sidebar.js";

export class TopBar {
    #sidebar: Sidebar;
    #renderer = new FluentUIRenderer();

    constructor(sidebar: Sidebar) {
        this.#sidebar = sidebar;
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

        return this.#renderer.el("header", { class: "topbar" }, [menuBtn, logo]);
    }
}
