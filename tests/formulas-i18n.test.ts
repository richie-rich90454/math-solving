import { describe, expect, it } from "vitest";
import { FORMULAS, getFormula } from "../src/formulas/index.js";
import { localizeFormula } from "../src/formulas/i18n.js";
import { LOCALE_OVERLAYS, WORD_UNITS } from "../src/formulas/overlays/index.js";
import type { Locale } from "../src/i18n/types.js";

const LOCALES: Locale[] = ["zh-Hans", "zh-Hant", "de", "fr", "es"];
const FORMULA_IDS = new Set(FORMULAS.map((formula) => formula.id));
const WORD_UNIT_SET = new Set<string>(WORD_UNITS);

describe("formula content translations", () => {
    it("references only known formula ids and variable symbols", () => {
        for (const locale of LOCALES) {
            for (const [id, overlay] of Object.entries(LOCALE_OVERLAYS[locale].formulas)) {
                expect(FORMULA_IDS.has(id), `${locale}: unknown formula ${id}`).toBe(true);
                const formula = getFormula(id);
                const symbols = new Set(formula?.variables.map((variable) => variable.symbol));
                for (const symbol of Object.keys(overlay.variables ?? {})) {
                    expect(symbols.has(symbol), `${locale}: ${id} has no variable ${symbol}`).toBe(
                        true,
                    );
                }
            }
        }
    });

    it("never stores an empty translation", () => {
        for (const locale of LOCALES) {
            const overlay = LOCALE_OVERLAYS[locale];
            for (const [id, entry] of Object.entries(overlay.formulas)) {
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
            for (const [key, value] of Object.entries(overlay.meanings)) {
                expect(value.trim().length, `${locale}: meaning ${key}`).toBeGreaterThan(0);
            }
            for (const [key, value] of Object.entries(overlay.units)) {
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
