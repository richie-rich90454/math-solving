import type { Locale } from "./types.js";

export type Catalog = Record<string, string>;
export type CatalogModule = { default: Catalog };

// English is the source of truth and is always available synchronously, so the
// app renders translated text on the first paint without a loading flash.
const englishModules = import.meta.glob("./messages/*/en.ts", {
    eager: true,
}) as Record<string, CatalogModule>;

// Every locale/namespace pair, loaded on demand when the locale changes.
const localeModules = import.meta.glob("./messages/*/*.ts") as Record<
    string,
    () => Promise<CatalogModule>
>;

const NAMESPACE_PREFIX = "./messages/";

// Every key comes from the "./messages/<namespace>/<locale>.ts" glob, so the
// namespace is the segment between the prefix and the next slash.
function namespaceOf(path: string): string {
    const start = NAMESPACE_PREFIX.length;
    return path.slice(start, path.indexOf("/", start));
}

function modulePath(namespace: string, locale: Locale): string {
    return `./messages/${namespace}/${locale}.ts`;
}

export function namespaces(): string[] {
    return [...new Set(Object.keys(englishModules).map(namespaceOf))].sort();
}

/** English catalogs, merged and namespaced as `namespace.key`. */
export function englishMessages(): Catalog {
    const merged: Catalog = {};
    for (const [path, module] of Object.entries(englishModules)) {
        const namespace = namespaceOf(path);
        for (const [key, value] of Object.entries(module.default)) {
            merged[`${namespace}.${key}`] = value;
        }
    }
    return merged;
}

/** Loads every namespace of one locale, merged as `namespace.key`. */
export async function loadLocaleMessages(locale: Locale): Promise<Catalog> {
    const merged: Catalog = {};
    const jobs = namespaces().map(async (namespace) => {
        const load = localeModules[modulePath(namespace, locale)];
        if (!load) return;
        const module = await load();
        for (const [key, value] of Object.entries(module.default)) {
            merged[`${namespace}.${key}`] = value;
        }
    });
    await Promise.all(jobs);
    return merged;
}

/** True when a namespace file exists for the locale (used by the parity test). */
export function hasLocaleNamespace(namespace: string, locale: Locale): boolean {
    return modulePath(namespace, locale) in localeModules;
}
