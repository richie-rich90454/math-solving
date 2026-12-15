import type { Catalog } from "./messages.js";

export type TranslateParams = Record<string, string | number>;

const PLACEHOLDER = /\{(\w+)\}/g;

function interpolate(template: string, params: TranslateParams | undefined): string {
    if (!params) return template;
    return template.replace(PLACEHOLDER, (whole, name: string) => {
        const value = params[name];
        return value === undefined ? whole : String(value);
    });
}

/**
 * Looks a key up with an optional plural form: `key.one`, `key.other`, ...
 * chosen by Intl.PluralRules for the locale, falling back to the bare key.
 * Unknown keys return the key itself so a gap is visible, never silent.
 */
export function translate(
    messages: Catalog,
    key: string,
    params?: TranslateParams,
    pluralRules?: Intl.PluralRules,
): string {
    let template = messages[key];
    if (template === undefined && pluralRules && typeof params?.count === "number") {
        const category = pluralRules.select(params.count);
        template = messages[`${key}.${category}`] ?? messages[`${key}.other`];
    }
    if (template === undefined) return key;
    return interpolate(template, params);
}

export function formatNumber(
    locale: string,
    value: number,
    options?: Intl.NumberFormatOptions,
): string {
    try {
        return new Intl.NumberFormat(locale, options).format(value);
    } catch {
        return String(value);
    }
}

export function formatList(
    locale: string,
    items: string[],
    type: Intl.ListFormatType = "conjunction",
): string {
    try {
        return new Intl.ListFormat(locale, { type }).format(items);
    } catch {
        return items.join(", ");
    }
}

export function formatDate(
    locale: string,
    value: Date | number,
    options?: Intl.DateTimeFormatOptions,
): string {
    try {
        return new Intl.DateTimeFormat(locale, options).format(value);
    } catch {
        return new Date(value).toISOString().slice(0, 10);
    }
}
