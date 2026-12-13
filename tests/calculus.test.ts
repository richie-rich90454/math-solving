import { describe, it, expect } from "vitest";
import { CalculusSolver } from "../src/engine/solvers/CalculusSolver.js";

const c = new CalculusSolver();

describe("CalculusSolver - sums", () => {
    it("differentiates a polynomial sum", () => {
        expect(c.solve("d/dx x^2+3x").raw).toBe("2x+3");
    });
    it("differentiates mixed terms", () => {
        const r = c.solve("d/dx sin(x)+x^2").raw;
        expect(r).toContain("cos(x)");
        expect(r).toContain("2x");
    });
    it("integrates a sum", () => {
        const r = c.solve("integral x^2+3x").raw;
        expect(r).toContain("x^3");
        expect(r).toContain("x^2");
    });
});

describe("CalculusSolver - CAS fallback", () => {
    it("derives a quotient", () => {
        expect(c.solve("d/dx 1/(x+1)").raw).toContain("x+1");
    });
    it("integrates ln(x)", () => {
        expect(c.solve("integral ln(x)").raw).toContain("log");
    });
    it("does not throw on garbage", () => {
        expect(() => c.solve("d/dx %%%")).not.toThrow();
    });
});

describe("CalculusSolver - signs", () => {
    it("keeps the coefficient when integrating a negative term", () => {
        expect(c.solve("integral 2sin(x)").raw).toBe("-2cos(x) + C");
        expect(c.solve("integral -2sin(x)").raw).toBe("2cos(x) + C");
    });
    it("cancels double negation in derivatives", () => {
        expect(c.solve("d/dx -cos(x)").raw).toBe("sin(x)");
    });
    it("renders a negative coefficient in latex", () => {
        expect(c.solve("d/dx 4cos(x)").resultLatex).toContain("-4\\sin(x)");
    });
});
