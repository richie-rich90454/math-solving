import { DEFAULT_LOCALE, isLocale, localeFromLanguageTag, type Locale } from "./types.js";

export const LOCALE_STORAGE_KEY = "kalveriel-locale";

export function readStoredLocale(): Locale | null {
    try {
        const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
        return isLocale(stored) ? stored : null;
    } catch {
        return null;
    }
}

export function writeStoredLocale(locale: Locale): void {
    try {
        localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
        // Storage can be unavailable in private modes; the choice still applies for this session.
    }
}

/** Browser language as a supported locale, English when nothing matches. */
export function detectBrowserLocale(
    languages: readonly string[] | undefined = typeof navigator === "undefined"
        ? undefined
        : navigator.languages?.length
          ? navigator.languages
          : [navigator.language],
): Locale {
    for (const tag of languages ?? []) {
        const locale = localeFromLanguageTag(tag);
        if (locale) return locale;
    }
    return DEFAULT_LOCALE;
}
