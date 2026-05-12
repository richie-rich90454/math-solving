import { FluentUIRenderer } from "../FluentUIRenderer.js";

interface DialogConfig {
    title: string;
    content: string | HTMLElement;
    actions?: { label: string; primary?: boolean; onClick: () => void }[];
}

export class Dialog {
    #renderer = new FluentUIRenderer();
    #element: HTMLElement;
    #overlay: HTMLElement;

    constructor(config: DialogConfig) {
        this.#overlay = this.#renderer.el("div", { class: "fluent-dialog-overlay" });
        this.#overlay.addEventListener("click", (e) => {
            if (e.target === this.#overlay) this.close();
        });

        this.#element = this.#renderer.el("div", {
            class: "fluent-dialog",
            role: "dialog",
            "aria-modal": "true",
        });

        const header = this.#renderer.el("div", { class: "fluent-dialog__header" }, [
            this.#renderer.el("h2", { class: "fluent-dialog__title" }, [config.title]),
        ]);
        this.#element.appendChild(header);

        const body = this.#renderer.el("div", { class: "fluent-dialog__body" });
        body.append(typeof config.content === "string" ? config.content : config.content);
        this.#element.appendChild(body);

        if (config.actions?.length) {
            const footer = this.#renderer.el("div", { class: "fluent-dialog__footer" });
            for (const action of config.actions) {
                const btn = this.#renderer.el(
                    "button",
                    {
                        class: `fluent-btn fluent-btn--${action.primary ? "primary" : "secondary"} fluent-btn--medium`,
                    },
                    [action.label],
                );
                btn.addEventListener("click", action.onClick);
                footer.appendChild(btn);
            }
            this.#element.appendChild(footer);
        }

        document.addEventListener("keydown", this.#onEscape);
    }

    show(): void {
        document.body.appendChild(this.#overlay);
        document.body.appendChild(this.#element);
    }

    close(): void {
        this.#element.remove();
        this.#overlay.remove();
        document.removeEventListener("keydown", this.#onEscape);
    }

    #onEscape = (e: KeyboardEvent): void => {
        if (e.key === "Escape") this.close();
    };
}
