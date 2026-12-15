import { describe, it, expect } from "vitest";
import {
    complexPolynomialRoots,
    findRoots,
    polynomialCoefficients,
    realPolynomialRoots,
    verifyPolynomialRoot,
} from "../src/engine/numeric.js";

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
    it("parses a polynomial with a leading minus", () => {
        expect(polynomialCoefficients("-x^2+4")).toEqual([4, 0, -1]);
        expect(polynomialCoefficients("-2x+1")).toEqual([1, -2]);
    });
    it("rejects absurd exponents instead of allocating", () => {
        expect(polynomialCoefficients("x^999999999")).toBeNull();
    });
    it("drops cancelling leading terms", () => {
        expect(polynomialCoefficients("x^2-x^2+1")).toEqual([1]);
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

    it("solves a linear polynomial in closed form", () => {
        expect(realPolynomialRoots([-6, 3])).toEqual([2]);
    });

    it("solves a quadratic in closed form", () => {
        expect(realPolynomialRoots([-4, 0, 1])).toEqual([-2, 2]);
    });

    it("keeps a clustered quadratic root accurate", () => {
        // (x - 1e8)(x - 1): the naive formula loses the small root to cancellation.
        const roots = realPolynomialRoots([1e8, -(1e8 + 1), 1]);
        expect(roots[0]).toBeCloseTo(1, 6);
        expect(roots[1]).toBeCloseTo(1e8, 0);
    });

    it("routes very high degrees through the complex solver", () => {
        const coefficients = new Array<number>(201).fill(0);
        coefficients[0] = -1;
        coefficients[200] = 1;
        const roots = realPolynomialRoots(coefficients);
        expect(roots).toHaveLength(2);
        expect(roots[0]).toBeCloseTo(-1, 4);
        expect(roots[1]).toBeCloseTo(1, 4);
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
    it("does not report underflowed values as roots", () => {
        const roots = findRoots((x) => Math.pow(x, 401), -1, 1);
        expect(roots).toHaveLength(1);
        expect(roots[0]).toBeCloseTo(0, 6);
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

function convolve(a: number[], b: number[]): number[] {
    const out = new Array<number>(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++) {
        for (let j = 0; j < b.length; j++)
            out[i + j] = (out[i + j] ?? 0) + (a[i] ?? 0) * (b[j] ?? 0);
    }
    return out;
}

function power(base: number[], exponent: number): number[] {
    let result = [1];
    for (let i = 0; i < exponent; i++) result = convolve(result, base);
    return result;
}

describe("verifyPolynomialRoot", () => {
    it("accepts a true root and rejects a nearby point", () => {
        const coefficients = power([1, 0, 1], 20);
        expect(verifyPolynomialRoot(coefficients, 0, 1)).toBe(true);
        expect(verifyPolynomialRoot(coefficients, 0, -1)).toBe(true);
        expect(verifyPolynomialRoot(coefficients, 0.5, 0.5)).toBe(false);
    });

    it("is invariant under coefficient magnitude", () => {
        const base = power([1, 0, 1], 20);
        const scaled = base.map((value) => value * 1e100);
        expect(verifyPolynomialRoot(scaled, 0, 1)).toBe(true);
        expect(verifyPolynomialRoot(scaled, 0.5, 0.5)).toBe(false);
    });

    it("judges a monomial root relative to its magnitude", () => {
        const coefficients = new Array<number>(1001).fill(0);
        coefficients[1000] = 1;
        expect(verifyPolynomialRoot(coefficients, 0, 0)).toBe(true);
        // z^1000 at a nonzero z has relative backward error 1, not a root.
        expect(verifyPolynomialRoot(coefficients, 1e-50, 0)).toBe(false);
        expect(verifyPolynomialRoot(coefficients, 2, 0)).toBe(false);
    });

    it("rejects non-finite candidates", () => {
        expect(verifyPolynomialRoot([1, 0, 1], Number.NaN, 0)).toBe(false);
        expect(verifyPolynomialRoot([1, 0, 1], 0, Number.POSITIVE_INFINITY)).toBe(false);
    });
});

describe("complexPolynomialRoots", () => {
    function complexResidual(
        coefficients: number[],
        root: { re: number; im: number },
    ): { value: number; scale: number } {
        let valueRe = 0;
        let valueIm = 0;
        let scale = 0;
        const magnitude = Math.hypot(root.re, root.im);
        for (let i = coefficients.length - 1; i >= 0; i--) {
            const nextRe = valueRe * root.re - valueIm * root.im + (coefficients[i] ?? 0);
            valueIm = valueRe * root.im + valueIm * root.re;
            valueRe = nextRe;
            scale = scale * magnitude + Math.abs(coefficients[i] ?? 0);
        }
        return { value: Math.hypot(valueRe, valueIm), scale: Math.max(1, scale) };
    }

    function hasRoot(roots: { re: number; im: number }[], re: number, im: number): boolean {
        return roots.some((root) => Math.abs(root.re - re) < 1e-6 && Math.abs(root.im - im) < 1e-6);
    }

    it("finds the roots of x^3 - 1", () => {
        const roots = complexPolynomialRoots([-1, 0, 0, 1]);
        expect(roots).toHaveLength(3);
        expect(hasRoot(roots, 1, 0)).toBe(true);
        expect(hasRoot(roots, -0.5, Math.sqrt(3) / 2)).toBe(true);
        expect(hasRoot(roots, -0.5, -Math.sqrt(3) / 2)).toBe(true);
    });

    it("finds ±i for x^2 + 1", () => {
        const roots = complexPolynomialRoots([1, 0, 1]);
        expect(roots).toHaveLength(2);
        expect(roots.every((root) => Math.abs(root.re) < 1e-6)).toBe(true);
        expect(hasRoot(roots, 0, 1)).toBe(true);
        expect(hasRoot(roots, 0, -1)).toBe(true);
    });

    it("returns at most degree roots for a degree-10 polynomial", () => {
        const coefficients = new Array<number>(11).fill(0);
        coefficients[0] = -2;
        coefficients[10] = 1;
        const roots = complexPolynomialRoots(coefficients);
        expect(roots.length).toBeGreaterThan(0);
        expect(roots.length).toBeLessThanOrEqual(10);
        for (const root of roots) {
            expect(Number.isFinite(root.re)).toBe(true);
            expect(Number.isFinite(root.im)).toBe(true);
            const { value, scale } = complexResidual(coefficients, root);
            expect(value).toBeLessThan(1e-6 * scale);
        }
    });

    it("handles degree 100 without throwing", () => {
        const coefficients = new Array<number>(101).fill(0);
        coefficients[0] = -1;
        coefficients[100] = 1;
        let roots: { re: number; im: number }[] = [];
        expect(() => {
            roots = complexPolynomialRoots(coefficients);
        }).not.toThrow();
        expect(roots.length).toBeLessThanOrEqual(100);
        for (const root of roots) {
            expect(Number.isFinite(root.re) && Number.isFinite(root.im)).toBe(true);
        }
    });

    it("does not erase repeated roots of (x^2+1)^20", () => {
        const coefficients = power([1, 0, 1], 20);
        const roots = complexPolynomialRoots(coefficients);
        expect(roots.length).toBeGreaterThan(0);
        expect(roots.length).toBeLessThanOrEqual(40);
        for (const root of roots) {
            expect(Math.abs(root.re)).toBeLessThan(1e-3);
            expect(Math.abs(Math.abs(root.im) - 1)).toBeLessThan(1e-3);
        }
        expect(hasRoot(roots, 0, 1)).toBe(true);
        expect(hasRoot(roots, 0, -1)).toBe(true);
    });

    it("reports no far spurious roots for x^1000", () => {
        const coefficients = new Array<number>(1001).fill(0);
        coefficients[1000] = 1;
        const roots = complexPolynomialRoots(coefficients);
        expect(roots.length).toBeLessThanOrEqual(1000);
        for (const root of roots) {
            expect(Math.hypot(root.re, root.im)).toBeLessThan(1e-3);
        }
    });

    it("only returns verified roots for random polynomials", () => {
        const rand = rng(11);
        for (let trial = 0; trial < 15; trial++) {
            const degree = 1 + Math.floor(rand() * 4);
            const coefficients = Array.from(
                { length: degree + 1 },
                () => Math.round((rand() * 4 - 2) * 10) / 10,
            );
            if (Math.abs(coefficients[degree] ?? 0) < 0.5) coefficients[degree] = 1;
            const roots = complexPolynomialRoots(coefficients);
            expect(roots.length).toBeLessThanOrEqual(degree);
            for (const root of roots) {
                const { value, scale } = complexResidual(coefficients, root);
                expect(value).toBeLessThan(1e-6 * scale);
            }
        }
    });
});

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
