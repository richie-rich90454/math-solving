import { describe, it, expect } from "vitest";
import { findRoots, polynomialCoefficients, realPolynomialRoots } from "../src/engine/numeric.js";

describe("polynomialCoefficients", () => {
    it("parses an expanded polynomial", () => {
        expect(polynomialCoefficients("x^2-3*x+2")).toEqual([2, -3, 1]);
    });
    it("parses fractions and signs", () => {
        expect(polynomialCoefficients("x^2-3/2*x+1")).toEqual([1, -1.5, 1]);
    });
    it("parses a bare constant", () => {
        expect(polynomialCoefficients("5")).toEqual([5]);
    });
    it("rejects functions", () => {
        expect(polynomialCoefficients("sin(x)")).toBeNull();
    });
    it("rejects unexpanded products", () => {
        expect(polynomialCoefficients("(x+1)^2")).toBeNull();
    });
    it("rejects other variables", () => {
        expect(polynomialCoefficients("y^2-1")).toBeNull();
    });
});

describe("realPolynomialRoots", () => {
    it("finds real roots of a quadratic", () => {
        expect(realPolynomialRoots([-4, 0, 1])).toEqual([-2, 2]);
    });
    it("reports no real roots for x^2+1", () => {
        expect(realPolynomialRoots([1, 0, 1])).toEqual([]);
    });
    it("handles a cubic with three real roots", () => {
        const roots = realPolynomialRoots([-6, 11, -6, 1]);
        expect(roots).toHaveLength(3);
        expect(roots[0]).toBeCloseTo(1, 6);
        expect(roots[1]).toBeCloseTo(2, 6);
        expect(roots[2]).toBeCloseTo(3, 6);
    });
    it("finds a double root", () => {
        const roots = realPolynomialRoots([1, -2, 1]);
        expect(roots).toHaveLength(1);
        expect(roots[0]).toBeCloseTo(1, 6);
    });
    it("handles degree 100", () => {
        const coefficients = new Array<number>(101).fill(0);
        coefficients[0] = -1;
        coefficients[100] = 1;
        const roots = realPolynomialRoots(coefficients);
        expect(roots).toHaveLength(2);
        expect(roots[0]).toBeCloseTo(-1, 5);
        expect(roots[1]).toBeCloseTo(1, 5);
    });
});

describe("findRoots", () => {
    it("finds sqrt(2)", () => {
        const roots = findRoots((x) => x * x - 2, 0, 2);
        expect(roots[0]).toBeCloseTo(Math.SQRT2, 8);
    });
    it("finds multiple roots of sin", () => {
        const roots = findRoots((x) => Math.sin(x), -7, 7);
        const expected = [-2 * Math.PI, -Math.PI, 0, Math.PI, 2 * Math.PI];
        for (const value of expected) {
            expect(roots.some((root) => Math.abs(root - value) < 1e-6)).toBe(true);
        }
    });
    it("returns nothing when there is no root", () => {
        expect(findRoots((x) => x * x + 1, -10, 10)).toEqual([]);
    });
});

function rng(seed: number): () => number {
    let state = seed;
    return () => {
        state = (state * 1664525 + 1013904223) % 4294967296;
        return state / 4294967296;
    };
}

function evaluate(coefficients: number[], x: number): number {
    let value = 0;
    for (let i = coefficients.length - 1; i >= 0; i--) value = value * x + (coefficients[i] ?? 0);
    return value;
}

describe("realPolynomialRoots properties", () => {
    it("only returns actual roots of the polynomial", () => {
        const rand = rng(7);
        for (let trial = 0; trial < 60; trial++) {
            const degree = 1 + Math.floor(rand() * 6);
            const coefficients = Array.from(
                { length: degree + 1 },
                () => Math.round((rand() * 4 - 2) * 10) / 10,
            );
            if (Math.abs(coefficients[degree] ?? 0) < 0.5) coefficients[degree] = 1;
            const roots = realPolynomialRoots(coefficients);
            expect(roots.length).toBeLessThanOrEqual(degree);
            for (const root of roots) {
                let scale = 0;
                for (let i = 0; i <= degree; i++) {
                    scale += Math.abs(coefficients[i] ?? 0) * Math.pow(Math.abs(root) + 1, i);
                }
                expect(Math.abs(evaluate(coefficients, root))).toBeLessThan(
                    1e-6 * Math.max(1, scale),
                );
            }
        }
    });

    it("returns roots in ascending order", () => {
        const roots = realPolynomialRoots([-6, 11, -6, 1]);
        expect(roots).toEqual([...roots].sort((a, b) => a - b));
    });
});
