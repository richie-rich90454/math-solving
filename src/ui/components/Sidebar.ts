import { FluentUIRenderer } from "../FluentUIRenderer.js";
import type { HashRouter } from "../../router/HashRouter.js";
import type { RouteConfig } from "../../types/index.js";

export class Sidebar {
    #router: HashRouter;
    #renderer = new FluentUIRenderer();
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
        const nav = this.#element.querySelector(".sidebar__nav");
        if (!nav) return;
        nav.innerHTML = "";
        for (const r of routes) {
            const item = this.#renderer.el(
                "a",
                {
                    class: `sidebar__item${this.#router.activePath === r.path ? " sidebar__item--active" : ""}`,
                    href: `#${r.path}`,
                },
                [
                    this.#renderer.el("span", { class: "sidebar__icon" }, [r.icon]),
                    this.#renderer.el("span", { class: "sidebar__label" }, [r.title]),
                ],
            );
            nav.appendChild(item);
        }
    }

    render(): HTMLElement {
        this.#element = this.#renderer.el("nav", { class: "sidebar acrylic" });
        const header = this.#renderer.el("div", { class: "sidebar__header" }, [
            this.#renderer.el("span", { class: "sidebar__brand" }, ["📐"]),
            this.#renderer.el("span", { class: "sidebar__name" }, ["Math Solver"]),
        ]);
        const nav = this.#renderer.el("div", { class: "sidebar__nav" });
        this.#element.append(header, nav);
        return this.#element;
    }
}
