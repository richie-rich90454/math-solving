import { describe, it, expect } from "vitest";
import { AlgebraSolver } from "../src/engine/solvers/AlgebraSolver.js";

const s = new AlgebraSolver();

function stepPairs(input: string): Array<[string, string]> {
    return s.solve(input).steps.map((step) => [step.description, step.expression]);
}

/**
 * The polynomial fast path and the rational-root factoring must produce the
 * same strings the CAS path produced before them. The expected values below
 * were captured from the CAS-backed implementation.
 */
describe("AlgebraSolver - polynomial fast path parity", () => {
    it("identity keeps the CAS steps and result", () => {
        const r = s.solve("x=x");
        expect(r.raw).toBe("All real numbers");
        expect(r.resultLatex).toBe("\\text{All real numbers}");
        expect(stepPairs("x=x")).toEqual([
            ["Move all terms to left side", "(x) - (x) = 0"],
            ["Simplify", "0"],
            ["Both sides are identical", "All real numbers"],
        ]);
    });

    it("contradiction keeps the CAS steps and result", () => {
        const r = s.solve("x+1=x+2");
        expect(r.raw).toBe("No solution");
        expect(r.resultLatex).toBe("\\text{No solution}");
        expect(stepPairs("x+1=x+2")).toEqual([
            ["Move all terms to left side", "(x+1) - (x+2) = 0"],
            ["Simplify", "-1"],
            ["The equation reduces to a false statement", "-1 = 0 has no solution"],
        ]);
    });

    it("high-degree identity matches", () => {
        expect(s.solve("x^10=x^10").raw).toBe("All real numbers");
    });

    it("a non-trivial polynomial is not treated as trivial", () => {
        expect(s.solve("2x+3=3x-2").raw).toContain("5");
    });
});

describe("AlgebraSolver - rational-root factoring parity", () => {
    const fullySplit: Array<[string, string]> = [
        // Expected strings are exactly what the CAS `roots()` path returned.
        ["x^3-6x^2+11x-6=0", "x = 1, x = 2, x = 3"],
        ["x^4-5x^2+4=0", "x = -2, x = -1, x = 1, x = 2"],
        ["x^3-2x^2-5x+6=0", "x = -2, x = 1, x = 3"],
    ];
    for (const [input, raw] of fullySplit) {
        it(input, () => expect(s.solve(input).raw).toBe(raw));
    }

    it("keeps the Find roots step text", () => {
        expect(stepPairs("x^3-6x^2+11x-6=0").at(-1)).toEqual(["Find roots", "x = 1, x = 2, x = 3"]);
    });

    it("falls back to the CAS for a fractional root", () => {
        expect(s.solve("2x^3-3x^2-2x+3=0").raw).toBe("x = -1, x = 1, x = 3/2");
    });

    it("falls back to the CAS for complex roots", () => {
        expect(s.solve("x^3-1=0").raw).toContain("i");
    });
});
