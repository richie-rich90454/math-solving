import { describe, expect, it } from "vitest";
import {
    BASE_URL,
    buildSitemap,
    LOCALES,
    sitemapEntries,
    validatePages,
} from "../scripts/generate-sitemap.mjs";

const page = {
    slug: "long-division",
    title: "x".repeat(50),
    description: "y".repeat(150),
    examples: [{}, {}],
    faq: [{}, {}, {}],
    updated: "2025-01-02",
};

describe("generate-sitemap", () => {
    it("lists the home and content pages of every locale but no app routes", () => {
        const entries = sitemapEntries([page]);
        const locs = entries.map((entry) => entry.loc);
        expect(locs).toEqual([
            ...LOCALES.map((locale) => `${BASE_URL}${locale === "en" ? "" : `${locale}/`}`),
            ...LOCALES.map(
                (locale) => `${BASE_URL}${locale === "en" ? "" : `${locale}/`}${page.slug}/`,
            ),
        ]);
        for (const route of ["/solve", "/graph", "/settings", "/tools"]) {
            expect(locs.some((loc) => loc.endsWith(route))).toBe(false);
        }
    });

    it("uses the newest updated date for the home entries", () => {
        const entries = sitemapEntries([page, { ...page, slug: "other", updated: "2025-03-04" }]);
        expect(entries[0]?.lastmod).toBe("2025-03-04");
    });

    it("builds a valid urlset document", () => {
        const xml = buildSitemap([page]);
        expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
        expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
        expect(xml).toContain(`<loc>${BASE_URL}de/${page.slug}/</loc>`);
        expect(xml.trimEnd().endsWith("</urlset>")).toBe(true);
    });

    it("validates the SEO fields", () => {
        expect(validatePages([page])).toEqual([]);
        expect(validatePages([{ ...page, title: "short" }])[0]).toContain("title is 5 chars");
        expect(validatePages([{ ...page, slug: "Bad Slug" }])[0]).toContain("slug must be");
        expect(validatePages([page, page])[0]).toContain("duplicate slug");
        expect(validatePages([{ ...page, updated: "today" }])[0]).toContain("ISO date");
    });
});
