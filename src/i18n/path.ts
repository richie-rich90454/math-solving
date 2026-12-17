import { DEFAULT_LOCALE, localeFromSegment, type Locale } from "./types.js";

export interface LocalePath {
    locale: Locale;
    path: string;
}

/**
 * Splits a site-relative path into its locale prefix and the app path.
 * English is unprefixed: "/solve"; every other locale is "/de/solve".
 * "/de" alone maps to the app root ("/").
 */
export function splitLocalePath(path: string): LocalePath {
    const normalized = path.startsWith("/") ? path : `/${path}`;
    const [first, ...rest] = normalized.split("/").filter(Boolean);
    const locale = first ? localeFromSegment(first) : null;
    if (!locale) return { locale: DEFAULT_LOCALE, path: normalized === "/" ? "/" : normalized };
    const remainder = rest.join("/");
    return { locale, path: remainder ? `/${remainder}` : "/" };
}

/** Prefixes an app path with the locale segment (none for English). */
export function localePath(locale: Locale, path: string): string {
    const clean = path.startsWith("/") ? path : `/${path}`;
    if (locale === DEFAULT_LOCALE) return clean;
    return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** The locale segment of a site-relative path, or null when there is none. */
export function localePrefix(path: string): Locale | null {
    const first = path.split("?")[0]?.split("/").filter(Boolean)[0];
    return first ? localeFromSegment(first) : null;
}
