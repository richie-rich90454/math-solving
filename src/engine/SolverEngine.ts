import type { SolverResult, SolverCategory } from "../types/index.js";
import { AlgebraSolver } from "./solvers/AlgebraSolver.js";
import { CalculusSolver } from "./solvers/CalculusSolver.js";
import { ArithmeticSolver } from "./solvers/ArithmeticSolver.js";
import { StatisticsSolver } from "./solvers/StatisticsSolver.js";
import { detectCategory } from "./detect.js";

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
            const cat = category ?? detectCategory(expression);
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
}
