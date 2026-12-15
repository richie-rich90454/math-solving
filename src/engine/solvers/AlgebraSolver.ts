import Algebrite from "algebrite";
import nerdamer from "nerdamer";
import { toLatex } from "../latex.js";
import {
    complexPolynomialRoots,
    findRoots,
    parseNumber,
    polynomialCoefficients,
    realPolynomialRoots,
    verifyPolynomialRoot,
} from "../numeric.js";
import type { SolverResult, SolutionStep, SolveMethod } from "../../types/index.js";

const MAX_SOLVE_DEGREE = 8;
const MAX_NUMERIC_DEGREE = 1000;
const MAX_INPUT_LENGTH = 2000;

const TEXT_RESULTS = new Set([
    "No real solutions",
    "No solution",
    "All real numbers",
    "Infinitely many solutions",
]);

export class AlgebraSolver {
    #variableCache = new Map<string, string | null>();
    // Algebrite calls dominate runtime and many inputs repeat the same command
    // (simplify of the same side, roots of the same polynomial), so memoize.
    #casCache = new Map<string, { value: string; err?: string }>();

    solve(expression: string): SolverResult {
        const expr = expression.replace(/\s+/g, "");
        const steps: SolutionStep[] = [];

        if (expression.length > MAX_INPUT_LENGTH) {
            return {
                expression,
                latex: "",
                resultLatex: "",
                steps,
                raw: "",
                error: `Input is too long. Keep it under ${MAX_INPUT_LENGTH} characters.`,
            };
        }

        const inputLatex = toLatex(expression);
        const degree = this.#maxDegree(expr);
        if (degree > MAX_NUMERIC_DEGREE) {
            return {
                expression,
                latex: inputLatex,
                resultLatex: `\\text{Degree ${degree} is too high for this solver}`,
                steps,
                raw: expr,
                error: `This input has degree ${degree}. The solver is limited to degree ${MAX_NUMERIC_DEGREE}.`,
            };
        }

        if (expr.includes("=")) {
            return this.#solveEquation(expr, steps, inputLatex);
        }
        return this.#simplifyExpression(expr, steps, inputLatex);
    }

    #solveEquation(eq: string, steps: SolutionStep[], inputLatex: string): SolverResult {
        const [left, right] = eq.split("=");
        const lhs = left?.trim() ?? "0";
        const rhs = right?.trim() ?? "0";

        // Identify identities and contradictions from coefficients before any
        // CAS call. The branch only fires when Algebrite's simplify would have
        // produced exactly "0" or an integer constant, so steps and output are
        // byte-identical to the general path below.
        const trivial = this.#trivialEquation(lhs, rhs, eq, steps, inputLatex);
        if (trivial) return trivial;

        if (lhs !== rhs) {
            const degree = this.#maxDegree(`${lhs}+${rhs}`);
            if (degree > MAX_SOLVE_DEGREE) {
                const numeric = this.#solveNumericPolynomial(
                    rhs === "0" ? lhs : `${lhs}-(${rhs})`,
                    steps,
                );
                if (numeric) {
                    return {
                        expression: eq,
                        latex: inputLatex,
                        resultLatex: toLatex(numeric),
                        steps,
                        raw: numeric,
                    };
                }
            }
        }

        steps.push({
            index: 0,
            description: "Move all terms to left side",
            expression: `(${lhs}) - (${rhs}) = 0`,
            latex: `${toLatex(lhs)} - (${toLatex(rhs)}) = 0`,
        });

        const simpExpr = `${lhs} - (${rhs})`;
        const simplified = this.#safeAlg(`simplify(${simpExpr})`);
        if (!simplified.err && simplified.value !== "nil") {
            steps.push({
                index: 1,
                description: "Simplify",
                expression: simplified.value,
                latex: toLatex(simplified.value),
            });
        }

        const polyExpr = simplified.err || simplified.value === "nil" ? simpExpr : simplified.value;

        if (polyExpr === "0") {
            steps.push({
                index: steps.length,
                description: "Both sides are identical",
                expression: "All real numbers",
                latex: "\\text{All real numbers}",
            });
            return {
                expression: eq,
                latex: inputLatex,
                resultLatex: "\\text{All real numbers}",
                steps,
                raw: "All real numbers",
            };
        }

        if (/^[+-]?\d+(\.\d+)?$/.test(polyExpr)) {
            steps.push({
                index: steps.length,
                description: "The equation reduces to a false statement",
                expression: `${polyExpr} = 0 has no solution`,
                latex: `${polyExpr} = 0 \\Rightarrow \\text{no solution}`,
            });
            return {
                expression: eq,
                latex: inputLatex,
                resultLatex: "\\text{No solution}",
                steps,
                raw: "No solution",
            };
        }

        const factored = this.#solveWithFactoring(polyExpr, steps);
        if (factored) return factored;

        const degree = this.#maxDegree(polyExpr);
        if (degree > MAX_SOLVE_DEGREE) {
            const numeric =
                degree <= MAX_NUMERIC_DEGREE ? this.#numericFromExpression(polyExpr, steps) : null;
            if (numeric) {
                return {
                    expression: eq,
                    latex: inputLatex,
                    resultLatex: toLatex(numeric),
                    steps,
                    raw: numeric,
                };
            }
            steps.push({
                index: steps.length,
                description: `Degree ${degree} is too high to solve exactly`,
                expression: polyExpr,
                latex: `\\text{Degree ${degree} is too high to solve exactly}`,
            });
            return {
                expression: eq,
                latex: inputLatex,
                resultLatex: `\\text{Degree ${degree} is too high for an exact solution}`,
                steps,
                raw: polyExpr,
                error: `This equation has degree ${degree}. Exact solving is limited to degree ${MAX_SOLVE_DEGREE}. Try factoring it first.`,
            };
        }

        const solution = this.#solvePolynomial(polyExpr, steps);
        if (solution) {
            const result: SolverResult = {
                expression: eq,
                latex: inputLatex,
                resultLatex: this.#solutionLatex(solution),
                steps,
                raw: solution,
            };
            this.#attachDetails(polyExpr, eq, solution, result);
            return result;
        }

        const numeric = this.#numericTranscendental(polyExpr, steps);
        if (numeric) {
            return {
                expression: eq,
                latex: inputLatex,
                resultLatex: toLatex(numeric),
                steps,
                raw: numeric,
            };
        }

        const solved = this.#safeAlg(`simplify(${simpExpr})`);
        const result: SolverResult = {
            expression: eq,
            latex: inputLatex,
            resultLatex: this.#solutionLatex(solved.value || "?"),
            steps,
            raw: solved.value,
        };
        if (solved.err) result.error = solved.err;
        return result;
    }

    #trivialEquation(
        lhs: string,
        rhs: string,
        eq: string,
        steps: SolutionStep[],
        inputLatex: string,
    ): SolverResult | null {
        const leftCoefficients = polynomialCoefficients(lhs);
        if (!leftCoefficients) return null;
        const rightCoefficients = polynomialCoefficients(rhs);
        if (!rightCoefficients) return null;

        const length = Math.max(leftCoefficients.length, rightCoefficients.length);
        const difference = new Array<number>(length).fill(0);
        for (let i = 0; i < length; i++) {
            difference[i] = (leftCoefficients[i] ?? 0) - (rightCoefficients[i] ?? 0);
        }
        while (difference.length > 1 && difference[difference.length - 1] === 0) difference.pop();

        const isIdentity = difference.every((value) => value === 0);
        const constant = difference.length === 1 ? difference[0]! : NaN;
        const isContradiction = !isIdentity && Number.isInteger(constant) && constant !== 0;
        if (!isIdentity && !isContradiction) return null;

        steps.push({
            index: 0,
            description: "Move all terms to left side",
            expression: `(${lhs}) - (${rhs}) = 0`,
            latex: `${toLatex(lhs)} - (${toLatex(rhs)}) = 0`,
        });

        const polyExpr = isIdentity ? "0" : String(constant);
        steps.push({
            index: 1,
            description: "Simplify",
            expression: polyExpr,
            latex: toLatex(polyExpr),
        });

        if (isIdentity) {
            steps.push({
                index: steps.length,
                description: "Both sides are identical",
                expression: "All real numbers",
                latex: "\\text{All real numbers}",
            });
            return {
                expression: eq,
                latex: inputLatex,
                resultLatex: "\\text{All real numbers}",
                steps,
                raw: "All real numbers",
            };
        }

        steps.push({
            index: steps.length,
            description: "The equation reduces to a false statement",
            expression: `${polyExpr} = 0 has no solution`,
            latex: `${polyExpr} = 0 \\Rightarrow \\text{no solution}`,
        });
        return {
            expression: eq,
            latex: inputLatex,
            resultLatex: "\\text{No solution}",
            steps,
            raw: "No solution",
        };
    }

    #solveWithFactoring(expr: string, parentSteps: SolutionStep[]): SolverResult | null {
        const c = expr.replace(/\s+/g, "").replace(/\*\*/g, "^");

        const preFactored = c.match(/^(\d*\.?\d*)\*?x(\^\d+)?\*?\((.+)\)$/);
        if (preFactored) {
            const coeff = parseFloat(preFactored[1] || "1") || 1;
            const exp = preFactored[2] ?? "";
            return this.#buildFactorResult(c, `${coeff}x${exp}`, preFactored[3]!, parentSteps);
        }

        const cubicNoConst = c.match(/^x\^3\s*([+-])\s*(\d+)\*?x\^2\s*([+-])\s*(\d+)\*?x$/);
        if (cubicNoConst) {
            const [, sA, aStr, sB, bStr] = cubicNoConst;
            const a = parseFloat((sA ?? "+") + aStr) || 0;
            const b = parseFloat((sB ?? "+") + bStr) || 0;
            return this.#buildFactorResult(
                c,
                "x",
                `x^2${signedTerm(a, "x")}${signedTerm(b, "")}`,
                parentSteps,
            );
        }

        const cubicCoefNoConst = c.match(
            /^(\d+)\*?x\^3\s*([+-])\s*(\d+)\*?x\^2\s*([+-])\s*(\d+)\*?x$/,
        );
        if (cubicCoefNoConst) {
            const [, coeffStr, sA, aStr, sB, bStr] = cubicCoefNoConst;
            const coeff = parseFloat(coeffStr!) || 1;
            const a = parseFloat((sA ?? "+") + aStr) || 0;
            const b = parseFloat((sB ?? "+") + bStr) || 0;
            return this.#buildFactorResult(
                c,
                `${coeff}x`,
                `x^2${signedTerm(a / coeff, "x")}${signedTerm(b / coeff, "")}`,
                parentSteps,
            );
        }

        const quarticNoConst = c.match(
            /^x\^4\s*([+-])\s*(\d+)\*?x\^3\s*([+-])\s*(\d+)\*?x\^2\s*([+-])\s*(\d+)\*?x$/,
        );
        if (quarticNoConst) {
            const [, sA, aStr, sB, bStr, sC, cStr] = quarticNoConst;
            const a = parseFloat((sA ?? "+") + aStr) || 0;
            const b = parseFloat((sB ?? "+") + bStr) || 0;
            const c2 = parseFloat((sC ?? "+") + cStr) || 0;
            return this.#buildFactorResult(
                c,
                "x",
                `x^3${signedTerm(a, "x^2")}${signedTerm(b, "x")}${signedTerm(c2, "")}`,
                parentSteps,
            );
        }

        return null;
    }

    #buildFactorResult(
        _orig: string,
        factor: string,
        inner: string,
        parentSteps: SolutionStep[],
    ): SolverResult {
        const altSteps: SolutionStep[] = [];
        const factoredLatex = `${factor} \\cdot (${toLatex(inner)}) = 0`;
        altSteps.push({
            index: 0,
            description: `Factor out ${factor}`,
            expression: `${factor}(${inner}) = 0`,
            latex: factoredLatex,
        });
        altSteps.push({
            index: 1,
            description: `From ${factor} = 0`,
            expression: "x = 0",
            latex: "x = 0",
        });

        const innerRoots: string[] = [];
        const innerDegree = this.#maxDegree(inner);
        if (innerDegree <= 2) {
            const solution = this.#solvePolynomial(inner, altSteps);
            if (solution && !TEXT_RESULTS.has(solution)) {
                for (const part of splitTopLevel(solution, ",")) {
                    const trimmed = part.trim();
                    if (trimmed && trimmed !== "x = 0") innerRoots.push(trimmed);
                }
            }
        } else if (innerDegree <= MAX_SOLVE_DEGREE) {
            // Exact CAS roots for cubics and quartics are slow, so report the
            // verified real roots numerically instead.
            const coefficients = this.#parsePolynomial(inner);
            if (coefficients && coefficients.length > 1) {
                for (const root of realPolynomialRoots(coefficients)) {
                    if (Math.abs(root) > 1e-9 && this.#residualIsSmall(coefficients, root))
                        innerRoots.push(`x = ${this.#fmtNum(root)}`);
                }
                if (innerRoots.length > 0) {
                    const text = innerRoots.join(", ");
                    altSteps.push({
                        index: altSteps.length,
                        description: `Real roots of ${inner}`,
                        expression: text,
                        latex: toLatex(text),
                    });
                }
            }
        }
        const rootStr = ["x = 0", ...new Set(innerRoots)].join(", ");
        const rootLatex = rootStr.replace(/,/g, ",\\\\");

        return {
            expression: _orig,
            latex: toLatex(_orig),
            resultLatex: factoredLatex,
            steps: parentSteps,
            raw: `${factor}(${inner})`,
            alternate: {
                label: "Solutions",
                resultLatex: rootLatex,
                raw: rootStr,
                steps: altSteps,
            },
        };
    }

    #fmtNum(n: number): string {
        if (Math.abs(n) >= 1e10) return n.toExponential(4);
        if (Math.abs(n) < 1e-12) return "0";
        if (Math.abs(n - 1) < 1e-12) return "1";
        if (Math.abs(n + 1) < 1e-12) return "-1";
        return parseFloat(n.toFixed(10)).toString();
    }

    /**
     * Adds the optional metadata a result can carry without changing its primary
     * answer: alternate solution methods for quadratics, an independent residual
     * check, and warnings about extraneous roots or domain restrictions.
     */
    #attachDetails(
        polyExpr: string,
        equation: string,
        solution: string,
        result: SolverResult,
    ): void {
        const warnings: string[] = [];
        if (!TEXT_RESULTS.has(solution)) {
            if (/(sqrt|abs|log|ln)\s*\(/i.test(equation)) {
                warnings.push(
                    "Some roots may be extraneous. Substitute each one back into the original equation to check.",
                );
            }
            if (/\/\s*\(?\s*[a-z]/i.test(equation)) {
                warnings.push("The solution must avoid values that make a denominator zero.");
            }
        }
        if (warnings.length > 0) result.warnings = warnings;

        const coefficients = polynomialCoefficients(polyExpr);
        if (!coefficients || coefficients.length !== 3) return;
        const a = coefficients[2]!;
        const b = coefficients[1]!;
        const c = coefficients[0]!;
        if (a === 0) return;

        const disc = b * b - 4 * a * c;
        const fmt = (value: number) => this.#fmtNum(value);
        const evaluate = (x: number) => (a * x + b) * x + c;

        if (disc < 0) {
            result.verification = {
                ok: true,
                detail: `The discriminant ${disc} is negative, so the two roots are complex conjugates.`,
            };
            return;
        }

        const sq = Math.sqrt(disc);
        const r1 = (-b + sq) / (2 * a);
        const r2 = (-b - sq) / (2 * a);
        const residual = Math.max(Math.abs(evaluate(r1)), Math.abs(evaluate(r2)));
        result.verification = {
            ok: residual < 1e-6,
            detail: `Substituting both roots back gives a residual of ${residual.toExponential(1)}.`,
        };

        const rootText = `x = ${fmt(r1)}, x = ${fmt(r2)}`;
        const methods: SolveMethod[] = [
            {
                id: "quadratic-formula",
                label: "Quadratic formula",
                raw: rootText,
                resultLatex: this.#solutionLatex(rootText),
                steps: [
                    {
                        index: 0,
                        description: "Read the coefficients",
                        expression: `a = ${a}, b = ${b}, c = ${c}`,
                        latex: `a = ${a},\\quad b = ${b},\\quad c = ${c}`,
                    },
                    {
                        index: 1,
                        description: "Compute the discriminant",
                        expression: `b^2 - 4ac = ${disc}`,
                        latex: `\\Delta = b^2 - 4ac = ${disc}`,
                    },
                    {
                        index: 2,
                        description: "Substitute into the formula",
                        expression: `x = (-(${b}) ± sqrt(${disc})) / (2·${a})`,
                        latex: `x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a} = \\frac{${-b} \\pm \\sqrt{${disc}}}{${2 * a}}`,
                    },
                ],
            },
        ];

        const center = -b / (2 * a);
        const square = disc / (4 * a * a);
        const half = Math.sqrt(square);
        methods.push({
            id: "completing-the-square",
            label: "Completing the square",
            raw: `x = ${fmt(center)} ± ${fmt(half)}`,
            resultLatex: this.#solutionLatex(
                `x = ${fmt(center + half)}, x = ${fmt(center - half)}`,
            ),
            steps: [
                {
                    index: 0,
                    description: "Divide by the leading coefficient",
                    expression: `x^2 + ${fmt(b / a)}x + ${fmt(c / a)} = 0`,
                    latex: `x^2 + ${fmt(b / a)}x + ${fmt(c / a)} = 0`,
                },
                {
                    index: 1,
                    description:
                        "Move the constant and add the square of half the linear coefficient",
                    expression: `(x + ${fmt(center)})^2 = ${fmt(square)}`,
                    latex: `\\left(x + ${fmt(center)}\\right)^2 = ${fmt(square)}`,
                },
                {
                    index: 2,
                    description: "Take the square root of both sides",
                    expression: `x = ${fmt(center)} ± ${fmt(half)}`,
                    latex: `x = ${fmt(center)} \\pm ${fmt(half)}`,
                },
            ],
        });

        // Exact integer roots also admit a clean factoring view.
        if (Number.isInteger(r1) && Number.isInteger(r2)) {
            const term = (root: number) => (root < 0 ? `(x + ${-root})` : `(x - ${root})`);
            methods.push({
                id: "factoring",
                label: "Factoring",
                raw: `${term(r1)}${term(r2)} = 0`,
                resultLatex: this.#solutionLatex(rootText),
                steps: [
                    {
                        index: 0,
                        description: "Rewrite as a product of linear factors",
                        expression: `${term(r1)}${term(r2)} = 0`,
                        latex: `${term(r1)}${term(r2)} = 0`,
                    },
                    {
                        index: 1,
                        description: "Set each factor to zero",
                        expression: rootText,
                        latex: `x = ${fmt(r1)},\\quad x = ${fmt(r2)}`,
                    },
                ],
            });
        }

        result.methods = methods;
    }

    /**
     * Integer roots of a polynomial with integer coefficients via the
     * rational-root theorem (an integer root divides the constant term) and
     * synthetic deflation. Returns null unless the polynomial splits completely
     * into integer roots, so the caller falls back to the CAS otherwise.
     */
    #integerRoots(coefficients: number[]): number[] | null {
        if (coefficients.length < 2) return null;
        if (!coefficients.every((value) => Number.isSafeInteger(value))) return null;

        let poly = coefficients.slice();
        while (poly.length > 1 && poly[poly.length - 1] === 0) poly.pop();
        if (poly.length < 2) return null;

        const roots: number[] = [];
        while (poly.length > 1 && poly[0] === 0) {
            roots.push(0);
            poly = poly.slice(1);
        }
        if (poly.length < 2) return roots;

        const constant = Math.abs(poly[0]!);
        // Divisor search is O(sqrt(constant)); cap it so huge constants fall back.
        if (!Number.isSafeInteger(constant) || constant > 1e9) return null;

        const divisors: number[] = [];
        for (let d = 1; d * d <= constant; d++) {
            if (constant % d === 0) {
                divisors.push(d);
                if (d !== constant / d) divisors.push(constant / d);
            }
        }

        for (const divisor of divisors) {
            for (const candidate of [divisor, -divisor]) {
                while (poly.length > 1 && evaluateIntegerPolynomial(poly, candidate) === 0) {
                    const quotient = syntheticDivideInteger(poly, candidate);
                    if (!quotient) break;
                    poly = quotient;
                    roots.push(candidate);
                }
            }
        }

        return poly.length > 1 ? null : roots;
    }

    #solvePolynomial(expr: string, steps: SolutionStep[]): string | null {
        const cleaned = expr.replace(/\s+/g, "").replace(/\*\*/g, "^");

        // Exponential: a^x - b = 0 or -b + a^x = 0 (b can be a fraction)
        let expEq = cleaned.match(/^(\d+\.?\d*)\^x\s*-\s*(\d+\.?\d*|\d+\/\d+)$/);
        let swapped = false;
        if (!expEq) {
            expEq = cleaned.match(/^-\s*(\d+\.?\d*|\d+\/\d+)\s*\+\s*(\d+\.?\d*)\^x$/);
            swapped = true;
        }
        if (expEq) {
            const b = parseNumber(expEq[swapped ? 1 : 2]!);
            const a = parseFloat(expEq[swapped ? 2 : 1]!);
            if (a > 0 && b > 0) {
                const x = Math.log(b) / Math.log(a);
                const r = `x = ${this.#fmtNum(x)}`;
                steps.push({
                    index: steps.length,
                    description: `Take log: x = ln(${b})/ln(${a})`,
                    expression: r,
                    latex: toLatex(r),
                });
                return String(x);
            }
        }

        // e^x - b = 0 or -b + e^x = 0 or exp(x) - b = 0 or -b + exp(x) = 0
        let eExp = cleaned.match(/^(?:e|exp)\(x\)\s*-\s*(\d+\.?\d*)$/i);
        if (!eExp) eExp = cleaned.match(/^-\s*(\d+\.?\d*)\s*\+\s*(?:e|exp)\(x\)$/i);
        if (eExp) {
            const b = parseFloat(eExp[2] ?? eExp[1]!);
            if (!isNaN(b) && b > 0) {
                const x = Math.log(b);
                const r = `x = ${this.#fmtNum(x)}`;
                steps.push({
                    index: steps.length,
                    description: `x = ln(${b})`,
                    expression: r,
                    latex: toLatex(r),
                });
                return String(x);
            }
        }

        // ln(x) = 0 or log(x) = 0 → x = 1 (algebrite simplifies to just log(x) or ln(x))
        if (cleaned === "ln(x)" || cleaned === "log(x)") {
            steps.push({
                index: steps.length,
                description: "log(x) = 0 → x = 1",
                expression: "x = 1",
                latex: "x = 1",
            });
            return "1";
        }

        // log(x) - n = 0 or -n + log(x) = 0 (algebrite converts ln to log)
        const logEq =
            cleaned.match(/^(?:ln|log)\(x\)\s*-\s*(\d+\.?\d*)$/i) ||
            cleaned.match(/^-\s*(\d+\.?\d*)\s*\+\s*(?:ln|log)\(x\)$/i);
        if (logEq) {
            const n = parseFloat(logEq[2] ?? logEq[1]!);
            if (!isNaN(n)) {
                const x = Math.exp(n);
                const r = n === 1 ? "x = e" : `x = ${this.#fmtNum(x)}`;
                steps.push({
                    index: steps.length,
                    description: `e^${n} = ${n === 1 ? "e" : this.#fmtNum(x)}`,
                    expression: r,
                    latex: toLatex(r),
                });
                return r;
            }
        }

        // log(x) - n = 0 (base 10) or -n + log(x) = 0
        const log10Eq =
            cleaned.match(/^log10\(x\)\s*-\s*(\d+\.?\d*)$/i) ||
            cleaned.match(/^-\s*(\d+\.?\d*)\s*\+\s*log10\(x\)$/i);
        if (log10Eq) {
            const n = parseFloat(log10Eq[2] ?? log10Eq[1]!);
            if (!isNaN(n)) {
                const x = Math.pow(10, n);
                const r = `x = ${this.#fmtNum(x)}`;
                steps.push({
                    index: steps.length,
                    description: `10^${n} = ${this.#fmtNum(x)}`,
                    expression: r,
                    latex: toLatex(r),
                });
                return r;
            }
        }

        // ln(x) - n = 0 or -n + ln(x) = 0
        const lnEq =
            cleaned.match(/^ln\(x\)\s*-\s*(\d+\.?\d*)$/i) ||
            cleaned.match(/^-\s*(\d+\.?\d*)\s*\+\s*ln\(x\)$/i);
        if (lnEq) {
            const n = parseFloat(lnEq[2] ?? lnEq[1]!);
            if (!isNaN(n)) {
                const x = Math.exp(n);
                const r = n === 1 ? "x = e" : `x = ${this.#fmtNum(x)}`;
                steps.push({
                    index: steps.length,
                    description: `e^${n} = ${n === 1 ? "e" : this.#fmtNum(x)}`,
                    expression: r,
                    latex: toLatex(r),
                });
                return r;
            }
        }

        const linear = this.#parseLinear(cleaned);
        if (linear !== null) {
            const { a, b } = linear;
            const x = -b / a;
            const r = `x = ${this.#fmtNum(x)}`;
            steps.push({
                index: steps.length,
                description: `Solve ${a}x + ${b} = 0`,
                expression: r,
                latex: toLatex(r),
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
                const r =
                    sqrtVal === 0
                        ? "x = 0"
                        : `x = ${this.#fmtNum(sqrtVal)}, x = ${this.#fmtNum(-sqrtVal)}`;
                steps.push({
                    index: steps.length,
                    description: "Take square root",
                    expression: r,
                    latex: toLatex(r),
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
                const r =
                    x1 === x2
                        ? `x = ${this.#fmtNum(x1)}`
                        : `x = ${this.#fmtNum(x1)}, x = ${this.#fmtNum(x2)}`;
                steps.push({
                    index: steps.length,
                    description: "Apply quadratic formula",
                    expression: r,
                    latex: toLatex(r),
                });
                return r;
            }
            steps.push({
                index: steps.length,
                description: "No real roots",
                expression: `d = ${disc} < 0`,
                latex: `\\Delta = ${disc} < 0`,
            });
            return "No real solutions";
        }

        // Exact integer roots via the rational-root theorem: when the
        // polynomial splits completely into integer linear factors this matches
        // the ordered output of the CAS `roots()` call below, so the CAS is
        // skipped. Anything else (fractional, irrational or complex roots) falls
        // through unchanged.
        const polyCoefficients = polynomialCoefficients(cleaned);
        if (polyCoefficients && polyCoefficients.length - 1 >= 3) {
            const integerRoots = this.#integerRoots(polyCoefficients);
            if (integerRoots && integerRoots.length > 0) {
                const sorted = integerRoots.slice().sort((a, b) => a - b);
                const formatted = this.#formatRoots(`[${sorted.join(",")}]`);
                steps.push({
                    index: steps.length,
                    description: "Find roots",
                    expression: formatted,
                    latex: this.#solutionLatex(formatted),
                });
                return formatted;
            }
        }

        const rootsRaw = this.#safeAlg(`roots(${cleaned})`);
        if (
            !rootsRaw.err &&
            rootsRaw.value !== "nil" &&
            rootsRaw.value !== "[]" &&
            !rootsRaw.value.startsWith("Stop")
        ) {
            const formatted = this.#formatRoots(rootsRaw.value);
            steps.push({
                index: steps.length,
                description: "Find roots",
                expression: formatted,
                latex: this.#solutionLatex(formatted),
            });
            return formatted;
        }

        const cas = this.#solveWithNerdamer(cleaned, steps);
        if (cas) return cas;

        return null;
    }

    #solveWithNerdamer(expr: string, steps: SolutionStep[]): string | null {
        const variable = this.#detectVariable(expr) ?? "x";
        try {
            const raw = String(nerdamer.solve(expr, variable));
            const inner = raw.replace(/^\{/, "").replace(/\}$/, "").trim();
            if (!inner) return null;
            const roots = splitTopLevel(inner, ",")
                .map((s) => s.trim())
                .filter(Boolean);
            if (roots.length === 0) return null;
            const result = roots.map((r) => `${variable} = ${r}`).join(", ");
            steps.push({
                index: steps.length,
                description: `Solve for ${variable}`,
                expression: result,
                latex: this.#solutionLatex(result),
            });
            return result;
        } catch {
            return null;
        }
    }

    #solveNumericPolynomial(expr: string, steps: SolutionStep[]): string | null {
        const coefficients = this.#parsePolynomial(expr);
        if (!coefficients || coefficients.length - 1 <= MAX_SOLVE_DEGREE) return null;
        return this.#numericRoots(coefficients, steps);
    }

    #numericFromExpression(expr: string, steps: SolutionStep[]): string | null {
        const coefficients = this.#parsePolynomial(expr);
        if (coefficients && coefficients.length > 1) {
            return this.#numericRoots(coefficients, steps);
        }
        return this.#numericTranscendental(expr, steps);
    }

    #parsePolynomial(expr: string): number[] | null {
        const direct = polynomialCoefficients(expr);
        if (direct) return direct;
        const expanded = this.#safeAlg(`expand(${expr})`);
        return expanded.err ? null : polynomialCoefficients(expanded.value);
    }

    #numericRoots(coefficients: number[], steps: SolutionStep[]): string | null {
        const degree = coefficients.length - 1;
        if (degree < 1) return null;
        const real = realPolynomialRoots(coefficients).filter((root) =>
            this.#residualIsSmall(coefficients, root),
        );
        let realMultiplicity = 0;
        for (const root of real) realMultiplicity += this.#multiplicity(coefficients, root);

        const parts = real.map((value) => `x = ${this.#fmtNum(value)}`);
        // Skip complex formatting when the real roots already account for the
        // whole degree: the remaining roots are repeated ones and the numeric
        // iteration only returns underflow artifacts around them.
        const complex = realMultiplicity < degree ? this.#formatComplexRoots(coefficients) : [];
        parts.push(...complex);

        let text: string;
        if (complex.length > 0) {
            text = parts.join(", ");
        } else {
            const complexPairs = Math.floor(Math.max(0, degree - realMultiplicity) / 2);
            const realText = parts.length ? parts.join(", ") : "no real roots";
            text = complexPairs
                ? `${realText} (${complexPairs * 2} complex roots in ${complexPairs} conjugate pair${complexPairs === 1 ? "" : "s"})`
                : realText;
        }
        steps.push({
            index: steps.length,
            description: "Find roots numerically",
            expression: text,
            latex: toLatex(text),
        });
        return text;
    }

    /**
     * Formats up to six complex roots as `x = a + bi` / `x = a - bi`. Only the
     * upper half-plane root of each rounded conjugate pair is kept, and the pair
     * is written out explicitly. Roots already verified by the numeric solver.
     */
    #formatComplexRoots(coefficients: number[]): string[] {
        const roots = complexPolynomialRoots(coefficients)
            .filter((root) => root.im > 1e-6)
            .sort((a, b) => a.re - b.re || b.im - a.im);
        const seen = new Set<string>();
        const out: string[] = [];
        for (const root of roots) {
            const re = parseFloat(root.re.toFixed(2)) || 0;
            const im = parseFloat(root.im.toFixed(2));
            if (im === 0) continue;
            const key = `${re}|${im}`;
            if (seen.has(key)) continue;
            seen.add(key);
            out.push(this.#fmtComplex(re, im), this.#fmtComplex(re, -im));
            if (out.length >= 6) break;
        }
        return out.slice(0, 6);
    }

    #fmtComplex(re: number, im: number): string {
        const sign = im < 0 ? "-" : "+";
        return `x = ${re} ${sign} ${Math.abs(im)}i`;
    }

    #residualIsSmall(coefficients: number[], root: number): boolean {
        return verifyPolynomialRoot(coefficients, root, 0, 1e-6);
    }

    #multiplicity(coefficients: number[], root: number): number {
        // Deflate with synthetic division by (x - root) instead of taking
        // derivatives: derivative coefficients grow like factorials and
        // overflow to Infinity for high multiplicities.
        let polynomial = coefficients.slice();
        let order = 0;
        while (polynomial.length > 1 && verifyPolynomialRoot(polynomial, root, 0, 1e-6)) {
            const degree = polynomial.length - 1;
            const quotient = new Array<number>(degree);
            quotient[degree - 1] = polynomial[degree] ?? 0;
            for (let i = degree - 1; i >= 1; i--) {
                quotient[i - 1] = (polynomial[i] ?? 0) + root * (quotient[i] ?? 0);
            }
            polynomial = quotient;
            order++;
        }
        return order;
    }

    #numericTranscendental(expr: string, steps: SolutionStep[]): string | null {
        const variable = this.#detectVariable(expr) ?? "x";
        try {
            const fn = nerdamer(expr).buildFunction([variable]);
            if (typeof fn !== "function") return null;
            const values = findRoots(fn as unknown as (x: number) => number, -100, 100, 2000);
            if (values.length === 0) return null;
            const text = values.map((value) => `${variable} = ${this.#fmtNum(value)}`).join(", ");
            steps.push({
                index: steps.length,
                description: "Search for roots numerically",
                expression: text,
                latex: toLatex(text),
            });
            return text;
        } catch {
            return null;
        }
    }

    #maxDegree(expr: string): number {
        let max = 0;
        for (const match of expr.matchAll(/[a-zA-Z]\^(\d+)/g)) {
            max = Math.max(max, parseInt(match[1]!, 10));
        }
        if (max === 0 && /[a-zA-Z]/.test(expr)) max = 1;
        return max;
    }

    #detectVariable(expr: string): string | null {
        if (this.#variableCache.has(expr)) return this.#variableCache.get(expr) ?? null;
        const cleaned = expr
            .replace(
                /\b(sin|cos|tan|csc|sec|cot|asin|acos|atan|sinh|cosh|tanh|ln|log10|log2|log|sqrt|abs|exp|floor|ceil|round)\b/gi,
                "",
            )
            .replace(/\b(e|pi|i)\b/gi, "");
        const m = cleaned.match(/[a-zA-Z]/);
        const variable = m ? m[0] : null;
        if (this.#variableCache.size < 512) this.#variableCache.set(expr, variable);
        return variable;
    }

    #formatRoots(value: string): string {
        const inner = value.trim().replace(/^\[/, "").replace(/\]$/, "");
        const unique = [
            ...new Set(
                splitTopLevel(inner, ",")
                    .map((part) => part.trim())
                    .filter(Boolean),
            ),
        ];
        if (unique.length === 0) return value;
        return unique.map((root) => `x = ${root}`).join(", ");
    }

    #rootLatex(root: string): string {
        try {
            return String(nerdamer(root).toTeX());
        } catch {
            return toLatex(root);
        }
    }

    #solutionLatex(raw: string): string {
        const trimmed = raw.trim();
        if (TEXT_RESULTS.has(trimmed)) return `\\text{${trimmed}}`;
        const parts = splitTopLevel(raw, ",").map((part) => part.trim());
        const assignments = parts.map((part) => part.match(/^([a-zA-Z])\s*=\s*(.+)$/));
        if (parts.length > 0 && assignments.every((match) => match !== null)) {
            return assignments
                .map((match) => `${match![1]} = ${this.#rootLatex(match![2]!)}`)
                .join(" \\quad ");
        }
        return toLatex(raw);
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
                a: this.#pLeading(m[1]),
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
            return {
                a: this.#pLeading(m[1]),
                b: this.#pF((m[2] ?? "") + (m[3] ?? "")) ?? 0,
                c: 0,
            };
        }
        m = s.match(/^x\^2\s*([+-])\s*(\d+\.?\d*)\s*(\*?x)?$/i);
        if (m) {
            const value = this.#pF((m[1] ?? "") + (m[2] ?? "")) ?? 0;
            return m[3] ? { a: 1, b: value, c: 0 } : { a: 1, b: 0, c: value };
        }
        return null;
    }

    #pF(s: string | undefined): number | undefined {
        if (!s || s === "+" || s === "-") return undefined;
        const n = parseFloat(s);
        return isNaN(n) ? undefined : n;
    }

    #pLeading(s: string | undefined): number {
        if (!s || s === "+") return 1;
        if (s === "-") return -1;
        const n = parseFloat(s);
        return isNaN(n) ? 1 : n;
    }

    #simplifyExpression(expr: string, steps: SolutionStep[], inputLatex: string): SolverResult {
        const numResult = this.#evalNumeric(expr);
        if (numResult !== null) {
            steps.push({
                index: 0,
                description: "Evaluate",
                expression: numResult,
                latex: toLatex(numResult),
            });
            return {
                expression: expr,
                latex: inputLatex,
                resultLatex: toLatex(numResult),
                steps,
                raw: numResult,
            };
        }

        const sim = this.#safeAlg(`simplify(${expr})`);
        let result = expr;
        let resultLatex = toLatex(expr);

        if (!sim.err && sim.value !== "nil") {
            steps.push({
                index: 0,
                description: "Simplify",
                expression: sim.value,
                latex: toLatex(sim.value),
            });
            result = sim.value;
            resultLatex = toLatex(sim.value);
        } else {
            const fac = this.#safeAlg(`factor(${expr})`);
            if (!fac.err && fac.value !== "nil") {
                steps.push({
                    index: 0,
                    description: "Factor",
                    expression: fac.value,
                    latex: toLatex(fac.value),
                });
                result = fac.value;
                resultLatex = toLatex(fac.value);
            }
        }

        return { expression: expr, latex: inputLatex, resultLatex, steps, raw: result };
    }

    #evalNumeric(expr: string): string | null {
        const e = expr.replace(/\s+/g, "");
        const trig = e.match(/^(sin|cos|tan)\(([^)]+)\)$/i);
        if (trig) {
            const fn = trig[1]!.toLowerCase();
            const arg = this.#evalNumeric(trig[2]!) ?? trig[2]!;
            const n = parseFloat(arg);
            if (!isNaN(n)) {
                let val: number;
                if (fn === "sin") val = Math.sin(n);
                else if (fn === "cos") val = Math.cos(n);
                else val = Math.tan(n);
                return this.#fmtNum(val);
            }
        }
        const sq = e.match(/^sqrt\(([^)]+)\)$/i);
        if (sq) {
            const arg = this.#evalNumeric(sq[1]!) ?? sq[1]!;
            const n = parseFloat(arg);
            if (!isNaN(n) && n >= 0) return String(Math.sqrt(n));
        }
        if (e === "pi") return String(Math.PI);
        if (e === "e") return String(Math.E);
        const piFrac = e.match(/^pi\/(\d+)$/);
        if (piFrac) return String(Math.PI / parseInt(piFrac[1]!));
        return null;
    }

    #safeAlg(cmd: string): { value: string; err?: string } {
        const cached = this.#casCache.get(cmd);
        if (cached) return cached;
        let result: { value: string; err?: string };
        try {
            const raw = String(Algebrite.run(cmd));
            if (raw.startsWith("Stop:") || raw === "nil" || raw === "[]" || /^Stop\b/.test(raw)) {
                result = { value: raw, err: "Could not compute" };
            } else {
                result = { value: raw };
            }
        } catch (e) {
            result = { value: "", err: String(e) };
        }
        if (this.#casCache.size < 512) this.#casCache.set(cmd, result);
        return result;
    }
}

function signedTerm(value: number, variable: string): string {
    if (value === 0) return "";
    return `${value < 0 ? "-" : "+"}${Math.abs(value)}${variable}`;
}

function evaluateIntegerPolynomial(polynomial: number[], x: number): number {
    let value = 0;
    for (let i = polynomial.length - 1; i >= 0; i--) {
        value = value * x + (polynomial[i] ?? 0);
        // Overflow is reported as NaN, so a candidate is never accepted on a
        // rounded value; the caller then falls back to the CAS.
        if (!Number.isSafeInteger(value)) return NaN;
    }
    return value;
}

/** Divides by (x - root); the caller has already checked that root is a factor. */
function syntheticDivideInteger(polynomial: number[], root: number): number[] | null {
    const degree = polynomial.length - 1;
    const quotient = new Array<number>(degree);
    quotient[degree - 1] = polynomial[degree]!;
    for (let i = degree - 1; i >= 1; i--) {
        const value = (polynomial[i] ?? 0) + root * (quotient[i] ?? 0);
        if (!Number.isSafeInteger(value)) return null;
        quotient[i - 1] = value;
    }
    return quotient;
}

function splitTopLevel(input: string, separator: string): string[] {
    const out: string[] = [];
    let depth = 0;
    let current = "";
    for (const ch of input) {
        if (ch === "(" || ch === "[" || ch === "{") depth++;
        if (ch === ")" || ch === "]" || ch === "}") depth--;
        if (ch === separator && depth === 0) {
            out.push(current);
            current = "";
        } else {
            current += ch;
        }
    }
    if (current) out.push(current);
    return out;
}
