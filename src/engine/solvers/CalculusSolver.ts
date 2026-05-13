import type { SolverResult, SolutionStep } from "../../types/index.js";

export class CalculusSolver {
    solve(expression: string): SolverResult {
        const steps: SolutionStep[] = [];
        const e = expression.toLowerCase().replace(/\s+/g, "");
        let result = "";
        let resultLatex = "";

        if (e.startsWith("d/dx") || e.includes("derivative") || e.includes("differentiate")) {
            const fn = expression
                .replace(/d\/dx|derivative(\s*of)?|differentiate(\s*of)?/gi, "")
                .replace(/\s+/g, "");
            const r = this.#derivative(fn);
            result = r.expr;
            resultLatex = `\\frac{d}{dx}(${this.#toLatex(fn)}) = ${r.latex}`;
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
            const r = this.#integrate(fn);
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
            latex: this.#toLatex(expression),
            resultLatex: resultLatex || this.#toLatex(expression),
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
            return inner.expr === "?"
                ? { expr: "?", latex: "\\text{?}" }
                : { expr: `-${inner.expr}`, latex: `-${inner.latex}` };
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
            return { expr: `${c}*${inner.expr}`, latex: `${c}${inner.latex}` };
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
            return inner.expr === "?"
                ? { expr: "?", latex: "\\text{?}" }
                : { expr: `-${inner.expr}`, latex: `-${inner.latex}` };
        }

        const cm = fn.match(/^(\d+\.?\d*)\*?(.+)$/);
        if (cm) {
            const c = parseFloat(cm[1]!);
            const inner = this.#integrate(cm[2]!);
            if (inner.expr === "?") return { expr: "?", latex: "\\text{?}" };
            return { expr: `${c}${inner.expr}`, latex: `${c === 1 ? "" : c}${inner.latex}` };
        }

        return { expr: "?", latex: "\\text{?}" };
    }

    #toLatex(expr: string): string {
        return String(expr)
            .replace(/\^(\S+)/g, "^{$1}")
            .replace(/\*/g, " \\cdot ");
    }
}
