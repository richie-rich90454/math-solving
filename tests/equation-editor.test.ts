import { describe, expect, it } from "vitest";
import { latexToPlain } from "../src/ui/components/EquationEditor.js";

describe("latexToPlain", () => {
    it("converts fractions", () => {
        expect(latexToPlain("\\frac{1}{2}")).toBe("1/2");
        expect(latexToPlain("\\frac{x+1}{2}")).toBe("(x+1)/2");
        expect(latexToPlain("\\frac{1}{x+1}")).toBe("1/(x+1)");
    });

    it("converts roots", () => {
        expect(latexToPlain("\\sqrt{x}")).toBe("sqrt(x)");
        expect(latexToPlain("\\sqrt[3]{x}")).toBe("(x)^(1/3)");
    });

    it("converts superscripts", () => {
        expect(latexToPlain("x^{2}")).toBe("x^2");
        expect(latexToPlain("x^{2n+1}")).toBe("x^(2n+1)");
        expect(latexToPlain("2^{3}")).toBe("2^3");
    });

    it("converts operators and greek letters", () => {
        expect(latexToPlain("2 \\cdot 3")).toBe("2 * 3");
        expect(latexToPlain("\\pi r^2")).toBe("pi r^2");
    });

    it("handles delimiters and subscripts", () => {
        expect(latexToPlain("\\left(x+1\\right)")).toBe("(x+1)");
        expect(latexToPlain("x_{1}")).toBe("x_1");
    });

    it("converts nested exponents inside fractions", () => {
        expect(latexToPlain("\\frac{x^{2}}{3}")).toBe("(x^2)/3");
        expect(latexToPlain("\\frac{\\sqrt{x+1}}{2}")).toBe("(sqrt(x+1))/2");
    });

    it("returns an empty string for empty input", () => {
        expect(latexToPlain("")).toBe("");
    });

    it("drops an unbalanced group instead of losing the rest", () => {
        expect(latexToPlain("{x+1")).toBe("x+1");
    });
});
