import Algebrite from "algebrite";
import type { SolverResult, SolutionStep } from "../../types/index.js";

export class AlgebraSolver {
    solve(expression: string): SolverResult {
        const expr = expression.replace(/\s+/g, "");
        const steps: SolutionStep[] = [];
        const inputLatex = this.#toLatex(expression);

        if (expr.includes("=")) {
            return this.#solveEquation(expr, steps, inputLatex);
        }
        return this.#simplifyExpression(expr, steps, inputLatex);
    }

    #solveEquation(eq: string, steps: SolutionStep[], inputLatex: string): SolverResult {
        const [left, right] = eq.split("=");
        const lhs = left?.trim() ?? "0";
        const rhs = right?.trim() ?? "0";

        steps.push({
            index: 0,
            description: "Move all terms to left side",
            expression: `(${lhs}) - (${rhs}) = 0`,
            latex: `${this.#toLatex(lhs)} - (${this.#toLatex(rhs)}) = 0`,
        });

        const simpExpr = `${lhs} - (${rhs})`;
        const simplified = this.#safeAlg(`simplify(${simpExpr})`);
        if (!simplified.err) {
            steps.push({
                index: 1,
                description: "Simplify",
                expression: simplified.value,
                latex: this.#toLatex(simplified.value),
            });
        }

        const polyExpr = simplified.err ? simpExpr : simplified.value;
        const solution = this.#solvePolynomial(polyExpr, steps);
        if (solution) {
            return {
                expression: eq,
                latex: inputLatex,
                resultLatex: this.#toLatex(solution),
                steps,
                raw: solution,
            };
        }

        const solved = this.#safeAlg(`simplify(${simpExpr})`);
        const result: SolverResult = {
            expression: eq,
            latex: inputLatex,
            resultLatex: this.#toLatex(solved.value || "?"),
            steps,
            raw: solved.value,
        };
        if (solved.err) result.error = solved.err;
        return result;
    }

    #solvePolynomial(expr: string, steps: SolutionStep[]): string | null {
        const cleaned = expr.replace(/\s+/g, "").replace(/\*\*/g, "^");

        const linear = this.#parseLinear(cleaned);
        if (linear !== null) {
            const { a, b } = linear;
            const x = -b / a;
            const r = `x = ${x}`;
            steps.push({
                index: steps.length,
                description: `Solve ${a}x + ${b} = 0`,
                expression: r,
                latex: this.#toLatex(r),
            });
            return String(x);
        }

        const simpleQuad = cleaned.match(/^([+-]?\d*\.?\d*)\*?x\^2\s*([+-])\s*(\d+\.?\d*)$/i);
        if (simpleQuad) {
            const aStr = simpleQuad[1] ?? "";
            const sign = simpleQuad[2] ?? "+";
            const cStr = simpleQuad[3] ?? "0";
            const a =
                parseFloat(
                    aStr === "-" || aStr === "" || aStr === "+"
                        ? aStr === "-"
                            ? "-1"
                            : "1"
                        : aStr,
                ) || 1;
            const c = parseFloat(sign + cStr) || 0;
            if (a !== 0 && -c / a >= 0) {
                const sqrtVal = Math.sqrt(-c / a);
                const r = sqrtVal === 0 ? "x = 0" : `x = ${sqrtVal}, x = ${-sqrtVal}`;
                steps.push({
                    index: steps.length,
                    description: "Take square root",
                    expression: r,
                    latex: this.#toLatex(r),
                });
                return r;
            }
        }

        const quad = this.#parseQuadratic(cleaned);
        if (quad) {
            const { a, b, c } = quad;
            const disc = b * b - 4 * a * c;
            if (disc >= 0) {
                const sqrtD = Math.sqrt(disc);
                const x1 = (-b + sqrtD) / (2 * a);
                const x2 = (-b - sqrtD) / (2 * a);
                const r = x1 === x2 ? `x = ${x1}` : `x = ${x1}, x = ${x2}`;
                steps.push({
                    index: steps.length,
                    description: "Apply quadratic formula",
                    expression: r,
                    latex: this.#toLatex(r),
                });
                return r;
            }
            steps.push({
                index: steps.length,
                description: "No real roots",
                expression: `Δ = ${disc} < 0`,
                latex: `\\Delta = ${disc} < 0`,
            });
            return "No real solutions";
        }

        const rootsRaw = this.#safeAlg(`roots(${cleaned})`);
        if (
            !rootsRaw.err &&
            rootsRaw.value !== "nil" &&
            rootsRaw.value !== "[]" &&
            !rootsRaw.value.startsWith("Stop")
        ) {
            steps.push({
                index: steps.length,
                description: "Find roots",
                expression: rootsRaw.value,
                latex: this.#toLatex(rootsRaw.value),
            });
            return rootsRaw.value;
        }

        return null;
    }

    #parseLinear(expr: string): { a: number; b: number } | null {
        const fm = expr.match(/^([+-]?\d+)\/(\d+)\s*\*?\s*x\s*([+-])\s*(\d+\.?\d*)$/);
        if (fm) {
            const n = parseFloat(fm[1]!),
                d = parseFloat(fm[2]!);
            return { a: n / d, b: parseFloat((fm[3] ?? "+") + (fm[4] ?? "0")) || 0 };
        }
        const m = expr.match(/^([+-]?\d*\.?\d*)\s*\*?\s*x\s*([+-])\s*(\d+\.?\d*)$/);
        if (m) {
            const aStr = m[1] ?? "";
            const a =
                parseFloat(
                    aStr === "-" || aStr === "" || aStr === "+"
                        ? aStr === "-"
                            ? "-1"
                            : "1"
                        : aStr,
                ) || 1;
            return { a, b: parseFloat((m[2] ?? "+") + (m[3] ?? "0")) || 0 };
        }
        return null;
    }

    #parseQuadratic(expr: string): { a: number; b: number; c: number } | null {
        const s = expr.replace(/\s+/g, "").replace(/\*\*/g, "^");
        let m = s.match(
            /^([+-]?\d*\.?\d*)\*?x\^2\s*([+-])\s*(\d+\.?\d*)\*?x\s*([+-])\s*(\d+\.?\d*)$/i,
        );
        if (m) {
            return {
                a: this.#pF(m[1]) ?? 1,
                b: this.#pF((m[2] ?? "") + (m[3] ?? "")) ?? 0,
                c: this.#pF((m[4] ?? "") + (m[5] ?? "")) ?? 0,
            };
        }
        m = s.match(/^x\^2\s*([+-])\s*(\d+\.?\d*)\s*\*?\s*x\s*([+-])\s*(\d+\.?\d*)$/i);
        if (m) {
            return {
                a: 1,
                b: this.#pF((m[1] ?? "") + (m[2] ?? "")) ?? 0,
                c: this.#pF((m[3] ?? "") + (m[4] ?? "")) ?? 0,
            };
        }
        m = s.match(/^x\^2\s*([+-])\s*x\s*([+-])\s*(\d+\.?\d*)$/i);
        if (m) {
            return {
                a: 1,
                b: (m[1] ?? "") === "-" ? -1 : 1,
                c: this.#pF((m[2] ?? "") + (m[3] ?? "")) ?? 0,
            };
        }
        m = s.match(/^([+-]?\d*\.?\d*)\*?x\^2\s*([+-])\s*(\d+\.?\d*)\*?x$/i);
        if (m) {
            return { a: this.#pF(m[1]) ?? 1, b: this.#pF((m[2] ?? "") + (m[3] ?? "")) ?? 0, c: 0 };
        }
        m = s.match(/^x\^2\s*([+-])\s*(\d+\.?\d*)\s*(\*?x)?$/i);
        if (m) {
            return { a: 1, b: this.#pF((m[1] ?? "") + (m[2] ?? "")) ?? 0, c: 0 };
        }
        return null;
    }

    #pF(s: string | undefined): number | undefined {
        if (!s || s === "+" || s === "-") return undefined;
        const n = parseFloat(s);
        return isNaN(n) ? undefined : n;
    }

    #simplifyExpression(expr: string, steps: SolutionStep[], inputLatex: string): SolverResult {
        const sim = this.#safeAlg(`simplify(${expr})`);
        let result = expr;
        let resultLatex = this.#toLatex(expr);

        if (!sim.err && sim.value !== "nil") {
            steps.push({
                index: 0,
                description: "Simplify",
                expression: sim.value,
                latex: this.#toLatex(sim.value),
            });
            result = sim.value;
            resultLatex = this.#toLatex(sim.value);
        } else {
            const fac = this.#safeAlg(`factor(${expr})`);
            if (!fac.err && fac.value !== "nil") {
                steps.push({
                    index: 0,
                    description: "Factor",
                    expression: fac.value,
                    latex: this.#toLatex(fac.value),
                });
                result = fac.value;
                resultLatex = this.#toLatex(fac.value);
            }
        }

        return { expression: expr, latex: inputLatex, resultLatex, steps, raw: result };
    }

    #safeAlg(cmd: string): { value: string; err?: string } {
        try {
            const raw = String(Algebrite.run(cmd));
            if (raw.startsWith("Stop:") || raw === "nil" || raw === "[]" || /^Stop\b/.test(raw)) {
                return { value: raw, err: "Could not compute" };
            }
            return { value: raw };
        } catch (e) {
            return { value: "", err: String(e) };
        }
    }

    #toLatex(expr: string): string {
        return String(expr)
            .replace(/\^(\S+)/g, "^{$1}")
            .replace(/\*/g, " \\cdot ")
            .replace(/pi/gi, "\\pi");
    }
}
