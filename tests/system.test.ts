import { describe, it, expect } from "vitest";
import { SystemSolver } from "../src/tools/SystemSolver.js";

const ss = new SystemSolver();

describe("SystemSolver", () => {
    it("solves a 2x2 system", () => {
        const r = ss.solve({
            coefficients: [
                [1, 1],
                [1, -1],
            ],
            constants: [3, 1],
            variables: ["x", "y"],
        });
        expect(r.values.x).toBeCloseTo(2, 10);
        expect(r.values.y).toBeCloseTo(1, 10);
        expect(r.determinant).toBeCloseTo(-2, 10);
    });

    it("solves a 3x3 system", () => {
        const r = ss.solve({
            coefficients: [
                [2, 1, -1],
                [-3, -1, 2],
                [-2, 1, 2],
            ],
            constants: [8, -11, -3],
            variables: ["x", "y", "z"],
        });
        expect(r.values.x).toBeCloseTo(2, 8);
        expect(r.values.y).toBeCloseTo(3, 8);
        expect(r.values.z).toBeCloseTo(-1, 8);
    });

    it("solves a 4x4 system", () => {
        const r = ss.solve({
            coefficients: [
                [1, 0, 0, 0],
                [0, 2, 0, 0],
                [0, 0, 3, 0],
                [0, 0, 0, 4],
            ],
            constants: [1, 4, 9, 16],
            variables: ["a", "b", "c", "d"],
        });
        expect(r.values.a).toBeCloseTo(1, 10);
        expect(r.values.b).toBeCloseTo(2, 10);
        expect(r.values.c).toBeCloseTo(3, 10);
        expect(r.values.d).toBeCloseTo(4, 10);
    });

    it("detects infinitely many solutions", () => {
        const r = ss.solve({
            coefficients: [
                [1, 1],
                [2, 2],
            ],
            constants: [1, 2],
            variables: ["x", "y"],
        });
        expect(r.steps.join(" ")).toMatch(/infinitely many/i);
        expect(Object.keys(r.values)).toHaveLength(0);
        expect(r.determinant).toBe(0);
    });

    it("detects inconsistent systems", () => {
        const r = ss.solve({
            coefficients: [
                [1, 1],
                [2, 2],
            ],
            constants: [1, 3],
            variables: ["x", "y"],
        });
        expect(r.steps.join(" ")).toMatch(/no solution/i);
        expect(Object.keys(r.values)).toHaveLength(0);
    });

    it("solves a badly scaled but invertible system", () => {
        const r = ss.solve({
            coefficients: [
                [1e-11, 0],
                [0, 1],
            ],
            constants: [1, 1],
            variables: ["x", "y"],
        });
        expect(r.values.x).toBeCloseTo(1e11, -5);
        expect(r.values.y).toBeCloseTo(1, 10);
        expect(r.determinant).toBeCloseTo(1e-11, 20);
    });

    it("still detects a badly scaled singular system", () => {
        const r = ss.solve({
            coefficients: [
                [1e-11, 2e-11],
                [2e-11, 4e-11],
            ],
            constants: [1, 2],
            variables: ["x", "y"],
        });
        expect(r.determinant).toBe(0);
        expect(Object.keys(r.values)).toHaveLength(0);
        expect(r.steps.join(" ")).toMatch(/infinitely many/i);
    });

    it("rejects a non-square matrix", () => {
        const r = ss.solve({
            coefficients: [
                [1, 2, 3],
                [4, 5, 6],
            ],
            constants: [1, 2],
            variables: ["x", "y"],
        });
        expect(r.steps[0]).toMatch(/invalid system/i);
    });
});
