import { describe, expect, it } from "vitest";
import {
    CONSTANTS,
    CONSTANT_DOMAINS,
    ELEMENTS,
    computeMolarMass,
    elementBySymbol,
    empiricalFormula,
    idealGas,
    matchesConstantQuery,
    matchesElementQuery,
    percentComposition,
    phFromHydrogen,
    phFromPoh,
    pohFromHydroxide,
    searchElements,
    solveDilution,
} from "../src/science/index.js";

describe("elements", () => {
    it("has 118 elements with unique numbers and symbols", () => {
        expect(ELEMENTS).toHaveLength(118);
        expect(new Set(ELEMENTS.map((element) => element.number)).size).toBe(118);
        expect(new Set(ELEMENTS.map((element) => element.symbol)).size).toBe(118);
        expect(ELEMENTS.map((element) => element.number).sort((a, b) => a - b)).toEqual(
            Array.from({ length: 118 }, (_, index) => index + 1),
        );
    });

    it("has valid fields for every element", () => {
        for (const element of ELEMENTS) {
            expect(element.name.length).toBeGreaterThan(0);
            expect(element.atomicMass).toBeGreaterThan(0);
            expect(element.group).toBeGreaterThanOrEqual(1);
            expect(element.group).toBeLessThanOrEqual(18);
            expect(element.period).toBeGreaterThanOrEqual(1);
            expect(element.period).toBeLessThanOrEqual(7);
            expect(["s", "p", "d", "f"]).toContain(element.block);
            expect(element.electronConfiguration.length).toBeGreaterThan(0);
            expect(["solid", "liquid", "gas", "unknown"]).toContain(element.phase);
            if (element.discovered !== null) {
                expect(element.discovered).toBeGreaterThan(0);
            }
        }
    });

    it("looks elements up and searches them", () => {
        expect(elementBySymbol("Fe")?.name).toBe("Iron");
        expect(elementBySymbol("Xx")).toBeUndefined();
        expect(searchElements("iron").map((element) => element.symbol)).toContain("Fe");
        expect(searchElements("")).toHaveLength(118);
        expect(matchesElementQuery(ELEMENTS[0]!, "hydrogen")).toBe(true);
        expect(matchesElementQuery(ELEMENTS[0]!, "noble gas")).toBe(false);
    });
});

describe("molar mass", () => {
    it("matches reference values", () => {
        expect(computeMolarMass("H2O").molarMass).toBeCloseTo(18.015, 2);
        expect(computeMolarMass("C6H12O6").molarMass).toBeCloseTo(180.156, 1);
        expect(computeMolarMass("Ca(OH)2").molarMass).toBeCloseTo(74.093, 2);
        expect(computeMolarMass("Fe2(SO4)3").molarMass).toBeCloseTo(399.858, 1);
        expect(computeMolarMass("(NH4)2SO4").molarMass).toBeCloseTo(132.134, 1);
    });

    it("counts nested groups and elements", () => {
        const calciumHydroxide = computeMolarMass("Ca(OH)2");
        const counts = new Map(
            calciumHydroxide.components.map((component) => [component.symbol, component.count]),
        );
        expect(counts.get("Ca")).toBe(1);
        expect(counts.get("O")).toBe(2);
        expect(counts.get("H")).toBe(2);
        expect(computeMolarMass("Fe2(SO4)3").components.find((c) => c.symbol === "O")?.count).toBe(
            12,
        );
    });

    it("reports unknown elements, bad counts and unbalanced parentheses", () => {
        expect(() => computeMolarMass("")).toThrow(/Enter a chemical formula/);
        expect(() => computeMolarMass("Xx2O")).toThrow(/Unknown element/);
        expect(() => computeMolarMass("H0O")).toThrow(/Invalid count/);
        expect(() => computeMolarMass("H2O$")).toThrow(/Unexpected/);
        expect(() => computeMolarMass("Ca(OH2")).toThrow(/Unbalanced parentheses/);
        expect(() => computeMolarMass("CaOH)2")).toThrow(/Unbalanced parentheses/);
        expect(() => computeMolarMass("()")).toThrow(/No elements found/);
    });
});

describe("constants", () => {
    it("has unique ids and valid values", () => {
        expect(CONSTANTS.length).toBeGreaterThan(20);
        expect(new Set(CONSTANTS.map((constant) => constant.id)).size).toBe(CONSTANTS.length);
        for (const constant of CONSTANTS) {
            expect(constant.symbol.length).toBeGreaterThan(0);
            expect(constant.unit.length).toBeGreaterThan(0);
            expect(Number.isFinite(constant.value)).toBe(true);
            expect(constant.uncertainty).toBeGreaterThanOrEqual(0);
            expect(CONSTANT_DOMAINS).toContain(constant.domain);
        }
    });

    it("covers every domain", () => {
        for (const domain of CONSTANT_DOMAINS) {
            expect(CONSTANTS.some((constant) => constant.domain === domain)).toBe(true);
        }
    });

    it("searches by name, symbol, unit and domain", () => {
        const planck = CONSTANTS.find((constant) => constant.id === "quantum.h")!;
        expect(matchesConstantQuery(planck, "planck")).toBe(true);
        expect(matchesConstantQuery(planck, "J·s")).toBe(true);
        expect(matchesConstantQuery(planck, "quantum")).toBe(true);
        expect(matchesConstantQuery(planck, "zzz")).toBe(false);
    });
});

describe("chemistry", () => {
    it("solves dilutions for the missing value", () => {
        expect(solveDilution({ c1: 2, v1: 0.5, c2: 0.1 }).v2).toBeCloseTo(10, 10);
        expect(solveDilution({ c1: 2, v1: 0.5, v2: 10 }).c2).toBeCloseTo(0.1, 10);
        expect(solveDilution({ c1: 2, c2: 0.1, v2: 10 }).v1).toBeCloseTo(0.5, 10);
        expect(solveDilution({ v1: 0.5, c2: 0.1, v2: 10 }).c1).toBeCloseTo(2, 10);
    });

    it("rejects invalid dilutions", () => {
        expect(() => solveDilution({ c1: 2, v1: 1 })).toThrow(/exactly three/);
        expect(() => solveDilution({ c1: 2, v1: 1, c2: 1, v2: 2 })).toThrow(/exactly three/);
        expect(() => solveDilution({ c1: 0, v1: 1, c2: 1 })).toThrow(/positive/);
        expect(() => solveDilution({ c1: -1, v1: 1, c2: 1 })).toThrow(/positive/);
    });

    it("solves the ideal gas law", () => {
        expect(idealGas({ p: 101.325, n: 1, t: 273.15 }).v).toBeCloseTo(22.414, 2);
        expect(idealGas({ p: 101.325, v: 22.414, t: 273.15 }).n).toBeCloseTo(1, 2);
        expect(idealGas({ p: 101.325, v: 22.414, n: 1 }).t).toBeCloseTo(273.15, 1);
        expect(idealGas({ v: 22.414, n: 1, t: 273.15 }).p).toBeCloseTo(101.325, 2);
        expect(() => idealGas({ p: 1, v: 1 })).toThrow(/exactly three/);
        expect(() => idealGas({ p: 1, v: 1, n: 0 })).toThrow(/positive/);
    });

    it("converts hydrogen and hydroxide concentrations", () => {
        expect(phFromHydrogen(0.1)).toBeCloseTo(1, 10);
        expect(phFromHydrogen(1e-7)).toBeCloseTo(7, 10);
        expect(pohFromHydroxide(0.01)).toBeCloseTo(2, 10);
        expect(phFromPoh(2)).toBeCloseTo(12, 10);
        expect(() => phFromHydrogen(0)).toThrow(/positive/);
        expect(() => pohFromHydroxide(-1)).toThrow(/positive/);
        expect(() => phFromPoh(Number.NaN)).toThrow(/must be a number/);
    });

    it("computes percent composition", () => {
        const shares = percentComposition("H2O");
        const bySymbol = new Map(shares.map((share) => [share.symbol, share.percent]));
        expect(bySymbol.get("H")).toBeCloseTo(11.19, 1);
        expect(bySymbol.get("O")).toBeCloseTo(88.81, 1);
        expect(shares.reduce((sum, share) => sum + share.percent, 0)).toBeCloseTo(100, 8);
        expect(() => percentComposition("Zz")).toThrow(/Unknown element/);
    });

    it("derives an empirical formula from masses", () => {
        const result = empiricalFormula([
            { symbol: "C", mass: 40 },
            { symbol: "H", mass: 6.7 },
            { symbol: "O", mass: 53.3 },
        ]);
        expect(result.formula).toBe("CH2O");
        expect(result.multiplier).toBe(1);
        expect(
            empiricalFormula([
                { symbol: "Fe", mass: 69.94 },
                { symbol: "O", mass: 30.06 },
            ]).formula,
        ).toBe("Fe2O3");
    });

    it("rejects invalid empirical formulas", () => {
        expect(() => empiricalFormula([])).toThrow(/at least one/);
        expect(() => empiricalFormula([{ symbol: "Xx", mass: 1 }])).toThrow(/Unknown element/);
        expect(() => empiricalFormula([{ symbol: "C", mass: 0 }])).toThrow(/positive/);
        expect(() => empiricalFormula([{ symbol: "C", mass: Number.NaN }])).toThrow(/positive/);
    });
});
