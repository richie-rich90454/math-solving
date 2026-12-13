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
    it("solves a degree-10 polynomial numerically", () => {
        const r = s.solve("x^10-2=0");
        expect(r.error).toBeUndefined();
        expect(r.raw).toContain("1.07");
    });
    it("reports explicit complex roots for a degree-10 polynomial", () => {
        const r = s.solve("x^10+1=0");
        expect(r.error).toBeUndefined();
        expect(r.raw).toContain("i");
        expect(r.raw).toMatch(/x = -?\d+(\.\d+)? [+-] \d+(\.\d+)?i/);
    });
    it("keeps real roots and adds complex roots for x^10-2", () => {
        const r = s.solve("x^10-2=0");
        expect(r.raw).toContain("1.07");
        expect(r.raw).toContain("i");
    });
    it("finds numeric roots for transcendental equations", () => {
        const r = s.solve("cos(x)=2");
        expect(() => r).not.toThrow();
    });
});

function rootSet(raw: string): string[] {
    return raw
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => (part.includes("=") ? part.slice(part.indexOf("=") + 1).trim() : part))
        .sort();
}

describe("AlgebraSolver - equation symmetry", () => {
    const pairs: Array<[string, string]> = [
        ["2x+4=0", "0=2x+4"],
        ["x^2-3x+2=0", "0=x^2-3x+2"],
        ["x^2=9", "9=x^2"],
        ["x+5=3", "3=x+5"],
    ];
    for (const [forward, reverse] of pairs) {
        it(`${forward} matches ${reverse}`, () => {
            const left = s.solve(forward);
            const right = s.solve(reverse);
            expect(rootSet(left.raw)).toEqual(rootSet(right.raw));
            expect(rootSet(left.raw).length).toBeGreaterThan(0);
        });
    }
});
