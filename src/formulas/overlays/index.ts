import type { Locale } from "../../i18n/types.js";
import type { FormulaOverlay, LocaleOverlay, OverlayLocale } from "./types.js";
import { UNIT_TRANSLATIONS } from "./units.js";
import { MEANING_TRANSLATIONS } from "./meanings.js";
import { FORMULA_OVERLAYS } from "./formulas.js";

export type { FormulaOverlay, LocaleOverlay, OverlayLocale, VariableOverlay } from "./types.js";
export { WORD_UNITS } from "./units.js";

const OVERLAY_LOCALES: readonly OverlayLocale[] = ["zh-Hans", "zh-Hant", "de", "fr", "es"];

/**
 * A translation fragment. Translation work is split by formula category and
 * locale into separate files under ./data/, each merged here automatically, so
 * no two contributors ever edit the same file.
 */
export interface LocaleData {
    locale: OverlayLocale;
    formulas?: Record<string, FormulaOverlay>;
    meanings?: Record<string, string>;
    units?: Record<string, string>;
}

const dataModules = import.meta.glob("./data/*.ts", { eager: true }) as Record<
    string,
    { default: LocaleData }
>;

function buildOverlays(): Record<OverlayLocale, LocaleOverlay> {
    const overlays = Object.fromEntries(
        OVERLAY_LOCALES.map((locale) => [
            locale,
            {
                formulas: { ...FORMULA_OVERLAYS[locale] },
                meanings: { ...MEANING_TRANSLATIONS[locale] },
                units: { ...UNIT_TRANSLATIONS[locale] },
            } satisfies LocaleOverlay,
        ]),
    ) as Record<OverlayLocale, LocaleOverlay>;
    // Deterministic order so a later file cannot depend on glob ordering.
    for (const path of Object.keys(dataModules).sort()) {
        const data = dataModules[path]?.default;
        if (!data || !(data.locale in overlays)) continue;
        const target = overlays[data.locale];
        Object.assign(target.formulas, data.formulas);
        Object.assign(target.meanings, data.meanings);
        Object.assign(target.units, data.units);
    }
    return overlays;
}

/** All non-English overlays, assembled from the per-concern and per-category modules. */
export const LOCALE_OVERLAYS: Record<OverlayLocale, LocaleOverlay> = buildOverlays();

export function overlayFor(locale: Locale): LocaleOverlay | undefined {
    return locale === "en" ? undefined : LOCALE_OVERLAYS[locale];
}
