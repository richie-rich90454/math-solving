import { ArithmeticSolver } from "./solvers/ArithmeticSolver.js";
import { StatisticsSolver } from "./solvers/StatisticsSolver.js";
import { detectCategory } from "./detect.js";
import type { SolverCategory, SolverResult } from "../types/index.js";

interface SolveRequest {
    id: number;
    expression: string;
    category?: SolverCategory;
}

// Arithmetic and statistics never touch the CAS, so they are kept out of the
// dynamic import below: the Algebrite/nerdamer bundle is only parsed when a
// request actually needs algebra or calculus.
const arithmetic = new ArithmeticSolver();
const statistics = new StatisticsSolver();

const MAX_INPUT_LENGTH = 2000;

async function solve(expression: string, category?: SolverCategory): Promise<SolverResult> {
    const cat = category ?? detectCategory(expression);
    const usable = expression.trim().length > 0 && expression.length <= MAX_INPUT_LENGTH;
    if (usable && cat === "arithmetic") return arithmetic.solve(expression);
    if (usable && cat === "statistics") return statistics.solve(expression);
    const { SolverEngine } = await import("./SolverEngine.js");
    return new SolverEngine().solve(expression, cat);
}

self.onmessage = (event: MessageEvent<SolveRequest>) => {
    const { id, expression, category } = event.data;
    solve(expression, category).then(
        (result) => self.postMessage({ id, result }),
        (error) =>
            self.postMessage({ id, error: error instanceof Error ? error.message : String(error) }),
    );
};
