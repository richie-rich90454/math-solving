import { describe, it, expect } from "vitest";
import { AlgebraSolver } from "../src/engine/solvers/AlgebraSolver.js";
import { CalculusSolver } from "../src/engine/solvers/CalculusSolver.js";
import { StatisticsSolver } from "../src/engine/solvers/StatisticsSolver.js";
import { ArithmeticSolver } from "../src/engine/solvers/ArithmeticSolver.js";
import { toLatex } from "../src/engine/latex.js";
import {
    complexPolynomialRoots,
    findRoots,
    realPolynomialRoots,
    verifyPolynomialRoot,
} from "../src/engine/numeric.js";

describe("AlgebraSolver - numeric evaluation validates the whole argument", () => {
    const algebra = new AlgebraSolver();

    it("does not evaluate sqrt(4x) or sin(2x) as if the argument were a number", () => {
        const sqrt = algebra.solve("sqrt(4x)").raw;
        expect(sqrt).toContain("x");
        expect(sqrt).not.toBe("2");

        const sin = algebra.solve("sin(2x)").raw;
        expect(sin).toContain("x");
        expect(Number(sin)).toBeNaN();
    });

    it("still evaluates a fully numeric argument", () => {
        expect(algebra.solve("sqrt(4)").raw).toBe("2");
        expect(Number(algebra.solve("sin(1)").raw)).toBeCloseTo(Math.sin(1), 8);
    });
});

describe("AlgebraSolver - no roots at poles", () => {
    const algebra = new AlgebraSolver();

    it("does not solve 1/x = 0 with x = 0", () => {
        expect(algebra.solve("1/x=0").raw).not.toBe("x = 0");
    });

    it("does not solve x/(x-1) = 1 with x = 1", () => {
        expect(algebra.solve("x/(x-1)=1").raw).not.toContain("x = 1");
    });
});

describe("AlgebraSolver - contradictions", () => {
    it("rejects a fractional constant residual", () => {
        const result = new AlgebraSolver().solve("x+1/2=x");
        expect(result.raw).toBe("No solution");
        expect(result.resultLatex).toContain("No solution");
    });

    it("keeps a true identity with fractional coefficients", () => {
        expect(new AlgebraSolver().solve("0.5x=1/2x").raw).toBe("All real numbers");
    });
});

describe("realPolynomialRoots - large coefficients", () => {
    it("keeps roots outside the old capped Cauchy bound", () => {
        // (x^2+1)(x-1e7)
        expect(realPolynomialRoots([-1e7, 1, -1e7, 1])).toEqual([1e7]);
    });

    it("does not trim a small leading coefficient", () => {
        expect(realPolynomialRoots([1e13, 1])).toEqual([-1e13]);
    });

    it("never returns a non-finite root", () => {
        const roots = realPolynomialRoots([1, 1e200, 1e300]);
        expect(roots.length).toBeGreaterThan(0);
        expect(roots.every((root) => Number.isFinite(root))).toBe(true);
        expect(roots[0]! / -1e-100).toBeCloseTo(1, 10);
    });

    it("rejects a non-finite discriminant", () => {
        expect(realPolynomialRoots([Number.NaN, 0, 1])).toEqual([]);
    });
});

describe("complexPolynomialRoots - extreme coefficient scale", () => {
    it("keeps every root when the scaled coefficients would underflow", () => {
        // 10x^200 + 1e13x^100 + 10: all roots have modulus near 10^(+-0.12).
        const coefficients = new Array<number>(201).fill(0);
        coefficients[0] = 10;
        coefficients[100] = 1e13;
        coefficients[200] = 10;
        const roots = complexPolynomialRoots(coefficients);
        expect(roots).toHaveLength(200);
        for (const root of roots) {
            expect(verifyPolynomialRoot(coefficients, root.re, root.im, 1e-6)).toBe(true);
        }
    });
});

describe("findRoots - scale independence and poles", () => {
    it("finds the root of a tiny-scaled function", () => {
        expect(findRoots((x) => (x - 5) * 1e-12, 0, 10)).toEqual([5]);
    });

    it("does not report a pole as a root", () => {
        expect(findRoots((x) => 1 / x, -10, 10)).toEqual([]);
    });

    it("keeps the true roots of tan and drops its poles", () => {
        const roots = findRoots(Math.tan, -5, 5);
        expect(roots).toHaveLength(3);
        expect(roots[1]).toBeCloseTo(0, 9);
        expect(roots[0]).toBeCloseTo(-Math.PI, 9);
        expect(roots[2]).toBeCloseTo(Math.PI, 9);
    });
});

describe("StatisticsSolver - invalid values", () => {
    const statistics = new StatisticsSolver();

    it("rejects an unparsable value instead of dropping it", () => {
        const result = statistics.solve("mean(1, abc)");
        expect(result.error).toBe("Invalid number: abc");
        expect(result.raw).toBe("");
    });

    it("still accepts every numeric form", () => {
        expect(statistics.solve("mean(1, 2.5, 3)").raw).toBe("2.166667");
    });
});

describe("toLatex - exponent capture", () => {
    it("captures a balanced call as the exponent", () => {
        expect(toLatex("x^sin(2)")).toBe("x^{sin(2)}");
    });

    it("stops before a letter that starts a new factor", () => {
        expect(toLatex("x^2y")).toBe("x^{2}y");
    });

    it("keeps numeric and signed exponents", () => {
        expect(toLatex("x^2.5")).toBe("x^{2.5}");
        expect(toLatex("x^-2")).toBe("x^{-2}");
        expect(toLatex("x^y")).toBe("x^{y}");
    });
});

describe("CalculusSolver - edge cases", () => {
    const calculus = new CalculusSolver();

    it("derives x^0 as zero", () => {
        expect(calculus.solve("d/dx x^0").raw).toBe("0");
    });

    it("integrates zero to just the constant", () => {
        expect(calculus.solve("integral 0").raw).toBe("C");
        expect(calculus.solve("integral 0").resultLatex).toBe("C");
    });

    it("does not advertise an unsupported limit input", () => {
        expect(calculus.solve("limit x").resultLatex).toBe("\\text{Use d/dx or integral}");
    });
});

describe("AlgebraSolver - factoring display", () => {
    const algebra = new AlgebraSolver();

    it("formats the factored product and labels each root", () => {
        const result = algebra.solve("x(2x-1)=0");
        expect(result.raw).toBe("x(2x - 1)");
        expect(result.alternate?.raw).toBe("x = 0, x = 0.5");
    });
});

describe("AlgebraSolver - linear answers name the variable", () => {
    it("returns x = 0.3 for 0.1x - 0.03 = 0", () => {
        expect(new AlgebraSolver().solve("0.1x-0.03=0").raw).toBe("x = 0.3");
    });
});

describe("ArithmeticSolver - ** exponent", () => {
    it("normalizes ** to ^", () => {
        expect(new ArithmeticSolver().solve("2**3").raw).toBe("8");
    });
});

function multiply(a: number[], b: number[]): number[] {
    const out = new Array<number>(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++)
        for (let j = 0; j < b.length; j++) out[i + j]! += a[i]! * b[j]!;
    return out;
}

function toExpression(coefficients: number[]): string {
    return coefficients
        .map((c, i) => {
            if (c === 0) return "";
            const term = i === 0 ? `${Math.abs(c)}` : `${Math.abs(c)}*x^${i}`;
            return `${c < 0 ? "-" : "+"}${term}`;
        })
        .join("")
        .replace(/^\+/, "");
}

describe("AlgebraSolver - numeric paths", () => {
    const algebra = new AlgebraSolver();

    it("rejects a degree above the numeric limit", () => {
        const result = algebra.solve("x^1001");
        expect(result.error).toContain("degree 1001");
    });

    it("warns about denominators on the high-degree numeric path", () => {
        const result = algebra.solve("x^10/x=0");
        expect(result.raw).toContain("x =");
        expect(result.warnings).toContain(
            "The solution must avoid values that make a denominator zero.",
        );
    });

    it("warns about denominators on the transcendental path", () => {
        const result = algebra.solve("sin(x)/x=0");
        expect(result.raw).toContain("x =");
        expect(result.warnings).toContain(
            "The solution must avoid values that make a denominator zero.",
        );
    });

    it("summarizes a single conjugate pair", () => {
        let p = [1];
        for (let k = 0; k < 6; k++) p = multiply(p, [0, 1]);
        p = multiply(p, [-0.5, 1]);
        p = multiply(p, [-2, 1]);
        p = multiply(p, [1.000001, -2, 1]);
        expect(algebra.solve(`${toExpression(p)}=0`).raw).toContain(
            "(2 complex roots in 1 conjugate pair)",
        );
    });

    it("summarizes several conjugate pairs", () => {
        let p = [1];
        for (let k = 0; k < 5; k++) p = multiply(p, [0, 1]);
        p = multiply(p, [-0.5, 1]);
        p = multiply(p, [-2, 1]);
        p = multiply(p, [1.000001, -2, 1]);
        p = multiply(p, [9.000001, -6, 1]);
        expect(algebra.solve(`${toExpression(p)}=0`).raw).toContain(
            "(4 complex roots in 2 conjugate pairs)",
        );
    });

    it("reports no real roots when only near-real pairs remain", () => {
        let p = [1];
        for (let k = 0; k < 6; k++) p = multiply(p, [0, 1]);
        p = multiply(p, [1.000001, -2, 1]);
        p = multiply(p, [9.000001, -6, 1]);
        expect(algebra.solve(`${toExpression(p)}=0`).raw).toContain("no real roots");
    });

    it("labels a bare numeric inner root", () => {
        const result = algebra.solve("x(2^x-8)=0");
        expect(result.alternate?.raw).toBe("x = 0, x = 3");
    });
});
