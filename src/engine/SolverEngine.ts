import type { SolverResult, SolverCategory } from "../types/index.js";
import { AlgebraSolver } from "./solvers/AlgebraSolver.js";
import { CalculusSolver } from "./solvers/CalculusSolver.js";
import { ArithmeticSolver } from "./solvers/ArithmeticSolver.js";
import { StatisticsSolver } from "./solvers/StatisticsSolver.js";

export class SolverEngine {
    #algebra = new AlgebraSolver();
    #calculus = new CalculusSolver();
    #arithmetic = new ArithmeticSolver();
    #statistics = new StatisticsSolver();

    solve(expression: string, category?: SolverCategory): SolverResult {
        if (!expression.trim()) {
            return {
                expression,
                latex: "",
                resultLatex: "",
                steps: [],
                raw: "",
                error: "Enter an expression to solve.",
            };
        }
        if (expression.length > 2000) {
            return {
                expression,
                latex: "",
                resultLatex: "",
                steps: [],
                raw: "",
                error: "Input is too long. Keep it under 2000 characters.",
            };
        }
        try {
            const cat = category ?? this.#detect(expression);
            switch (cat) {
                case "algebra":
                    return this.#algebra.solve(expression);
                case "calculus":
                    return this.#calculus.solve(expression);
                case "arithmetic":
                    return this.#arithmetic.solve(expression);
                case "trigonometry":
                    return this.#algebra.solve(expression);
                case "statistics":
                    return this.#statistics.solve(expression);
                default:
                    return this.#algebra.solve(expression);
            }
        } catch {
            return {
                expression,
                latex: "",
                resultLatex: "",
                steps: [],
                raw: "",
                error: "The solver could not process that input. Try simplifying it.",
            };
        }
    }

    #detect(expr: string): SolverCategory {
        const e = expr.toLowerCase();
        if (/d\/dx|derivative|differentiate|∫|integral|integrate|limit|lim/i.test(e))
            return "calculus";
        if (/^(mean|median|mode|min|max|sum|std|variance|range)\s*[(\s]/i.test(e))
            return "statistics";
        if (/sin|cos|tan|csc|sec|cot|theta|pi\b/i.test(e)) return "trigonometry";
        if (/^[\d\s+\-*/().^eπ]+$/.test(e) && !/[a-z]=/.test(e)) return "arithmetic";
        return "algebra";
    }
}
