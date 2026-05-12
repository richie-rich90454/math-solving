import type { SolverResult, SolverCategory } from "../types/index.js";
import { AlgebraSolver } from "./solvers/AlgebraSolver.js";
import { CalculusSolver } from "./solvers/CalculusSolver.js";
import { ArithmeticSolver } from "./solvers/ArithmeticSolver.js";

export class SolverEngine {
    #algebra = new AlgebraSolver();
    #calculus = new CalculusSolver();
    #arithmetic = new ArithmeticSolver();

    solve(expression: string, category?: SolverCategory): SolverResult {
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
                return this.#arithmetic.solve(expression);
        }
    }

    #detect(expr: string): SolverCategory {
        const e = expr.toLowerCase();
        if (/d\/dx|derivative|differentiate|∫|integral|integrate|limit|lim/i.test(e))
            return "calculus";
        if (/sin|cos|tan|csc|sec|cot|theta|pi\b/i.test(e)) return "trigonometry";
        if (/^[\d\s+\-*/().^eπ]+$/.test(e) && !/[a-z]=/.test(e)) return "arithmetic";
        return "algebra";
    }
}
