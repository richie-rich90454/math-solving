import { describe, it, expect } from "vitest";
import { TriangleSolver } from "../src/tools/TriangleSolver.js";

const ts = new TriangleSolver();

describe("TriangleSolver - SSS", () => {
    it("3-4-5 right triangle", () => {
        const r = ts.solve({ sideA: 3, sideB: 4, sideC: 5 });
        expect(r.error).toBeUndefined();
        expect(r.angleC).toBeCloseTo(90, 4);
        expect(r.angleA).toBeCloseTo(36.8699, 3);
        expect(r.angleB).toBeCloseTo(53.1301, 3);
        expect(r.area).toBeCloseTo(6, 6);
    });
    it("equilateral", () => {
        const r = ts.solve({ sideA: 2, sideB: 2, sideC: 2 });
        expect(r.angleA).toBeCloseTo(60, 6);
        expect(r.angleB).toBeCloseTo(60, 6);
        expect(r.angleC).toBeCloseTo(60, 6);
        expect(r.area).toBeCloseTo(Math.sqrt(3), 6);
    });
    it("rejects triangle inequality violations", () => {
        expect(ts.solve({ sideA: 1, sideB: 1, sideC: 3 }).error).toMatch(/do not form a triangle/i);
    });
    it("keeps a tiny equilateral triangle valid", () => {
        const r = ts.solve({ sideA: 1e-12, sideB: 1e-12, sideC: 1e-12 });
        expect(r.error).toBeUndefined();
        expect(r.angleA).toBeCloseTo(60, 6);
    });
});

describe("TriangleSolver - SAS", () => {
    it("two sides and included angle", () => {
        const r = ts.solve({ sideA: 3, sideB: 4, angleC: 90 });
        expect(r.error).toBeUndefined();
        expect(r.sideC).toBeCloseTo(5, 6);
        expect(r.area).toBeCloseTo(6, 6);
    });
});

describe("TriangleSolver - ASA and AAS", () => {
    it("two angles and a side", () => {
        const r = ts.solve({ angleA: 60, angleB: 60, sideA: 10 });
        expect(r.error).toBeUndefined();
        expect(r.angleC).toBeCloseTo(60, 6);
        expect(r.sideB).toBeCloseTo(10, 6);
        expect(r.sideC).toBeCloseTo(10, 6);
    });
    it("completes the third angle", () => {
        const r = ts.solve({ angleA: 50, angleB: 60, sideC: 7 });
        expect(r.error).toBeUndefined();
        expect(r.angleC).toBeCloseTo(70, 6);
    });
});

describe("TriangleSolver - SSA", () => {
    it("reports the ambiguous case as a second solution", () => {
        const r = ts.solve({ sideA: 10, sideB: 15, angleA: 30 });
        expect(r.error).toBeUndefined();
        expect(r.alternate).toBeDefined();
        expect(r.alternate!.angleB).toBeCloseTo(131.41, 1);
        expect(r.alternate!.angleC).toBeCloseTo(18.59, 1);
        expect(r.alternate!.sideC).toBeGreaterThan(0);
    });
    it("rejects impossible sine", () => {
        const r = ts.solve({ sideA: 2, sideB: 10, angleA: 30 });
        expect(r.error).toBeDefined();
    });
    it("rejects an SSA case with no triangle when the given angle is obtuse", () => {
        const r = ts.solve({ sideA: 10, sideB: 12, angleA: 150 });
        expect(r.error).toBeDefined();
        expect(r.angleC).toBe(0);
    });
});

describe("TriangleSolver - validation", () => {
    it("rejects angles alone", () => {
        expect(ts.solve({ angleA: 50, angleB: 60, angleC: 70 }).error).toMatch(
            /at least one side/i,
        );
    });
    it("rejects too little information", () => {
        expect(ts.solve({ sideA: 5 }).error).toMatch(/not enough information/i);
    });
    it("rejects invalid angles", () => {
        expect(ts.solve({ angleA: 200, sideA: 1 }).error).toMatch(/between 0 and 180/i);
    });
    it("rejects angles that do not sum to 180", () => {
        expect(ts.solve({ angleA: 90, angleB: 90, angleC: 90, sideA: 1 }).error).toMatch(/180/);
    });
    it("rejects negative sides", () => {
        expect(ts.solve({ sideA: -1, sideB: 2, sideC: 2 }).error).toMatch(/positive/i);
    });
});
