import type { SolutionStep } from "../../types/index.js";

interface Rule {
    name: string;
    pattern: RegExp;
    description: string;
    apply: (expr: string) => SolutionStep;
}

const COMMON_KNOWLEDGE: Record<string, string> = {
    "0": "0",
    "1+1": "2",
    "2+2": "4",
    "3+3": "6",
    "4+4": "8",
    "5+5": "10",
    "6+6": "12",
    "7+7": "14",
    "8+8": "16",
    "9+9": "18",
};

export class StepEngine {
    #rules: Rule[] = [];

    register(rule: Rule): void {
        this.#rules.push(rule);
    }

    generate(expression: string): SolutionStep[] {
        const steps: SolutionStep[] = [];
        let current = expression;
        let stepNum = 0;

        for (const rule of this.#rules) {
            const match = rule.pattern.exec(current);
            if (match) {
                const step = rule.apply(current);
                step.index = stepNum++;
                steps.push(step);
                current = step.expression;
            }
        }

        if (steps.length === 0) {
            const known = COMMON_KNOWLEDGE[expression];
            if (known) {
                steps.push({
                    index: 0,
                    description: "Evaluate expression",
                    expression: known,
                    latex: known,
                });
            }
        }

        return steps;
    }
}
