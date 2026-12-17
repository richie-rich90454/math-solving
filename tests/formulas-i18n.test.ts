import { beforeAll, describe, expect, it, vi } from "vitest";
import { FORMULAS, getFormula } from "../src/formulas/index.js";
import { formulaTranslationCoverage, localizeFormula } from "../src/formulas/i18n.js";
import {
    loadOverlays,
    overlayFor,
    WORD_UNITS,
    type LocaleOverlay,
    type OverlayLocale,
} from "../src/formulas/overlays/index.js";

const LOCALES: OverlayLocale[] = ["zh-Hans", "zh-Hant", "de", "fr", "es"];
const FORMULA_IDS = new Set(FORMULAS.map((formula) => formula.id));
const WORD_UNIT_SET = new Set<string>(WORD_UNITS);

function overlay(locale: OverlayLocale): LocaleOverlay {
    const loaded = overlayFor(locale);
    if (!loaded) throw new Error(`Overlay for ${locale} was not loaded.`);
    return loaded;
}

beforeAll(async () => {
    await Promise.all(LOCALES.map((locale) => loadOverlays(locale)));
});

describe("formula content translations", () => {
    it("references only known formula ids and variable symbols", () => {
        for (const locale of LOCALES) {
            for (const [id, entry] of Object.entries(overlay(locale).formulas)) {
                expect(FORMULA_IDS.has(id), `${locale}: unknown formula ${id}`).toBe(true);
                const formula = getFormula(id);
                const symbols = new Set(formula?.variables.map((variable) => variable.symbol));
                for (const symbol of Object.keys(entry.variables ?? {})) {
                    expect(symbols.has(symbol), `${locale}: ${id} has no variable ${symbol}`).toBe(
                        true,
                    );
                }
            }
        }
    });

    it("never stores an empty translation", () => {
        for (const locale of LOCALES) {
            const loaded = overlay(locale);
            for (const [id, entry] of Object.entries(loaded.formulas)) {
                for (const field of [entry.name, entry.description, entry.conditions]) {
                    if (field !== undefined)
                        expect(field.trim().length, `${locale}: ${id}`).toBeGreaterThan(0);
                }
                for (const [symbol, variable] of Object.entries(entry.variables ?? {})) {
                    for (const field of [variable.meaning, variable.unit]) {
                        if (field !== undefined) {
                            expect(
                                field.trim().length,
                                `${locale}: ${id} ${symbol}`,
                            ).toBeGreaterThan(0);
                        }
                    }
                }
            }
            for (const [key, value] of Object.entries(loaded.meanings)) {
                expect(value.trim().length, `${locale}: meaning ${key}`).toBeGreaterThan(0);
            }
            for (const [key, value] of Object.entries(loaded.units)) {
                expect(value.trim().length, `${locale}: unit ${key}`).toBeGreaterThan(0);
            }
        }
    });

    it("keeps every LaTeX equation universal", () => {
        for (const formula of FORMULAS) {
            for (const locale of LOCALES) {
                expect(localizeFormula(formula, locale).latex).toBe(formula.latex);
            }
        }
    });

    it("falls back to English when a formula has no overlay", () => {
        const formula = getFormula("math.algebra.binomial-square") ?? FORMULAS[0]!;
        const localized = localizeFormula(formula, "de");
        expect(localized.name.length).toBeGreaterThan(0);
        expect(localized.description.length).toBeGreaterThan(0);
        expect(localized.variables).toHaveLength(formula.variables.length);
    });

    it("keeps the English catalog unchanged for the en locale", () => {
        const formula = getFormula("math.algebra.quadratic")!;
        const localized = localizeFormula(formula, "en");
        expect(localized.name).toBe(formula.name);
        expect(localized.description).toBe(formula.description);
        expect(localized.conditions).toBe(formula.conditions);
        expect(localized.variables.map((variable) => variable.meaning)).toEqual(
            formula.variables.map((variable) => variable.meaning),
        );
        expect(localized.translation).toEqual({
            name: false,
            description: false,
            conditions: false,
            meanings: 0,
            units: formula.variables.filter((variable) => !WORD_UNIT_SET.has(variable.unit)).length,
        });
    });

    it("translates the showcase formulas", () => {
        const quadratic = getFormula("math.algebra.quadratic");
        expect(quadratic).toBeDefined();
        expect(localizeFormula(quadratic!, "de").name).toBe("Quadratische Lösungsformel");
        expect(localizeFormula(quadratic!, "fr").description).toBe(
            "Racines d'une équation du second degré.",
        );
        expect(localizeFormula(quadratic!, "zh-Hans").variables[0]?.meaning).toBe("二次项系数");
    });

    it("translates every word unit", () => {
        for (const locale of LOCALES) {
            for (const formula of FORMULAS) {
                const localized = localizeFormula(formula, locale);
                localized.variables.forEach((variable, index) => {
                    if (!WORD_UNIT_SET.has(formula.variables[index]!.unit)) return;
                    expect(
                        variable.translatedUnit,
                        `${locale}: ${formula.id} unit ${variable.unit}`,
                    ).toBe(true);
                });
            }
        }
    });

    it("resolves every unit to non-empty text", () => {
        for (const locale of LOCALES) {
            for (const formula of FORMULAS) {
                for (const variable of localizeFormula(formula, locale).variables) {
                    expect(variable.unit.trim().length, `${locale}: ${formula.id}`).toBeGreaterThan(
                        0,
                    );
                }
            }
        }
    });

    it("translates every formula field into every locale", () => {
        const missing = { names: 0, descriptions: 0, conditions: 0, meanings: 0, units: 0 };
        for (const locale of LOCALES) {
            for (const formula of FORMULAS) {
                const localized = localizeFormula(formula, locale);
                if (!localized.translation.name) missing.names++;
                if (!localized.translation.description) missing.descriptions++;
                if (!localized.translation.conditions) missing.conditions++;
                for (const variable of localized.variables) {
                    if (!variable.translatedMeaning) missing.meanings++;
                    if (!variable.translatedUnit) missing.units++;
                }
            }
        }
        expect(missing).toEqual({
            names: 0,
            descriptions: 0,
            conditions: 0,
            meanings: 0,
            units: 0,
        });
    });
});

describe("formulaTranslationCoverage", () => {
    it("counts English as fully covered", () => {
        const variables = FORMULAS.reduce((sum, formula) => sum + formula.variables.length, 0);
        expect(formulaTranslationCoverage("en")).toEqual({
            formulas: FORMULAS.length,
            names: FORMULAS.length,
            descriptions: FORMULAS.length,
            conditions: FORMULAS.length,
            variables,
            meanings: variables,
            units: variables,
        });
    });

    it("matches the per-formula translation flags for each locale", () => {
        for (const locale of LOCALES) {
            const expected = {
                formulas: FORMULAS.length,
                names: 0,
                descriptions: 0,
                conditions: 0,
                variables: 0,
                meanings: 0,
                units: 0,
            };
            for (const formula of FORMULAS) {
                const localized = localizeFormula(formula, locale);
                expected.variables += formula.variables.length;
                if (localized.translation.name) expected.names++;
                if (localized.translation.description) expected.descriptions++;
                if (localized.translation.conditions) expected.conditions++;
                expected.meanings += localized.translation.meanings;
                expected.units += localized.translation.units;
            }
            expect(formulaTranslationCoverage(locale), locale).toEqual(expected);
        }
    });

    it("counts only translated fields when an overlay is incomplete", async () => {
        vi.resetModules();
        vi.doMock("../src/formulas/overlays/index.js", async (importOriginal) => {
            const actual =
                await importOriginal<typeof import("../src/formulas/overlays/index.js")>();
            return {
                ...actual,
                overlayFor: () => ({ formulas: {}, meanings: {}, units: {} }),
            };
        });
        try {
            const { formulaTranslationCoverage: coverage } =
                await import("../src/formulas/i18n.js");
            const result = coverage("de");
            expect(result.names).toBe(0);
            expect(result.descriptions).toBe(0);
            expect(result.conditions).toBe(0);
            expect(result.meanings).toBe(0);
            expect(result.units).toBeLessThan(result.variables);
        } finally {
            vi.doUnmock("../src/formulas/overlays/index.js");
            vi.resetModules();
        }
    });
});

describe("overlay assembly", () => {
    it("loads each locale once and shares an in-flight load", async () => {
        vi.resetModules();
        const overlays = await import("../src/formulas/overlays/index.js");
        const [first, second] = await Promise.all([
            overlays.loadOverlays("de"),
            overlays.loadOverlays("de"),
        ]);
        expect(second).toBe(first);
        expect(await overlays.loadOverlays("de")).toBe(first);
    });

    it("skips a data module without a payload", async () => {
        vi.resetModules();
        vi.doMock("../src/formulas/overlays/data/statistics-de.ts", () => ({ default: undefined }));
        try {
            const overlays = await import("../src/formulas/overlays/index.js");
            const loaded = await overlays.loadOverlays("de");
            expect(Object.keys(loaded.formulas).length).toBeGreaterThan(0);
        } finally {
            vi.doUnmock("../src/formulas/overlays/data/statistics-de.ts");
            vi.resetModules();
        }
    });

    it("skips a data module for an unknown locale", async () => {
        vi.resetModules();
        vi.doMock("../src/formulas/overlays/data/statistics-de.ts", () => ({
            default: { locale: "en", meanings: { "Arbitrary meaning": "ignored" } },
        }));
        try {
            const overlays = await import("../src/formulas/overlays/index.js");
            const loaded = await overlays.loadOverlays("de");
            expect(loaded.meanings["Arbitrary meaning"]).toBeUndefined();
        } finally {
            vi.doUnmock("../src/formulas/overlays/data/statistics-de.ts");
            vi.resetModules();
        }
    });
});
