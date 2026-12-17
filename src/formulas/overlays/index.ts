import type { Locale } from "../../i18n/types.js";
import type { FormulaOverlay, LocaleOverlay, OverlayLocale } from "./types.js";
import { UNIT_TRANSLATIONS } from "./units.js";
import { MEANING_TRANSLATIONS } from "./meanings.js";
import { FORMULA_OVERLAYS } from "./formulas.js";

export type { FormulaOverlay, LocaleOverlay, OverlayLocale, VariableOverlay } from "./types.js";
export { WORD_UNITS } from "./units.js";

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

// Loaded on demand: the Formulas page ships one language's prose, not all five.
const dataModules = import.meta.glob("./data/*.ts") as Record<
    string,
    () => Promise<{ default: LocaleData }>
>;

const overlays = new Map<OverlayLocale, LocaleOverlay>();
const pending = new Map<OverlayLocale, Promise<LocaleOverlay>>();

function baseOverlay(locale: OverlayLocale): LocaleOverlay {
    return {
        formulas: { ...FORMULA_OVERLAYS[locale] },
        meanings: { ...MEANING_TRANSLATIONS[locale] },
        units: { ...UNIT_TRANSLATIONS[locale] },
    };
}

/** Loads and merges every translation fragment for a locale, once. */
export function loadOverlays(locale: OverlayLocale): Promise<LocaleOverlay> {
    const loaded = overlays.get(locale);
    if (loaded) return Promise.resolve(loaded);
    const inFlight = pending.get(locale);
    if (inFlight) return inFlight;
    const job = (async () => {
        const overlay = baseOverlay(locale);
        const paths = Object.keys(dataModules)
            .filter((path) => path.endsWith(`-${locale}.ts`))
            .sort();
        const modules = await Promise.all(paths.map((path) => dataModules[path]!()));
        // Deterministic order so a later file cannot depend on glob ordering.
        for (const module of modules) {
            const data = module.default;
            if (!data || data.locale !== locale) continue;
            Object.assign(overlay.formulas, data.formulas);
            Object.assign(overlay.meanings, data.meanings);
            Object.assign(overlay.units, data.units);
        }
        overlays.set(locale, overlay);
        pending.delete(locale);
        return overlay;
    })();
    pending.set(locale, job);
    return job;
}

export function overlayFor(locale: Locale): LocaleOverlay | undefined {
    return locale === "en" ? undefined : overlays.get(locale);
}
