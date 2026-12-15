import type { PracticeProblem } from "../types/index.js";
import { SolverEngine } from "../engine/SolverEngine.js";
import { localizedProblem, type ProblemTranslator } from "./PracticeGenerator.js";

const engine = new SolverEngine();

export interface ExplanationStep {
    description: string;
    latex: string;
}

export interface Explanation {
    source: "solver" | "hints";
    steps: ExplanationStep[];
}

function normalize(expression: string): string {
    return expression
        .replace(/[?？]\s*$/, "")
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/[−–]/g, "-")
        .replace(/√\s*(\d+(?:\.\d+)?)/g, "sqrt($1)")
        .trim();
}

function extractExpression(problem: PracticeProblem): string | null {
    if (problem.category === "trigonometry") return null;
    const question = problem.question;
    const afterColon = question.indexOf(":");
    if (afterColon >= 0) return normalize(question.slice(afterColon + 1));

    const whatIs = question.match(/What is (.+)\?$/);
    if (whatIs?.[1]) return normalize(whatIs[1]);

    const derivative = question.match(/derivative of (.+)$/i);
    if (derivative?.[1]) return `d/dx ${normalize(derivative[1])}`;

    if (/definite integral/i.test(question)) return null;
    const integral = question.match(/integral of (.+)$/i);
    if (integral?.[1]) return `integral ${normalize(integral[1])}`;

    return null;
}

export function explainProblem(problem: PracticeProblem, t?: ProblemTranslator): Explanation {
    const hintTexts = t ? localizedProblem(problem, t).hints : problem.hints;
    const hints: ExplanationStep[] = hintTexts.map((hint) => ({
        description: hint,
        latex: "",
    }));
    hints.push({
        description: t
            ? t("practice.explain.correctAnswer", { answer: problem.answer })
            : `The correct answer is ${problem.answer}.`,
        latex: "",
    });

    const expression = extractExpression(problem);
    if (expression) {
        const result = engine.solve(expression, problem.category);
        if (!result.error && result.steps.length > 0) {
            return {
                source: "solver",
                steps: result.steps.map((step) => ({
                    description: step.description,
                    latex: step.latex || step.expression,
                })),
            };
        }
    }
    return { source: "hints", steps: hints };
}
