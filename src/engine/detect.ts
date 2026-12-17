import type { SolverCategory } from "../types/index.js";

/**
 * Category heuristic with no engine imports, so the worker can route light
 * solvers without pulling in the CAS bundle.
 */
export function detectCategory(expr: string): SolverCategory {
    const e = expr.toLowerCase();
    if (/d\/dx|derivative|differentiate|∫|integral|integrate|limit|lim/i.test(e)) return "calculus";
    if (/^(mean|median|mode|min|max|sum|std|variance|range)\s*[(\s]/i.test(e)) return "statistics";
    if (/sin|cos|tan|csc|sec|cot|theta|pi\b/i.test(e)) return "trigonometry";
    if (/^[\d\s+\-*/().^eπ]+$/.test(e) && !/[a-z]=/.test(e)) return "arithmetic";
    return "algebra";
}
