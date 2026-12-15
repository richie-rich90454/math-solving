import Algebrite from "algebrite";
import { toLatex } from "../latex.js";
import type { SolverResult, SolutionStep } from "../../types/index.js";

export class CalculusSolver {
    // The CAS is the expensive tail of every unsupported derivative/integral,
    // and the same subexpression is often differentiated more than once
    // (e.g. inside a sum), so memoize its answers.
    #casCache = new Map<string, { expr: string; latex: string } | null>();

    solve(expression: string): SolverResult {
        const steps: SolutionStep[] = [];
        const e = expression.toLowerCase().replace(/\s+/g, "");
        let result = "";
        let resultLatex: string;

        if (e.startsWith("d/dx") || e.includes("derivative") || e.includes("differentiate")) {
            const fn = expression
                .replace(/d\/dx|derivative(\s*of)?|differentiate(\s*of)?/gi, "")
                .replace(/\s+/g, "");
            const r = this.#derivativeWithFallback(fn);
            result = r.expr;
            resultLatex = `\\frac{d}{dx}(${toLatex(fn)}) = ${r.latex}`;
            steps.push({
                index: 0,
                description: `Differentiate ${fn}`,
                expression: result,
                latex: resultLatex,
            });
        } else if (e.includes("integral") || e.includes("\u222b") || e.includes("integrate")) {
            const fn = expression
                .replace(/integral(\s*of)?|integrate|\u222b/gi, "")
                .replace(/\s+/g, "");
            const r = this.#integrateWithFallback(fn);
            result = `${r.expr} + C`;
            resultLatex = `${r.latex} + C`;
            steps.push({
                index: 0,
                description: `Integrate ${fn}`,
                expression: result,
                latex: resultLatex,
            });
        } else {
            resultLatex = "\\text{Use d/dx, integral, or limit}";
        }

        return {
            expression,
            latex: toLatex(expression),
            resultLatex: resultLatex || toLatex(expression),
            steps,
            raw: result,
        };
    }

    #derivative(fn: string): { expr: string; latex: string } {
        if (/^\d+(\.\d+)?$/.test(fn)) return { expr: "0", latex: "0" };
        if (fn === "x") return { expr: "1", latex: "1" };

        const powMatch = fn.match(/^(\d*\.?\d*)\*?x\^(\d+)$/i);
        if (powMatch) {
            const coeff = parseFloat(powMatch[1] || "1") || 1;
            const exp = parseInt(powMatch[2]!);
            const nc = coeff * exp,
                ne = exp - 1;
            if (ne === 0) return { expr: String(nc), latex: String(nc) };
            if (ne === 1) return { expr: `${nc}x`, latex: `${nc}x` };
            return { expr: `${nc}x^${ne}`, latex: `${nc}x^{${ne}}` };
        }

        const linMatch = fn.match(/^(\d*\.?\d*)x$/i);
        if (linMatch) {
            const c = parseFloat(linMatch[1] || "1") || 1;
            return { expr: String(c), latex: String(c) };
        }

        if (fn === "sin(x)") return { expr: "cos(x)", latex: "\\cos(x)" };
        if (fn === "cos(x)") return { expr: "-sin(x)", latex: "-\\sin(x)" };
        if (fn === "tan(x)") return { expr: "sec(x)^2", latex: "\\sec^{2}(x)" };
        if (fn === "e^x" || fn === "exp(x)") return { expr: "e^x", latex: "e^{x}" };
        if (fn === "ln(x)") return { expr: "1/x", latex: "\\frac{1}{x}" };

        const negMatch = fn.match(/^-(.+)$/);
        if (negMatch) {
            const inner = this.#derivative(negMatch[1]!);
            if (inner.expr === "?") return { expr: "?", latex: "\\text{?}" };
            if (inner.expr.startsWith("-"))
                return { expr: inner.expr.slice(1), latex: inner.latex.replace(/^-/, "") };
            return { expr: `-${inner.expr}`, latex: `-${inner.latex}` };
        }

        const cm = fn.match(/^(\d+\.?\d*)\*?(.+)$/);
        if (cm) {
            const c = parseFloat(cm[1]!);
            const inner = this.#derivative(cm[2]!);
            if (inner.expr === "?") return { expr: "?", latex: "\\text{?}" };
            const innerNum = parseFloat(inner.expr);
            if (!isNaN(innerNum))
                return { expr: String(c * innerNum), latex: String(c * innerNum) };
            const m = inner.expr.match(/^(\d+)\*?x\^?(\d*)$/);
            if (m) {
                const ic = parseFloat(m[1]!);
                const ie = m[2] ? parseInt(m[2]) : 1;
                const nc = c * ic;
                if (ie === 1) return { expr: `${nc}x`, latex: `${nc}x` };
                return { expr: `${nc}x^${ie}`, latex: `${nc}x^{${ie}}` };
            }
            const negative = inner.expr.startsWith("-");
            const rest = negative ? inner.expr.slice(1) : inner.expr;
            const restLatex = negative ? inner.latex.replace(/^-/, "") : inner.latex;
            const separator = /^\d/.test(restLatex) ? " \\cdot " : "";
            return {
                expr: `${negative ? "-" : ""}${c}*${rest}`,
                latex: `${negative ? "-" : ""}${c}${separator}${restLatex}`,
            };
        }

        return { expr: "?", latex: "\\text{?}" };
    }

    #integrate(fn: string): { expr: string; latex: string } {
        if (/^\d+(\.\d+)?$/.test(fn)) return { expr: `${fn}x`, latex: `${fn}x` };
        if (fn === "x") return { expr: "x^2/2", latex: "\\frac{x^{2}}{2}" };

        const pm = fn.match(/^(\d*\.?\d*)\*?x\^(\d+)$/i);
        if (pm) {
            const c = parseFloat(pm[1] || "1") || 1;
            const e = parseInt(pm[2]!);
            const ne = e + 1;
            if (c === 1) return { expr: `x^${ne}/${ne}`, latex: `\\frac{x^{${ne}}}{${ne}}` };
            return { expr: `${c}x^${ne}/${ne}`, latex: `\\frac{${c}}{${ne}}x^{${ne}}` };
        }

        const lm = fn.match(/^(\d*\.?\d*)x$/i);
        if (lm) {
            const c = parseFloat(lm[1] || "1") || 1;
            return { expr: `${c / 2}x^2`, latex: `\\frac{${c}}{2}x^{2}` };
        }

        if (fn === "sin(x)") return { expr: "-cos(x)", latex: "-\\cos(x)" };
        if (fn === "cos(x)") return { expr: "sin(x)", latex: "\\sin(x)" };
        if (fn === "e^x" || fn === "exp(x)") return { expr: "e^x", latex: "e^{x}" };
        if (fn === "1/x") return { expr: "ln(|x|)", latex: "\\ln|x|" };

        const negMatch = fn.match(/^-(.+)$/);
        if (negMatch) {
            const inner = this.#integrate(negMatch[1]!);
            if (inner.expr === "?") return { expr: "?", latex: "\\text{?}" };
            if (inner.expr.startsWith("-"))
                return { expr: inner.expr.slice(1), latex: inner.latex.replace(/^-/, "") };
            return { expr: `-${inner.expr}`, latex: `-${inner.latex}` };
        }

        const cm = fn.match(/^(\d+\.?\d*)\*?(.+)$/);
        if (cm) {
            const c = parseFloat(cm[1]!);
            const inner = this.#integrate(cm[2]!);
            if (inner.expr === "?") return { expr: "?", latex: "\\text{?}" };
            const negative = inner.expr.startsWith("-");
            const rest = negative ? inner.expr.slice(1) : inner.expr;
            const restLatex = negative ? inner.latex.replace(/^-/, "") : inner.latex;
            const coefficient = c === 1 ? "" : String(c);
            const separator = /^\d/.test(restLatex) ? " \\cdot " : "";
            return {
                expr: `${negative ? "-" : ""}${coefficient}${rest}`,
                latex: `${negative ? "-" : ""}${coefficient}${separator}${restLatex}`,
            };
        }

        return { expr: "?", latex: "\\text{?}" };
    }

    #derivativeWithFallback(fn: string): { expr: string; latex: string } {
        const direct = this.#derivative(fn);
        if (direct.expr !== "?") return direct;

        const parts = this.#splitTopLevel(fn);
        if (parts.length > 1) {
            const pieces = parts.map((p) => ({ sign: p.sign, r: this.#derivative(p.term) }));
            if (pieces.every((p) => p.r.expr !== "?")) {
                const combined = this.#combine(
                    pieces.map((p) => ({ sign: p.sign, expr: p.r.expr })),
                );
                return { expr: combined, latex: toLatex(combined) };
            }
        }

        return this.#cas("d", fn) ?? direct;
    }

    #integrateWithFallback(fn: string): { expr: string; latex: string } {
        const direct = this.#integrate(fn);
        if (direct.expr !== "?") return direct;

        const parts = this.#splitTopLevel(fn);
        if (parts.length > 1) {
            const pieces = parts.map((p) => ({ sign: p.sign, r: this.#integrate(p.term) }));
            if (pieces.every((p) => p.r.expr !== "?")) {
                const combined = this.#combine(
                    pieces.map((p) => ({ sign: p.sign, expr: p.r.expr })),
                );
                return { expr: combined, latex: toLatex(combined) };
            }
        }

        return this.#cas("integral", fn) ?? direct;
    }

    #splitTopLevel(fn: string): { sign: 1 | -1; term: string }[] {
        const terms: { sign: 1 | -1; term: string }[] = [];
        let depth = 0;
        let current = "";
        let sign: 1 | -1 = 1;
        for (const ch of fn) {
            if (ch === "(") depth++;
            if (ch === ")") depth--;
            const prev = current.slice(-1);
            const isSign =
                depth === 0 &&
                (ch === "+" || ch === "-") &&
                prev !== "^" &&
                prev !== "*" &&
                prev !== "/";
            if (isSign) {
                if (current) {
                    terms.push({ sign, term: current });
                    current = "";
                }
                sign = ch === "-" ? -1 : 1;
            } else {
                current += ch;
            }
        }
        if (current) terms.push({ sign, term: current });
        return terms;
    }

    #combine(parts: { sign: 1 | -1; expr: string }[]): string {
        const filtered = parts
            .filter((p) => p.expr !== "0" && p.expr !== "")
            .map((p) => {
                const negative = p.expr.startsWith("-");
                return {
                    sign: (p.sign * (negative ? -1 : 1)) as 1 | -1,
                    expr: negative ? p.expr.slice(1) : p.expr,
                };
            });
        if (filtered.length === 0) return "0";
        return filtered
            .map((p, i) => {
                if (i === 0) return p.sign < 0 ? `-${p.expr}` : p.expr;
                return `${p.sign < 0 ? "-" : "+"}${p.expr}`;
            })
            .join("");
    }

    #cas(kind: "d" | "integral", fn: string): { expr: string; latex: string } | null {
        const key = `${kind}:${fn}`;
        const cached = this.#casCache.get(key);
        if (cached !== undefined) return cached;
        let result: { expr: string; latex: string } | null = null;
        try {
            const cmd = kind === "d" ? `d(${fn},x)` : `integral(${fn},x)`;
            const raw = String(Algebrite.run(cmd));
            if (raw && !raw.startsWith("Stop") && raw !== "nil") {
                const expr = raw.replace(/\s+/g, "").replace(/\*/g, "");
                result = { expr, latex: toLatex(expr) };
            }
        } catch {
            result = null;
        }
        if (this.#casCache.size < 512) this.#casCache.set(key, result);
        return result;
    }
}
