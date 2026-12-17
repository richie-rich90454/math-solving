import { describe, it, expect } from "vitest";
import { MatrixCalculator } from "../src/tools/MatrixCalculator.js";

const mc = new MatrixCalculator();

describe("MatrixCalculator", () => {
    it("adds 2x2 matrices", () => {
        expect(
            mc.add(
                [
                    [1, 2],
                    [3, 4],
                ],
                [
                    [5, 6],
                    [7, 8],
                ],
            ),
        ).toEqual([
            [6, 8],
            [10, 12],
        ]);
    });

    it("add rejects mismatched dimensions", () => {
        expect(() => mc.add([[1, 2]], [[1], [2]])).toThrow(/different dimensions/);
    });

    it("multiplies 2x2 matrices", () => {
        expect(
            mc.multiply(
                [
                    [1, 2],
                    [3, 4],
                ],
                [
                    [5, 6],
                    [7, 8],
                ],
            ),
        ).toEqual([
            [19, 22],
            [43, 50],
        ]);
    });

    it("multiply rejects incompatible dimensions", () => {
        expect(() => mc.multiply([[1, 2, 3]], [[1, 2]])).toThrow(/must match/);
    });

    it("computes 2x2 determinant", () => {
        expect(
            mc.determinant([
                [1, 2],
                [3, 4],
            ]),
        ).toBeCloseTo(-2, 10);
    });

    it("computes 3x3 determinant", () => {
        expect(
            mc.determinant([
                [6, 1, 1],
                [4, -2, 5],
                [2, 8, 7],
            ]),
        ).toBeCloseTo(-306, 8);
    });

    it("keeps a tiny nonzero determinant for a badly scaled matrix", () => {
        expect(
            mc.determinant([
                [1e-11, 0],
                [0, 1],
            ]),
        ).toBeCloseTo(1e-11, 20);
        expect(
            mc.determinant([
                [1e-11, 0],
                [0, 1e-11],
            ]),
        ).toBeCloseTo(1e-22, 30);
    });

    it("returns zero for a genuinely singular matrix", () => {
        expect(
            mc.determinant([
                [1, 2],
                [2, 4],
            ]),
        ).toBe(0);
    });

    it("determinant rejects non-square matrices", () => {
        expect(() => mc.determinant([[1, 2, 3]])).toThrow(/non-square/);
    });

    it("inverts a 2x2 matrix", () => {
        const inv = mc.inverse([
            [4, 7],
            [2, 6],
        ]);
        const expected = [
            [0.6, -0.7],
            [-0.2, 0.4],
        ];
        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 2; j++) {
                expect(inv[i]![j]!).toBeCloseTo(expected[i]![j]!, 10);
            }
        }
    });

    it("inverts a 3x3 matrix", () => {
        const inv = mc.inverse([
            [2, -1, 0],
            [-1, 2, -1],
            [0, -1, 2],
        ]);
        const identity = mc.multiply(
            [
                [2, -1, 0],
                [-1, 2, -1],
                [0, -1, 2],
            ],
            inv,
        );
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                expect(identity[i]![j]!).toBeCloseTo(i === j ? 1 : 0, 8);
            }
        }
    });

    it("inverts a badly scaled but invertible matrix", () => {
        const inv = mc.inverse([
            [1e-11, 0],
            [0, 1],
        ]);
        expect(inv[0]![0]!).toBeCloseTo(1e11, -5);
        expect(inv[0]![1]!).toBeCloseTo(0, 10);
        expect(inv[1]![0]!).toBeCloseTo(0, 10);
        expect(inv[1]![1]!).toBeCloseTo(1, 10);
    });

    it("inverse throws for a singular matrix", () => {
        expect(() =>
            mc.inverse([
                [1, 2],
                [2, 4],
            ]),
        ).toThrow(/singular/);
    });

    it("inverse throws for a non-square matrix", () => {
        expect(() => mc.inverse([[1, 2, 3]])).toThrow(/non-square/);
    });

    it("rejects ragged and empty matrices", () => {
        expect(() => mc.determinant([[1, 2], [3]])).toThrow(/ragged/);
        expect(() => mc.determinant([])).toThrow(/non-empty/);
    });

    it("computes 2x2 eigenvalues", () => {
        expect(
            mc.eigenvalues([
                [4, 1],
                [2, 3],
            ]),
        ).toEqual([2, 5]);
    });

    it("computes eigenvalues of a badly scaled matrix", () => {
        const values = mc.eigenvalues([
            [1e-11, 0],
            [0, 1],
        ]);
        // The small eigenvalue is only accurate to ~eps relative to the largest.
        expect(values[0]! / 1e-11).toBeCloseTo(1, 6);
        expect(values[1]!).toBeCloseTo(1, 10);
    });

    it("throws for 2x2 complex eigenvalues", () => {
        expect(() =>
            mc.eigenvalues([
                [0, -1],
                [1, 0],
            ]),
        ).toThrow(/complex/);
    });

    it("computes 3x3 eigenvalues with three real roots", () => {
        const values = mc.eigenvalues([
            [2, 0, 0],
            [0, 3, 0],
            [0, 0, 5],
        ]);
        expect(values).toHaveLength(3);
        [2, 3, 5].forEach((expected, index) => expect(values[index]!).toBeCloseTo(expected, 8));
    });

    it("computes a 3x3 eigenvalue with a repeated root", () => {
        const values = mc.eigenvalues([
            [2, 1, 0],
            [0, 2, 0],
            [0, 0, 3],
        ]);
        expect(values).toHaveLength(3);
        expect(values[0]!).toBeCloseTo(2, 6);
        expect(values[1]!).toBeCloseTo(2, 6);
        expect(values[2]!).toBeCloseTo(3, 6);
    });

    it("returns every real eigenvalue for a 3x3 with a triple root", () => {
        expect(
            mc.eigenvalues([
                [1, 0, 0],
                [0, 1, 0],
                [0, 0, 1],
            ]),
        ).toEqual([1, 1, 1]);
    });

    it("returns a triple root for a non-symmetric 3x3", () => {
        expect(
            mc.eigenvalues([
                [1, 1, 0],
                [0, 1, 0],
                [0, 0, 1],
            ]),
        ).toEqual([1, 1, 1]);
    });

    it("returns all three roots of a nearly degenerate cubic", () => {
        const delta = 5e-6;
        const values = mc.eigenvalues([
            [1, 0, 0],
            [0, 1 + delta, 0],
            [0, 0, 1 - delta],
        ]);
        expect(values).toHaveLength(3);
        expect(values[0]!).toBeCloseTo(1 - delta, 9);
        expect(values[1]!).toBeCloseTo(1, 9);
        expect(values[2]!).toBeCloseTo(1 + delta, 9);
    });

    it("computes 4x4 symmetric eigenvalues with Jacobi", () => {
        const values = mc.eigenvalues([
            [2, 1, 0, 0],
            [1, 2, 0, 0],
            [0, 0, 3, 1],
            [0, 0, 1, 3],
        ]);
        expect(values).toHaveLength(4);
        [1, 2, 3, 4].forEach((expected, index) => expect(values[index]!).toBeCloseTo(expected, 6));
    });

    it("rejects eigenvalues of large non-symmetric matrices", () => {
        expect(() =>
            mc.eigenvalues([
                [1, 1, 0, 0],
                [0, 1, 0, 0],
                [0, 0, 1, 0],
                [0, 0, 0, 1],
            ]),
        ).toThrow(/symmetric/);
    });

    it("rejects eigenvalues of non-square matrices", () => {
        expect(() => mc.eigenvalues([[1, 2, 3]])).toThrow(/non-square/);
    });
});
