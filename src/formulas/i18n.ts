import type { Locale } from "../i18n/types.js";
import type { Formula, FormulaVariable } from "./types.js";
import { FORMULAS } from "./index.js";
import { WORD_UNITS } from "./overlays/units.js";
import { overlayFor } from "./overlays/index.js";
import type { FormulaOverlay, LocaleOverlay } from "./overlays/types.js";

export interface LocalizedVariable extends FormulaVariable {
    /** True when an overlay or the shared glossary supplied the meaning. */
    translatedMeaning: boolean;
    /** True when the unit is a symbol (universal) or has an explicit translation. */
    translatedUnit: boolean;
}

export interface FormulaTranslationFlags {
    name: boolean;
    description: boolean;
    conditions: boolean;
    meanings: number;
    units: number;
}

export interface LocalizedFormula extends Omit<Formula, "variables"> {
    variables: LocalizedVariable[];
    translation: FormulaTranslationFlags;
}

const WORD_UNIT_SET = new Set<string>(WORD_UNITS);

function formulaOverlay(
    overlay: LocaleOverlay | undefined,
    id: string,
): FormulaOverlay | undefined {
    return overlay?.formulas[id];
}

function localizeVariable(
    variable: FormulaVariable,
    overlay: LocaleOverlay | undefined,
    formula: FormulaOverlay | undefined,
): LocalizedVariable {
    const own = formula?.variables?.[variable.symbol];
    const meaning = own?.meaning ?? overlay?.meanings[variable.meaning];
    const unit = own?.unit ?? overlay?.units[variable.unit];
    const wordUnit = WORD_UNIT_SET.has(variable.unit);
    return {
        ...variable,
        meaning: meaning ?? variable.meaning,
        unit: unit ?? variable.unit,
        translatedMeaning: meaning !== undefined,
        translatedUnit: !wordUnit || unit !== undefined,
    };
}

/**
 * Translates the prose fields of a formula for a locale. LaTeX is untouched.
 * Every field falls back to English when no overlay exists, so the page never
 * shows a gap while the overlay corpus grows.
 */
export function localizeFormula(formula: Formula, locale: Locale): LocalizedFormula {
    const overlay = overlayFor(locale);
    const own = formulaOverlay(overlay, formula.id);
    const variables = formula.variables.map((variable) => localizeVariable(variable, overlay, own));
    return {
        ...formula,
        name: own?.name ?? formula.name,
        description: own?.description ?? formula.description,
        conditions: own?.conditions ?? formula.conditions,
        variables,
        translation: {
            name: own?.name !== undefined,
            description: own?.description !== undefined,
            conditions: own?.conditions !== undefined,
            meanings: variables.filter((variable) => variable.translatedMeaning).length,
            units: variables.filter((variable) => variable.translatedUnit).length,
        },
    };
}

export interface FormulaTranslationCoverage {
    formulas: number;
    names: number;
    descriptions: number;
    conditions: number;
    variables: number;
    meanings: number;
    units: number;
}

/**
 * How many fields have a translation for a locale. English is the source
 * catalog and therefore counts as fully covered.
 */
export function formulaTranslationCoverage(locale: Locale): FormulaTranslationCoverage {
    const variables = FORMULAS.reduce((sum, formula) => sum + formula.variables.length, 0);
    if (locale === "en") {
        return {
            formulas: FORMULAS.length,
            names: FORMULAS.length,
            descriptions: FORMULAS.length,
            conditions: FORMULAS.length,
            variables,
            meanings: variables,
            units: variables,
        };
    }
    const coverage: FormulaTranslationCoverage = {
        formulas: FORMULAS.length,
        names: 0,
        descriptions: 0,
        conditions: 0,
        variables,
        meanings: 0,
        units: 0,
    };
    for (const formula of FORMULAS) {
        const localized = localizeFormula(formula, locale);
        if (localized.translation.name) coverage.names++;
        if (localized.translation.description) coverage.descriptions++;
        if (localized.translation.conditions) coverage.conditions++;
        coverage.meanings += localized.translation.meanings;
        coverage.units += localized.translation.units;
    }
    return coverage;
}
