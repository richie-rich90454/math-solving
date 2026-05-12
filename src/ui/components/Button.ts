import { FluentUIRenderer } from "../FluentUIRenderer.js";

type ButtonVariant = "primary" | "secondary" | "outline" | "subtle";
type ButtonSize = "small" | "medium" | "large";

interface ButtonConfig {
    label: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
    icon?: string;
    disabled?: boolean;
    onClick?: (e: MouseEvent) => void;
}

export class Button {
    #renderer = new FluentUIRenderer();
    #element: HTMLButtonElement;

    constructor(config: ButtonConfig) {
        this.#element = this.#renderer.el("button", {
            class: `fluent-btn fluent-btn--${config.variant ?? "secondary"} fluent-btn--${config.size ?? "medium"}`,
            disabled: config.disabled ? "" : "0",
        }) as HTMLButtonElement;

        if (config.icon) this.#element.appendChild(this.#renderer.icon(config.icon));
        this.#element.appendChild(document.createTextNode(config.label));

        if (config.onClick) this.#element.addEventListener("click", config.onClick);
        if (config.disabled) this.#element.setAttribute("disabled", "");
    }

    get element(): HTMLButtonElement {
        return this.#element;
    }

    set enabled(v: boolean) {
        v ? this.#element.removeAttribute("disabled") : this.#element.setAttribute("disabled", "");
        this.#element.classList.toggle("fluent-btn--disabled", !v);
    }
}
