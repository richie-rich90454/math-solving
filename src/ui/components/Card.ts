import { FluentUIRenderer } from "../FluentUIRenderer.js";

interface CardConfig {
    header?: string;
    body: string | HTMLElement;
    footer?: HTMLElement;
}

export class Card {
    #renderer = new FluentUIRenderer();
    #element: HTMLElement;

    constructor(config: CardConfig) {
        this.#element = this.#renderer.el("div", { class: "fluent-card" });

        if (config.header) {
            this.#element.appendChild(
                this.#renderer.el("div", { class: "fluent-card__header" }, [config.header]),
            );
        }

        const body = this.#renderer.el("div", { class: "fluent-card__body" });
        body.append(typeof config.body === "string" ? config.body : config.body);
        this.#element.appendChild(body);

        if (config.footer) {
            this.#element.appendChild(
                this.#renderer.el("div", { class: "fluent-card__footer" }, [config.footer]),
            );
        }
    }

    get element(): HTMLElement {
        return this.#element;
    }
}
