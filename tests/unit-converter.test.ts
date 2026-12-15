import { describe, expect, it } from "vitest";
import enTools from "../src/i18n/messages/tools/en.js";
import deTools from "../src/i18n/messages/tools/de.js";
import esTools from "../src/i18n/messages/tools/es.js";
import frTools from "../src/i18n/messages/tools/fr.js";
import zhHansTools from "../src/i18n/messages/tools/zh-Hans.js";
import zhHantTools from "../src/i18n/messages/tools/zh-Hant.js";
import {
    UNIT_CATEGORIES,
    UNIT_SYSTEMS,
    convertMany,
    convertValue,
    evaluateUnitExpression,
    findUnit,
    fromBase,
    matchesUnitQuery,
    toBase,
} from "../src/tools/UnitConverter.js";

const allUnits = UNIT_CATEGORIES.flatMap((category) =>
    category.units.map((unit) => ({ category, unit })),
);

describe("unit converter model", () => {
    it("has unique unit ids across every category", () => {
        const ids = allUnits.map((entry) => entry.unit.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it("has at least 12 categories and 8 units per category", () => {
        expect(UNIT_CATEGORIES.length).toBeGreaterThanOrEqual(12);
        for (const category of UNIT_CATEGORIES) {
            expect(category.units.length).toBeGreaterThanOrEqual(8);
        }
    });

    it("has unique unit symbols inside every category", () => {
        for (const category of UNIT_CATEGORIES) {
            const symbols = category.units.map((unit) => unit.symbol);
            expect(new Set(symbols).size, category.id).toBe(symbols.length);
        }
    });

    it("only uses affine offsets for temperature", () => {
        for (const { category, unit } of allUnits) {
            if (category.id === "temperature") continue;
            expect(unit.offset).toBeUndefined();
        }
    });

    it("round-trips every unit through its base unit", () => {
        const value = 3.5;
        for (const { unit } of allUnits) {
            expect(fromBase(unit, toBase(unit, value)), unit.id).toBeCloseTo(value, 9);
        }
    });

    it("round-trips every unit against another unit of its category", () => {
        for (const category of UNIT_CATEGORIES) {
            const anchor = category.units[0]!;
            for (const unit of category.units) {
                const there = convertValue(category, unit.id, anchor.id, 7);
                const back = convertValue(category, anchor.id, unit.id, there);
                expect(back).toBeCloseTo(7, 8);
            }
        }
    });

    it("keeps a rational exact factor where one is representable", () => {
        const meter = findUnit(UNIT_CATEGORIES[0]!, "m")!;
        expect(meter.exact).toEqual({ num: 1, den: 1 });
        const inch = findUnit(UNIT_CATEGORIES[0]!, "in")!;
        expect(inch.exact).toEqual({ num: 127, den: 5000 });
    });

    it("has at least 8 units for every historical system", () => {
        for (const system of UNIT_SYSTEMS) {
            const count = allUnits.filter((entry) => entry.unit.system === system).length;
            expect(count, `${system} units`).toBeGreaterThanOrEqual(8);
        }
    });
});

describe("historical reference values", () => {
    const length = UNIT_CATEGORIES.find((category) => category.id === "length")!;
    const mass = UNIT_CATEGORIES.find((category) => category.id === "mass")!;

    it("converts 1 verst to 1066.8 m", () => {
        expect(convertValue(length, "ru-verst", "m", 1)).toBeCloseTo(1066.8, 9);
    });

    it("converts 1 sazhen to 2.1336 m", () => {
        expect(convertValue(length, "ru-sazhen", "m", 1)).toBeCloseTo(2.1336, 9);
    });

    it("converts 1 pood to 16.3804815 kg", () => {
        expect(convertValue(mass, "ru-pood", "kg", 1)).toBeCloseTo(16.3804815, 9);
    });

    it("converts 1 toise to 1.949036 m", () => {
        expect(convertValue(length, "fr-toise", "m", 1)).toBeCloseTo(1.949036, 9);
    });

    it("converts 1 Qing chi to 0.32 m", () => {
        expect(convertValue(length, "cn-chi", "m", 1)).toBeCloseTo(0.32, 12);
    });

    it("notes era variants in the unit metadata", () => {
        expect(findUnit(length, "cn-chi")!.era).toBe("Qing");
    });

    it("converts 1 mmHg to 133.322387415 Pa", () => {
        const pressure = UNIT_CATEGORIES.find((category) => category.id === "pressure")!;
        expect(convertValue(pressure, "mmhg", "pa", 1)).toBeCloseTo(133.322387415, 9);
        expect(convertValue(pressure, "mmhg", "atm", 760)).toBeCloseTo(1, 3);
    });
});

describe("conversion helpers", () => {
    const length = UNIT_CATEGORIES.find((category) => category.id === "length")!;

    it("converts a value into every unit of a category", () => {
        const rows = convertMany(length, "m", 2);
        expect(rows).toHaveLength(length.units.length);
        const km = rows.find((row) => row.unit.id === "km")!;
        expect(km.value).toBeCloseTo(0.002, 12);
    });

    it("filters converted units by id", () => {
        const rows = convertMany(length, "m", 1, ["m", "km", "in"]);
        expect(rows.map((row) => row.unit.id)).toEqual(["m", "km", "in"]);
    });

    it("matches units by name, symbol and alias", () => {
        const inch = findUnit(length, "in")!;
        expect(matchesUnitQuery(inch, "inch")).toBe(true);
        expect(matchesUnitQuery(inch, "in")).toBe(true);
        expect(matchesUnitQuery(inch, "inches")).toBe(true);
        expect(matchesUnitQuery(inch, "verst")).toBe(false);
    });

    it("keeps the legacy symbol based API working", () => {
        expect(convertValue(length, "m", "km", 2)).toBeCloseTo(0.002, 12);
    });

    it("adds quantities of one category and converts to the target", () => {
        const result = evaluateUnitExpression("5 km + 300 m in miles");
        const expected = convertValue(length, "km", "mi", 5) + convertValue(length, "m", "mi", 300);
        expect(result.value).toBeCloseTo(expected, 12);
        expect(result.target.id).toBe("mi");
        expect(result.steps.length).toBeGreaterThan(1);
        expect(result.steps.at(-1)).toMatch(/Total/);
    });

    it("subtracts terms and accepts a bare unit as one of it", () => {
        expect(evaluateUnitExpression("2 m - 50 cm in m").value).toBeCloseTo(1.5, 12);
        expect(evaluateUnitExpression("1 km + m in m").value).toBeCloseTo(1001, 12);
    });

    it("explains a mixed-category error", () => {
        expect(() => evaluateUnitExpression("1 km + 1 kg in m")).toThrow(/Cannot mix/);
    });

    it("rejects malformed expressions and unknown units", () => {
        expect(() => evaluateUnitExpression("5 km + 300 m")).toThrow(/in/);
        expect(() => evaluateUnitExpression("5 zz in m")).toThrow(/Unknown unit/);
    });
});

describe("unit name translations", () => {
    const catalogs: Record<string, Record<string, string>> = {
        en: enTools,
        de: deTools,
        es: esTools,
        fr: frTools,
        "zh-Hans": zhHansTools,
        "zh-Hant": zhHantTools,
    };

    it("has a translation for every unit id in every locale", () => {
        const ids = UNIT_CATEGORIES.flatMap((category) => category.units.map((unit) => unit.id));
        for (const [locale, catalog] of Object.entries(catalogs)) {
            for (const id of ids) {
                expect(catalog[`unit.${id}`], `${locale} unit.${id}`).toBeTruthy();
            }
        }
    });
});
