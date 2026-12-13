import { EvalBuiltIn } from "function-plot";

export type Evaluator = (value: number) => number;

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
