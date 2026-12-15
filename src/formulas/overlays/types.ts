import type { Locale } from "../../i18n/types.js";

/** One variable of a formula: the meaning and/or unit can be overridden. */
export interface VariableOverlay {
    meaning?: string;
    unit?: string;
}

/**
 * A translation of the prose fields of a single formula. The LaTeX is never
 * translated: it is universal notation and stays identical in every locale.
 */
export interface FormulaOverlay {
    name?: string;
    description?: string;
    conditions?: string;
    /** Keyed by the variable symbol, which is unique inside a formula. */
    variables?: Record<string, VariableOverlay>;
}

/** Everything one locale contributes on top of the English catalog. */
export interface LocaleOverlay {
    /** Per-formula prose and variable translations, keyed by formula id. */
    formulas: Record<string, FormulaOverlay>;
    /** Shared glossary for recurring variable meanings, keyed by English meaning. */
    meanings: Record<string, string>;
    /** Shared glossary for units, keyed by English unit. Symbols may map to themselves. */
    units: Record<string, string>;
}

/** Overlays only exist for non-English locales; English is the source catalog. */
export type OverlayLocale = Exclude<Locale, "en">;
