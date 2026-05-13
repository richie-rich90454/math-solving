import type { HashRouter } from "../../router/HashRouter.js";
import type { RouteConfig } from "../../types/index.js";

export class Sidebar {
    #router: HashRouter;
    #element: HTMLElement | null = null;
    #open = false;

    constructor(router: HashRouter) {
        this.#router = router;
    }

    get open(): boolean {
        return this.#open;
    }

    toggle(): void {
        this.#open = !this.#open;
        this.#element?.classList.toggle("sidebar--open", this.#open);
    }

    setRoutes(routes: RouteConfig[]): void {
        if (!this.#element) return;
        this.#element.innerHTML = "";
        for (const r of routes) {
            const item = document.createElement("a");
            item.className = `sidebar__item${this.#router.activePath === r.path ? " sidebar__item--active" : ""}`;
            item.href = `#${r.path}`;

            const iconWrap = document.createElement("span");
            iconWrap.className = "sidebar__icon";
            const svg = r.icon();
            svg.setAttribute("width", "20");
            svg.setAttribute("height", "20");
            iconWrap.appendChild(svg);

            const label = document.createElement("span");
            label.className = "sidebar__label";
            label.textContent = r.title;

            item.append(iconWrap, label);
            this.#element!.appendChild(item);
        }
    }

    render(): HTMLElement {
        this.#element = document.createElement("nav");
        this.#element.className = "sidebar";
        return this.#element;
    }
}
