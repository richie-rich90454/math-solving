import type { RouteConfig } from "../types/index.js";

export class HashRouter {
    #routes: RouteConfig[] = [];
    #container: HTMLElement | null = null;
    #activePath: string = "";

    get activePath(): string {
        return this.#activePath;
    }

    init(routes: RouteConfig[], container: HTMLElement): void {
        this.#routes = routes;
        this.#container = container;
        window.addEventListener("hashchange", this.#onChange);
        this.#navigateFromHash();
    }

    navigate(path: string): void {
        window.location.hash = `#${path}`;
    }

    #navigateFromHash(): void {
        const hash = window.location.hash.slice(1) || "/solve";
        const route = this.#routes.find((r) => this.#match(hash, r.path));
        if (route && this.#container) {
            this.#activePath = route.path;
            this.#container.innerHTML = "";
            route.render(this.#container);
        }
    }

    #match(hash: string, pattern: string): boolean {
        if (pattern.includes(":")) {
            const regex = new RegExp("^" + pattern.replace(/:[^/]+/g, "([^/]+)") + "$");
            return regex.test(hash);
        }
        return hash === pattern;
    }

    #onChange = (): void => {
        this.#navigateFromHash();
    };
}
