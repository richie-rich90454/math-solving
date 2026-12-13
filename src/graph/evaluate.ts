import { EvalBuiltIn } from "function-plot";

export type Evaluator = (value: number) => number;
export type RegionEvaluator = (x: number, y: number) => number;

interface EvalMeta {
    fn: string;
    scope: Record<string, number>;
}

/**
 * Numeric evaluator that reuses function-plot's own expression parser, so the
 * analysis (roots, extrema, tables) agrees with what is drawn. The meta object
 * is stable per evaluator, which lets the parser cache its compiled form.
 */
export function createEvaluator(
    expression: string,
    variable: "x" | "theta" | "t",
    scope: Record<string, number> = {},
): Evaluator {
    const meta: EvalMeta = { fn: expression, scope };
    return (value: number): number => {
        try {
            const result: unknown = EvalBuiltIn(meta, "fn", { [variable]: value });
            return typeof result === "number" && Number.isFinite(result) ? result : NaN;
        } catch {
            return NaN;
        }
    };
}

/**
 * Two-variable evaluator for shading regions such as `x^2 < 4` or `2y < x`.
 * Uses the same function-plot parser as the single-variable evaluator.
 */
export function createRegionEvaluator(
    expression: string,
    scope: Record<string, number> = {},
): RegionEvaluator {
    const meta: EvalMeta = { fn: expression, scope };
    return (x: number, y: number): number => {
        try {
            const result: unknown = EvalBuiltIn(meta, "fn", { x, y });
            return typeof result === "number" && Number.isFinite(result) ? result : NaN;
        } catch {
            return NaN;
        }
    };
}
