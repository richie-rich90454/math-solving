import { describe, it, expect } from "vitest";
import { AlgebraSolver } from "../src/engine/solvers/AlgebraSolver.js";

const s = new AlgebraSolver();

describe("AlgebraSolver - CAS fallback", () => {
    it("solves an equation with x in the denominator", () => {
        expect(s.solve("1/x=2").raw).toContain("1/2");
    });
    it("solves an absolute value equation", () => {
        const r = s.solve("abs(x-1)=2").raw;
        expect(r).toContain("3");
        expect(r).toContain("-1");
    });
    it("solves a radical equation", () => {
        expect(s.solve("sqrt(x)=3").raw).toContain("9");
    });
    it("solves an exponential equation", () => {
        expect(s.solve("2^x=8").raw).toContain("3");
    });
    it("solves for a non-x variable", () => {
        expect(s.solve("y^2=9").raw).toContain("3");
    });
    it("detects an identity", () => {
        expect(s.solve("x=x").raw).toBe("All real numbers");
    });
    it("detects a contradiction", () => {
        expect(s.solve("x+1=x+2").raw).toBe("No solution");
    });
    it("does not throw on unknown symbols", () => {
        expect(() => s.solve("foo+bar=baz")).not.toThrow();
    });
});
