import { FluentUIRenderer } from "../FluentUIRenderer.js";

interface ToggleConfig {
    label: string;
    checked?: boolean;
    onChange?: (checked: boolean) => void;
}

export class Toggle {
    #renderer = new FluentUIRenderer();
    #element: HTMLElement;
    #checkbox: HTMLInputElement;

    constructor(config: ToggleConfig) {
        this.#element = this.#renderer.el("label", { class: "fluent-toggle" });

        this.#checkbox = this.#renderer.el("input", {
            class: "fluent-toggle__input",
            type: "checkbox",
            checked: config.checked ? "" : "0",
        }) as HTMLInputElement;
        if (config.checked) this.#checkbox.setAttribute("checked", "");

        const track = this.#renderer.el("span", { class: "fluent-toggle__track" });
        const thumb = this.#renderer.el("span", { class: "fluent-toggle__thumb" });
        track.appendChild(thumb);

        const label = this.#renderer.el("span", { class: "fluent-toggle__label" }, [config.label]);

        this.#element.append(this.#checkbox, track, label);

        this.#checkbox.addEventListener("change", () => config.onChange?.(this.#checkbox.checked));
    }

    get element(): HTMLElement {
        return this.#element;
    }

    get checked(): boolean {
        return this.#checkbox.checked;
    }

    set checked(v: boolean) {
        this.#checkbox.checked = v;
    }
}
