import katex from "katex";
import "katex/dist/katex.min.css";
import { FluentUIRenderer } from "../ui/FluentUIRenderer.js";
import type { SolutionStep } from "../types/index.js";

export class StepRenderer {
    #renderer = new FluentUIRenderer();

    render(steps: SolutionStep[], resultLatex: string): HTMLElement {
        const container = this.#renderer.el("div", { class: "step-renderer" });

        const resultSection = this.#renderer.el("div", { class: "step-renderer__result" });
        const resultLabel = this.#renderer.el("span", { class: "step-renderer__result-label" }, [
            "Result:",
        ]);
        resultSection.appendChild(resultLabel);

        const resultMath = this.#renderer.el("div", { class: "step-renderer__math" });
        try {
            katex.render(resultLatex, resultMath, { displayMode: true, throwOnError: false });
        } catch {
            resultMath.textContent = resultLatex;
        }
        resultSection.appendChild(resultMath);
        container.appendChild(resultSection);

        if (steps.length === 0) return container;

        const stepsList = this.#renderer.el("ol", { class: "step-renderer__list" });
        for (const step of steps) {
            const li = this.#renderer.el("li", { class: "step-renderer__step" });

            const desc = this.#renderer.el("span", { class: "step-renderer__desc" }, [
                `${step.index + 1}. ${step.description}`,
            ]);
            li.appendChild(desc);

            if (step.latex) {
                const mathEl = this.#renderer.el("div", { class: "step-renderer__math" });
                try {
                    katex.render(step.latex, mathEl, { displayMode: true, throwOnError: false });
                } catch {
                    mathEl.textContent = step.expression;
                }
                li.appendChild(mathEl);
            } else if (step.expression) {
                li.appendChild(
                    this.#renderer.el("code", { class: "step-renderer__expr" }, [step.expression]),
                );
            }

            stepsList.appendChild(li);
        }
        container.appendChild(stepsList);

        return container;
    }
}
