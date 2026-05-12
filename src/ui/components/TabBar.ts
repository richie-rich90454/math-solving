import { FluentUIRenderer } from "../FluentUIRenderer.js";

interface TabConfig {
    tabs: { id: string; label: string }[];
    activeTab?: string;
    onChange?: (tabId: string) => void;
}

export class TabBar {
    #renderer = new FluentUIRenderer();
    #element: HTMLElement;
    #activeTab: string;

    constructor(config: TabConfig) {
        this.#element = this.#renderer.el("div", { class: "fluent-tabbar", role: "tablist" });
        this.#activeTab = config.activeTab ?? config.tabs[0]?.id ?? "";

        for (const tab of config.tabs) {
            const btn = this.#renderer.el(
                "button",
                {
                    class: `fluent-tabbar__tab ${tab.id === this.#activeTab ? "fluent-tabbar__tab--active" : ""}`,
                    role: "tab",
                    "aria-selected": tab.id === this.#activeTab ? "true" : "false",
                    "data-tab": tab.id,
                },
                [tab.label],
            );

            btn.addEventListener("click", () => {
                this.#setActive(tab.id);
                config.onChange?.(tab.id);
            });

            this.#element.appendChild(btn);
        }
    }

    get element(): HTMLElement {
        return this.#element;
    }

    #setActive(tabId: string): void {
        this.#activeTab = tabId;
        this.#element.querySelectorAll(".fluent-tabbar__tab").forEach((el) => {
            const isActive = (el as HTMLElement).dataset.tab === tabId;
            el.classList.toggle("fluent-tabbar__tab--active", isActive);
            el.setAttribute("aria-selected", isActive ? "true" : "false");
        });
    }
}
