import { describe, it, expect } from "vitest";
import { SolverEngine } from "../src/engine/SolverEngine.js";
import { AlgebraSolver } from "../src/engine/solvers/AlgebraSolver.js";
import {
    complexPolynomialRoots,
    realPolynomialRoots,
    verifyPolynomialRoot,
} from "../src/engine/numeric.js";

/**
 * Characterization corpus: pins the observable output of the solver stack so
 * later algorithm swaps inside numeric.ts can be proven to keep behavior.
 * Numeric-derived strings are compared with tolerance; exact-symbolic and
 * arithmetic outputs are pinned verbatim.
 */

const engine = new SolverEngine();
const algebra = new AlgebraSolver();

function firstNumber(text: string): number {
    return Number(text.match(/-?\d+(?:\.\d+)?/)?.[0] ?? NaN);
}

describe("characterization - arithmetic", () => {
    const cases: Array<[string, string]> = [
        ["1+1", "2"],
        ["2+3*4", "14"],
        ["(2+3)*(4+5)", "45"],
        ["2^3^2", "512"],
        ["-2^2", "-4"],
        ["10/4", "2.5"],
        ["2(3+4)", "14"],
        ["1e3+2e3", "3000"],
    ];
    for (const [input, raw] of cases) {
        it(input, () => expect(engine.solve(input).raw).toBe(raw));
    }
    it("division by zero", () => {
        const r = engine.solve("1/0");
        expect(r.error).toBe("Division by zero.");
        expect(r.raw).toBe("");
    });
});

describe("characterization - algebra (exact)", () => {
    const cases: Array<[string, string]> = [
        ["x+2=5", "x = 3"],
        ["2x+3=x+7", "x = 4"],
        ["x^2-3x+2=0", "x = 2, x = 1"],
        ["x^2=9", "x = 3, x = -3"],
        ["x^2+1=0", "No real solutions"],
        ["x=x", "All real numbers"],
        ["x+1=x+2", "No solution"],
        ["sqrt(x)=3", "x = 9"],
        ["abs(x-1)=2", "x = 3, x = -1"],
        ["1/x=2", "x = 1/2"],
        ["2^x=8", "3"],
        ["x^1000=0", "x = 0"],
        ["x^3+6x^2+8x=0", "x(x^2 + 6x + 8)"],
    ];
    for (const [input, raw] of cases) {
        it(input, () => expect(algebra.solve(input).raw).toBe(raw));
    }
    it("cubic factor alternate", () => {
        expect(algebra.solve("x^3+6x^2+8x=0").alternate?.raw).toBe("x = 0, x = -2, x = -4");
    });
});

describe("characterization - algebra (tolerant)", () => {
    it("log(x)=2", () => {
        expect(firstNumber(algebra.solve("log(x)=2").raw)).toBeCloseTo(7.389056, 4);
    });
    it("quartic numeric alternate", () => {
        const alt = algebra.solve("x^4+3x^3+2x^2+x=0").alternate?.raw ?? "";
        expect(alt).toContain("x = 0");
        expect(alt).toContain("-2.32");
    });
    it("x^10-2 keeps real and complex roots", () => {
        const r = algebra.solve("x^10-2=0");
        expect(r.error).toBeUndefined();
        expect(r.raw).toContain("1.07");
        expect(r.raw).toContain("i");
    });
    it("x^10+1 reports explicit complex roots", () => {
        const r = algebra.solve("x^10+1=0");
        expect(r.error).toBeUndefined();
        expect(r.raw).toMatch(/x = -?\d+(\.\d+)? [+-] \d+(\.\d+)?i/);
    });
    it("y^2=9 solves for the numeric value", () => {
        const r = algebra.solve("y^2=9");
        expect(r.raw).toContain("3");
        expect(r.raw).toContain("-3");
    });
});

describe("characterization - calculus", () => {
    const cases: Array<[string, string]> = [
        ["d/dx x^2+3x", "2x+3"],
        ["d/dx sin(x)+x^2", "cos(x)+2x"],
        ["integral x^2+3x", "x^3/3+1.5x^2 + C"],
        ["d/dx 5", "0"],
    ];
    for (const [input, raw] of cases) {
        it(input, () => expect(engine.solve(input).raw).toBe(raw));
    }
});

describe("characterization - statistics", () => {
    const cases: Array<[string, string]> = [
        ["mean(1,2,3,4)", "2.5"],
        ["std(2,4,4,4,5,5,7,9)", "2"],
        ["median(3,1,2)", "2"],
        ["mode(1,2,2,3)", "2"],
    ];
    for (const [input, raw] of cases) {
        it(input, () => expect(engine.solve(input).raw).toBe(raw));
    }
});

describe("characterization - real polynomial roots", () => {
    const cases: Array<[number[], number[]]> = [
        [
            [-4, 0, 1],
            [-2, 2],
        ],
        [[1, 0, 1], []],
        [
            [-6, 11, -6, 1],
            [1, 2, 3],
        ],
        [[1, -2, 1], [1]],
        [[-1, 0, 0, 1], [1]],
        [
            [-2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
            [-1.0717734625, 1.0717734625],
        ],
    ];
    for (const [coefficients, roots] of cases) {
        it(JSON.stringify(coefficients), () => {
            const actual = realPolynomialRoots(coefficients);
            expect(actual).toHaveLength(roots.length);
            for (let i = 0; i < roots.length; i++) expect(actual[i]).toBeCloseTo(roots[i]!, 6);
        });
    }
});

describe("characterization - complex polynomial roots", () => {
    const round = (value: number) => {
        const rounded = Math.round(value * 1e5) / 1e5;
        return rounded === 0 ? 0 : rounded;
    };
    function rounded(coefficients: number[]): Array<[number, number]> {
        return complexPolynomialRoots(coefficients)
            .map((root) => [round(root.re), round(root.im)] as [number, number])
            .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    }

    const cases: Array<[number[], Array<[number, number]>]> = [
        [
            [-4, 0, 1],
            [
                [-2, 0],
                [2, 0],
            ],
        ],
        [
            [1, 0, 1],
            [
                [0, -1],
                [0, 1],
            ],
        ],
        [
            [-6, 11, -6, 1],
            [
                [1, 0],
                [2, 0],
                [3, 0],
            ],
        ],
        [
            [-1, 0, 0, 1],
            [
                [-0.5, -0.86603],
                [-0.5, 0.86603],
                [1, 0],
            ],
        ],
    ];
    for (const [coefficients, roots] of cases) {
        it(JSON.stringify(coefficients), () => {
            expect(rounded(coefficients)).toEqual(roots);
        });
    }

    it("degree-10 roots are all verified", () => {
        const coefficients = new Array<number>(11).fill(0);
        coefficients[0] = -2;
        coefficients[10] = 1;
        const roots = complexPolynomialRoots(coefficients);
        expect(roots.length).toBeGreaterThan(0);
        for (const root of roots)
            expect(verifyPolynomialRoot(coefficients, root.re, root.im, 1e-6)).toBe(true);
    });
});
