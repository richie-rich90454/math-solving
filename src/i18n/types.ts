export type Locale = "en" | "zh-Hans" | "zh-Hant" | "de" | "fr" | "es";

export const DEFAULT_LOCALE: Locale = "en";

/** English is the canonical, unprefixed locale; the rest get a path prefix. */
export const LOCALES: readonly Locale[] = ["en", "zh-Hans", "zh-Hant", "de", "fr", "es"];

/** Endonyms: a language picker always shows each language in its own script. */
export const LOCALE_LABELS: Record<Locale, string> = {
    en: "English",
    "zh-Hans": "简体中文",
    "zh-Hant": "繁體中文",
    de: "Deutsch",
    fr: "Français",
    es: "Español",
};

const LOCALE_BY_LOWER = new Map(LOCALES.map((locale) => [locale.toLowerCase(), locale]));

export function isLocale(value: unknown): value is Locale {
    // hasOwn, not `in`: "toString" or "constructor" must never pass as a locale.
    return typeof value === "string" && Object.hasOwn(LOCALE_LABELS, value);
}

/** Case-insensitive lookup used by the path prefix parser. */
export function localeFromSegment(segment: string): Locale | null {
    return LOCALE_BY_LOWER.get(segment.toLowerCase()) ?? null;
}

export function htmlLang(locale: Locale): string {
    if (locale === "zh-Hans") return "zh-Hans";
    if (locale === "zh-Hant") return "zh-Hant";
    return locale;
}

/** Maps a BCP 47 tag such as "de-AT" or "zh-TW" to a supported locale. */
export function localeFromLanguageTag(tag: string): Locale | null {
    const lower = tag.toLowerCase();
    if (lower.startsWith("zh")) {
        if (/hant|tw|hk|mo/.test(lower)) return "zh-Hant";
        return "zh-Hans";
    }
    const dash = lower.indexOf("-");
    const base = dash === -1 ? lower : lower.slice(0, dash);
    return LOCALE_BY_LOWER.get(base) ?? null;
}
