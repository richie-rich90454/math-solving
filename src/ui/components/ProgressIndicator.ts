import { FluentUIRenderer } from "../FluentUIRenderer.js";

type ProgressShape = "bar" | "circle";

interface ProgressConfig {
    shape?: ProgressShape;
    value?: number;
    indeterminate?: boolean;
    label?: string;
}

export class ProgressIndicator {
    #renderer = new FluentUIRenderer();
    #element: HTMLElement;
    #bar: HTMLElement | SVGElement;
    #shape: ProgressShape;
    #indeterminate: boolean;

    constructor(config: ProgressConfig) {
        this.#shape = config.shape ?? "bar";
        this.#indeterminate = config.indeterminate ?? false;

        this.#element = this.#renderer.el("div", {
            class: "fluent-progress",
            role: "progressbar",
            "aria-valuemin": "0",
            "aria-valuemax": "100",
            "aria-valuenow": String(config.value ?? 0),
        });

        if (config.label) {
            this.#element.appendChild(
                this.#renderer.el("span", { class: "fluent-progress__label" }, [config.label]),
            );
        }

        if (this.#shape === "bar") {
            const track = this.#renderer.el("div", { class: "fluent-progress__track" });
            this.#bar = this.#renderer.el("div", { class: "fluent-progress__bar" });
            track.appendChild(this.#bar);
            this.#element.appendChild(track);
            this.setValue(config.value ?? 0);
        } else {
            const svg = this.#renderer.svgEl("svg", {
                class: "fluent-progress__circle",
                viewBox: "0 0 36 36",
            });
            this.#bar = this.#renderer.svgEl("circle", {
                class: "fluent-progress__circle-bar",
                cx: "18",
                cy: "18",
                r: "15.5",
                "stroke-dasharray": "100",
                "stroke-dashoffset": "100",
            });
            svg.appendChild(this.#bar);
            this.#element.appendChild(svg);
        }

        if (this.#indeterminate) {
            this.#element.classList.add("fluent-progress--indeterminate");
        }
    }

    get element(): HTMLElement {
        return this.#element;
    }

    setValue(value: number): void {
        const v = Math.max(0, Math.min(100, value));
        this.#element.setAttribute("aria-valuenow", String(v));

        if (this.#shape === "bar") {
            this.#bar.style.width = `${v}%`;
        } else {
            const circumference = 2 * Math.PI * 15.5;
            this.#bar.setAttribute("stroke-dasharray", String(circumference));
            this.#bar.setAttribute("stroke-dashoffset", String(circumference * (1 - v / 100)));
        }
    }
}
