import type { Sidebar } from "./Sidebar.js";
import type { ThemeManager } from "../ThemeManager.js";
import { Icons } from "../icons.js";

export class TopBar {
    #sidebar: Sidebar;
    #theme: ThemeManager;

    constructor(sidebar: Sidebar, theme: ThemeManager) {
        this.#sidebar = sidebar;
        this.#theme = theme;
    }

    render(): HTMLElement {
        const topbar = document.createElement("header");
        topbar.className = "topbar";

        const menuBtn = document.createElement("button");
        menuBtn.className = "topbar__menu-btn topbar__menu-btn--mobile";
        menuBtn.setAttribute("aria-label", "Toggle navigation");
        menuBtn.appendChild(Icons.hamburger());
        menuBtn.addEventListener("click", () => this.#sidebar.toggle());

        const logo = document.createElement("div");
        logo.className = "topbar__logo";

        const logoIcon = document.createElement("span");
        logoIcon.className = "topbar__logo-icon";
        const svg = Icons.solve();
        svg.setAttribute("width", "20");
        svg.setAttribute("height", "20");
        logoIcon.appendChild(svg);

        const logoText = document.createElement("span");
        logoText.className = "topbar__logo-text";
        logoText.textContent = "Math Solver";

        logo.append(logoIcon, logoText);

        const spacer = document.createElement("div");
        spacer.style.flex = "1";

        const themeBtn = document.createElement("button");
        themeBtn.className = "topbar__menu-btn";
        themeBtn.setAttribute("aria-label", "Toggle theme");
        this.#updateThemeBtn(themeBtn);
        themeBtn.addEventListener("click", () => {
            this.#theme.toggle();
            this.#updateThemeBtn(themeBtn);
        });

        topbar.append(menuBtn, logo, spacer, themeBtn);
        return topbar;
    }

    #updateThemeBtn(btn: HTMLElement): void {
        btn.innerHTML = "";
        const ico = this.#theme.current === "dark" ? Icons.sun() : Icons.moon();
        ico.setAttribute("width", "20");
        ico.setAttribute("height", "20");
        btn.appendChild(ico);
    }
}
