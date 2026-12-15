import { describe, it, expect } from "vitest";
import { AlgebraSolver } from "../src/engine/solvers/AlgebraSolver.js";
import { detectCategory } from "../src/engine/detect.js";

const s = new AlgebraSolver();

describe("AlgebraSolver - methods and verification", () => {
    it("offers quadratic formula, completing the square and factoring for integer roots", () => {
        const r = s.solve("x^2-3x+2=0");
        const ids = (r.methods ?? []).map((method) => method.id);
        expect(ids).toContain("quadratic-formula");
        expect(ids).toContain("completing-the-square");
        expect(ids).toContain("factoring");
    });

    it("each method carries its own steps and a result", () => {
        const r = s.solve("x^2=9");
        expect(r.methods?.length).toBeGreaterThan(0);
        for (const method of r.methods ?? []) {
            expect(method.label).toBeTruthy();
            expect(method.steps.length).toBeGreaterThan(0);
            expect(method.raw).toBeTruthy();
            expect(method.resultLatex).toBeTruthy();
        }
    });

    it("verifies the roots by substitution", () => {
        const r = s.solve("x^2-5x+6=0");
        expect(r.verification?.ok).toBe(true);
        expect(r.verification?.detail).toMatch(/residual/i);
    });

    it("reports complex conjugates instead of methods when the discriminant is negative", () => {
        const r = s.solve("x^2+1=0");
        expect(r.methods).toBeUndefined();
        expect(r.verification?.ok).toBe(true);
        expect(r.verification?.detail).toMatch(/complex/i);
    });

    it("warns about extraneous roots for radical equations", () => {
        const r = s.solve("sqrt(x)=3");
        expect(r.warnings?.some((w) => /extraneous/i.test(w))).toBe(true);
    });

    it("warns about domain restrictions when a denominator has a variable", () => {
        const r = s.solve("1/x=2");
        expect(r.warnings?.some((w) => /denominator/i.test(w))).toBe(true);
    });

    it("does not attach warnings to a plain polynomial", () => {
        expect(s.solve("x^2-3x+2=0").warnings).toBeUndefined();
    });

    it("leaves the primary answer unchanged when adding methods", () => {
        expect(s.solve("x^2-3x+2=0").raw).toBe("x = 2, x = 1");
    });
});

describe("detectCategory", () => {
    const cases: Array<[string, string]> = [
        ["2+3*4", "arithmetic"],
        ["x+2=5", "algebra"],
        ["d/dx x^2", "calculus"],
        ["integral x^2", "calculus"],
        ["mean(1,2,3)", "statistics"],
        ["sin(x)", "trigonometry"],
        ["x^2+3x+2=0", "algebra"],
    ];
    for (const [input, category] of cases) {
        it(`${input} -> ${category}`, () => expect(detectCategory(input)).toBe(category));
    }
});
