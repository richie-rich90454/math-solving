import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { TriangleSolver } from "../src/tools/TriangleSolver.js";
import type { TriangleInput, TriangleSolution } from "../src/types/index.js";

const ts = new TriangleSolver();

const relative = (actual: number, expected: number): void => {
    if (expected === 0) {
        expect(actual).toBe(0);
        return;
    }
    expect(Math.abs(actual - expected) / Math.abs(expected)).toBeLessThan(1e-9);
};

const compare = (actual: TriangleSolution, expected: TriangleSolution, label: string): void => {
    expect(actual.steps, `${label} steps`).toEqual(expected.steps);
    expect(actual.error, `${label} error`).toBe(expected.error);
    relative(actual.sideA, expected.sideA);
    relative(actual.sideB, expected.sideB);
    relative(actual.sideC, expected.sideC);
    relative(actual.angleA, expected.angleA);
    relative(actual.angleB, expected.angleB);
    relative(actual.angleC, expected.angleC);
    relative(actual.area, expected.area);
    expect(actual.alternate === undefined).toBe(expected.alternate === undefined);
    if (actual.alternate && expected.alternate) {
        compare(
            actual.alternate as TriangleSolution,
            expected.alternate as TriangleSolution,
            `${label} alternate`,
        );
    }
};

describe("TriangleSolver - parity corpus", () => {
    const corpus = JSON.parse(
        readFileSync("tests/fixtures/triangle-corpus.json", "utf8"),
    ) as Array<{ input: TriangleInput; output: TriangleSolution }>;

    it("records the pre-rewrite behavior for every case", () => {
        expect(corpus.length).toBeGreaterThan(15);
    });

    corpus.forEach((entry, index) => {
        it(`case ${index + 1}: ${JSON.stringify(entry.input)}`, () => {
            compare(ts.solve(entry.input), entry.output, `case ${index + 1}`);
        });
    });
});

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

    const sasCorpus: TriangleInput[] = [
        { sideA: 3, sideB: 4, angleC: 90 },
        { sideA: 5, sideB: 7, angleC: 60 },
        { sideA: 4, sideB: 5, angleC: 120 },
        { sideA: 5, sideB: 3, angleC: 30 },
        { sideA: 7, sideB: 2, angleC: 150 },
    ];

    sasCorpus.forEach((input) => {
        it(`matches the SSS solution for ${JSON.stringify(input)}`, () => {
            const sas = ts.solve(input);
            expect(sas.error).toBeUndefined();
            expect(sas.angleA + sas.angleB + sas.angleC).toBeCloseTo(180, 9);
            const sss = ts.solve({ sideA: sas.sideA, sideB: sas.sideB, sideC: sas.sideC });
            expect(sss.error).toBeUndefined();
            expect(sas.angleA).toBeCloseTo(sss.angleA, 6);
            expect(sas.angleB).toBeCloseTo(sss.angleB, 6);
            expect(sas.angleC).toBeCloseTo(sss.angleC, 6);
            expect(sas.area).toBeCloseTo(sss.area, 6);
        });
    });

    it("keeps an obtuse angle next to a short given side", () => {
        const r = ts.solve({ sideA: 5, sideB: 3, angleC: 30 });
        expect(r.angleA).toBeCloseTo(118.0152, 3);
        expect(r.angleB).toBeCloseTo(31.9848, 3);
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
