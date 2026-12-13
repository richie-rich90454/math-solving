import { describe, it, expect } from "vitest";
import { toLatex } from "../src/engine/latex.js";

describe("toLatex", () => {
    it("only superscripts the exponent token", () => {
        expect(toLatex("x^2+3x")).toBe("x^{2}+3x");
        expect(toLatex("114x^2+3x+3")).toBe("114x^{2}+3x+3");
    });
    it("keeps parenthesized exponents together", () => {
        expect(toLatex("151^(1/2)")).toBe("151^{(1/2)}");
    });
    it("handles negative exponents", () => {
        expect(toLatex("x^-2")).toBe("x^{-2}");
    });
    it("converts multiplication", () => {
        expect(toLatex("2*3")).toBe("2 \\cdot 3");
    });
    it("converts nested square roots", () => {
        expect(toLatex("sqrt((x+1))")).toBe("\\sqrt{(x+1)}");
        expect(toLatex("sqrt(x+1)")).toBe("\\sqrt{x+1}");
    });
    it("does not mangle words containing pi", () => {
        expect(toLatex("spin")).toBe("spin");
        expect(toLatex("2pi")).toBe("2\\pi");
    });
    it("handles subscripts", () => {
        expect(toLatex("x_1+2")).toBe("x_{1}+2");
    });
    it("leaves plain expressions alone", () => {
        expect(toLatex("2x+3")).toBe("2x+3");
    });
    it("emits an unterminated sqrt verbatim", () => {
        expect(toLatex("sqrt(x+1")).toBe("sqrt(x+1");
        expect(toLatex("sqrt(sqrt(x)")).toBe("sqrt(sqrt(x)");
    });
    it("converts a 100 KB expression quickly", () => {
        const chunk = "sqrt(x+1)+2*pi+x^2*y-3*";
        const expr = chunk.repeat(Math.ceil(100_000 / chunk.length)).slice(0, 100_000);
        const start = performance.now();
        const out = toLatex(expr);
        const elapsed = performance.now() - start;
        expect(out).toContain("\\sqrt{x+1}");
        expect(elapsed).toBeLessThan(200);
    });
});
