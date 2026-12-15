import { describe, it, expect } from "vitest";
import { LOCALES } from "../src/i18n/types.js";

type Catalog = Record<string, string>;
type CatalogModule = { default: Catalog };

const modules = import.meta.glob("../src/i18n/messages/*/*.ts", { eager: true }) as Record<
    string,
    CatalogModule
>;

const placeholders = (value: string): string[] =>
    [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1] ?? "").sort();

describe("message catalogs", () => {
    const byNamespace = new Map<string, Map<string, Catalog>>();
    for (const [path, module] of Object.entries(modules)) {
        const match = /messages\/([^/]+)\/([^/]+)\.ts$/.exec(path);
        if (!match) continue;
        const [, namespace, locale] = match as unknown as [string, string, string];
        if (!byNamespace.has(namespace)) byNamespace.set(namespace, new Map());
        byNamespace.get(namespace)!.set(locale, module.default);
    }

    it("has at least one namespace", () => {
        expect(byNamespace.size).toBeGreaterThan(0);
    });

    for (const [namespace, locales] of byNamespace) {
        const english = locales.get("en");

        it(`${namespace}: English exists and is non-empty`, () => {
            expect(english).toBeDefined();
            expect(Object.keys(english ?? {}).length).toBeGreaterThan(0);
        });

        for (const locale of LOCALES) {
            if (locale === "en") continue;
            it(`${namespace}: ${locale} translates every English key`, () => {
                const catalog = locales.get(locale);
                expect(catalog, `missing ${namespace}/${locale}.ts`).toBeDefined();
                const missing = Object.keys(english ?? {}).filter((key) => !catalog?.[key]);
                expect(missing).toEqual([]);
                const extra = Object.keys(catalog ?? {}).filter((key) => !(english ?? {})[key]);
                expect(extra).toEqual([]);
            });

            it(`${namespace}: ${locale} keeps every placeholder`, () => {
                const catalog = locales.get(locale) ?? {};
                for (const [key, value] of Object.entries(english ?? {})) {
                    const translated = catalog[key];
                    if (translated === undefined) continue;
                    expect(placeholders(translated), `${namespace}.${key}`).toEqual(
                        placeholders(value),
                    );
                }
            });
        }
    }
});
