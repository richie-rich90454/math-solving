import { FluentUIRenderer } from "../FluentUIRenderer.js";

interface DropdownOption {
    label: string;
    value: string;
}

interface DropdownConfig {
    label?: string;
    options: DropdownOption[];
    value?: string;
    onChange?: (value: string) => void;
}

export class Dropdown {
    #renderer = new FluentUIRenderer();
    #element: HTMLElement;
    #select: HTMLSelectElement;
    #open = false;

    constructor(config: DropdownConfig) {
        this.#element = this.#renderer.el("div", { class: "fluent-dropdown" });

        if (config.label) {
            this.#element.appendChild(
                this.#renderer.el("label", { class: "fluent-dropdown__label" }, [config.label]),
            );
        }

        this.#select = this.#renderer.el("select", {
            class: "fluent-dropdown__select",
        }) as HTMLSelectElement;

        for (const opt of config.options) {
            const o = this.#renderer.el("option", { value: opt.value }, [opt.label]);
            if (opt.value === config.value) o.setAttribute("selected", "");
            this.#select.appendChild(o);
        }

        this.#select.addEventListener("change", () => config.onChange?.(this.#select.value));
        this.#element.appendChild(this.#select);
    }

    get element(): HTMLElement {
        return this.#element;
    }

    get value(): string {
        return this.#select.value;
    }
}
