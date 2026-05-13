import katex from "katex";
import "katex/dist/katex.min.css";
import type { SolutionStep } from "../types/index.js";

const ce = (
    tag: string,
    attrs: Record<string, string> = {},
    children: (Node | string)[] = [],
): HTMLElement => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    for (const c of children) e.append(typeof c === "string" ? document.createTextNode(c) : c);
    return e;
};

export class StepRenderer {
    render(steps: SolutionStep[], resultLatex: string): HTMLElement {
        const container = ce("div", {});

        const resultSection = ce("div", { class: "step-renderer__result" });
        const resultMath = ce("div", { class: "step-renderer__math" });
        try {
            katex.render(resultLatex, resultMath, { displayMode: true, throwOnError: false });
        } catch {
            resultMath.textContent = resultLatex;
        }
        resultSection.appendChild(resultMath);
        container.appendChild(resultSection);

        if (steps.length === 0) return container;

        const stepsList = ce("ol", { class: "step-renderer__list" });
        for (const step of steps) {
            const li = ce("fluent-card", { class: "step-renderer__step" });

            const desc = ce("span", { class: "step-renderer__desc" }, [
                `${step.index + 1}. ${step.description}`,
            ]);
            li.appendChild(desc);

            if (step.latex) {
                const mathEl = ce("div", { class: "step-renderer__math" });
                try {
                    katex.render(step.latex, mathEl, { displayMode: true, throwOnError: false });
                } catch {
                    mathEl.textContent = step.expression;
                }
                li.appendChild(mathEl);
            } else if (step.expression) {
                li.appendChild(ce("code", { class: "step-renderer__expr" }, [step.expression]));
            }

            stepsList.appendChild(li);
        }
        container.appendChild(stepsList);

        return container;
    }
}
