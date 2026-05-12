import { FluentUIRenderer } from "../FluentUIRenderer.js";

interface TextFieldConfig {
    label?: string;
    placeholder?: string;
    value?: string;
    type?: "text" | "number" | "search";
    prefix?: string;
    suffix?: string;
    onChange?: (value: string) => void;
}

export class TextField {
    #renderer = new FluentUIRenderer();
    #element: HTMLElement;
    #input: HTMLInputElement;

    constructor(config: TextFieldConfig) {
        this.#element = this.#renderer.el("div", { class: "fluent-textfield" });

        if (config.label) {
            this.#element.appendChild(
                this.#renderer.el("label", { class: "fluent-textfield__label" }, [config.label]),
            );
        }

        const wrapper = this.#renderer.el("div", { class: "fluent-textfield__wrapper" });

        if (config.prefix) {
            wrapper.appendChild(
                this.#renderer.el("span", { class: "fluent-textfield__prefix" }, [config.prefix]),
            );
        }

        this.#input = this.#renderer.el("input", {
            class: "fluent-textfield__input",
            type: config.type ?? "text",
            placeholder: config.placeholder ?? "",
            value: config.value ?? "",
        }) as HTMLInputElement;

        this.#input.addEventListener("input", () => config.onChange?.(this.#input.value));
        wrapper.appendChild(this.#input);

        if (config.suffix) {
            wrapper.appendChild(
                this.#renderer.el("span", { class: "fluent-textfield__suffix" }, [config.suffix]),
            );
        }

        this.#element.appendChild(wrapper);
    }

    get element(): HTMLElement {
        return this.#element;
    }

    get value(): string {
        return this.#input.value;
    }

    set value(v: string) {
        this.#input.value = v;
    }

    focus(): void {
        this.#input.focus();
    }
}
