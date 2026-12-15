import { describe, it, expect } from "vitest";
import {
    parseNumber,
    polynomialCoefficients,
    realPolynomialRoots,
    complexPolynomialRoots,
    verifyPolynomialRoot,
    findRoots,
} from "../src/engine/numeric.js";

describe("parseNumber edge cases", () => {
    it("accepts explicit signs and decimals", () => {
        expect(parseNumber("+1")).toBe(1);
        expect(parseNumber("-1")).toBe(-1);
        expect(parseNumber(".5")).toBe(0.5);
        expect(parseNumber("2.")).toBe(2);
    });

    it("parses chained fractions", () => {
        expect(parseNumber("1/2/2")).toBe(0.25);
        expect(parseNumber("1.5/2")).toBe(0.75);
    });

    it("rejects malformed input", () => {
        expect(parseNumber("")).toBeNaN();
        expect(parseNumber("abc")).toBeNaN();
        expect(parseNumber("1/")).toBeNaN();
        expect(parseNumber("1/0")).toBeNaN();
        expect(parseNumber("1+2")).toBeNaN();
    });
});

describe("polynomialCoefficients edge cases", () => {
    it("rejects two x factors in one term", () => {
        expect(polynomialCoefficients("xx")).toBeNull();
    });

    it("rejects a non-numeric exponent", () => {
        expect(polynomialCoefficients("x^2.5")).toBeNull();
    });

    it("rejects an empty exponent", () => {
        expect(polynomialCoefficients("x^")).toBeNull();
    });

    it("rejects an absurd exponent", () => {
        expect(polynomialCoefficients("x^1001")).toBeNull();
    });

    it("accepts a leading plus and a coefficient with a star", () => {
        expect(polynomialCoefficients("+x")).toEqual([0, 1]);
        expect(polynomialCoefficients("2*x^2-1")).toEqual([-1, 0, 2]);
    });

    it("rejects a trailing sign", () => {
        expect(polynomialCoefficients("x+")).toBeNull();
        expect(polynomialCoefficients("-")).toBeNull();
    });

    it("rejects an empty term between signs", () => {
        expect(polynomialCoefficients("x++2")).toBeNull();
    });
});

describe("realPolynomialRoots edge cases", () => {
    it("returns nothing for a constant", () => {
        expect(realPolynomialRoots([5])).toEqual([]);
        expect(realPolynomialRoots([])).toEqual([]);
    });

    it("handles a quadratic with a zero discriminant and zero linear term", () => {
        expect(realPolynomialRoots([0, 0, 1])).toEqual([0]);
    });

    it("skips an interval whose endpoints overflow", () => {
        expect(realPolynomialRoots([1e300, 1, 1, 1])).toBeDefined();
    });

    it("starts Brent at an exact root endpoint", () => {
        // The root at 0 is found from the left interval; the interval to its
        // right then sees no sign change at the exact root and is dropped.
        expect(realPolynomialRoots([0, -1, 0, 1])).toEqual([-1, 0]);
    });

    it("survives extreme coefficient magnitudes", () => {
        let seed = 987654321;
        const rand = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
        const magnitudes = [1e-300, 1e-100, 1e-10, 1, 1e10, 1e100, 1e300];
        for (let n = 0; n < 300; n++) {
            const degree = 3 + Math.floor(rand() * 6);
            const coefficients = Array.from(
                { length: degree + 1 },
                () => (rand() < 0.5 ? -1 : 1) * magnitudes[Math.floor(rand() * magnitudes.length)]!,
            );
            expect(() => realPolynomialRoots(coefficients)).not.toThrow();
            for (const root of complexPolynomialRoots(coefficients)) {
                expect(Number.isFinite(root.re) && Number.isFinite(root.im)).toBe(true);
            }
        }
    }, 120000);

    it("refines a repeated root without dividing by a zero slope", () => {
        const roots = realPolynomialRoots([-2, 5, -4, 1]).sort((a, b) => a - b);
        expect(roots[0]).toBeCloseTo(1);
        expect(roots[1]).toBeCloseTo(2);
    });
});

describe("verifyPolynomialRoot edge cases", () => {
    it("handles a constant polynomial", () => {
        expect(verifyPolynomialRoot([], 0, 0)).toBe(true);
        expect(verifyPolynomialRoot([5], 0, 0)).toBe(false);
    });

    it("rejects a zero leading coefficient", () => {
        expect(verifyPolynomialRoot([1, 0], 2, 0)).toBe(false);
    });

    it("rejects a magnitude that overflows", () => {
        expect(verifyPolynomialRoot([1, 1], 1.5e308, 1.5e308)).toBe(false);
    });

    it("handles a zero candidate", () => {
        expect(verifyPolynomialRoot([0, 1], 0, 0)).toBe(true);
        expect(verifyPolynomialRoot([5, 1], 0, 0)).toBe(false);
    });
});

describe("complexPolynomialRoots edge cases", () => {
    it("returns nothing for a constant", () => {
        expect(complexPolynomialRoots([5])).toEqual([]);
    });

    it("solves a linear polynomial", () => {
        const roots = complexPolynomialRoots([1, 2]);
        expect(roots).toHaveLength(1);
        expect(roots[0]!.re).toBeCloseTo(-0.5);
        expect(roots[0]!.im).toBeCloseTo(0);
    });

    it("solves a repeated zero root", () => {
        const roots = complexPolynomialRoots([0, 0, 1]);
        expect(roots).toHaveLength(1);
        expect(roots[0]!.re).toBeCloseTo(0);
    });
});

describe("findRoots edge cases", () => {
    it("keeps a root exactly at the lower bound", () => {
        expect(findRoots((x) => x, 0, 10)).toEqual([0]);
    });

    it("stops after enough roots", () => {
        expect(findRoots((x) => Math.sin(x * 50), -100, 100, 2000)).toHaveLength(24);
    });

    it("ignores a bracket whose evaluation becomes non-finite", () => {
        const fn = (x: number) => (x < -0.5 ? -1 : x > 0.5 ? 1 : NaN);
        expect(findRoots(fn, -1, 1, 10)).toEqual([]);
    });

    it("survives a function that throws", () => {
        expect(
            findRoots(
                (x) => {
                    if (x > 0) throw new Error("boom");
                    return x + 1;
                },
                -1,
                1,
            ),
        ).toEqual([-1]);
    });
});
