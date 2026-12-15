// Generates public/sitemap.xml from the content pages in src/content/pages.json
// and validates the SEO fields while it is there.
// shortcut: assumes pages.json stays the single source of content routes; update this if content moves.
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const BASE_URL = "https://richie-rich90454.github.io/math-solving/";
// Kept in sync with src/i18n/types.ts (this script cannot import TypeScript).
export const LOCALES = ["en", "zh-Hans", "zh-Hant", "de", "fr", "es"];
const root = new URL("../", import.meta.url);

export function validatePages(pages) {
    const errors = [];
    const slugs = new Set();
    for (const page of pages) {
        const where = page.slug ?? "(missing slug)";
        if (!/^[a-z0-9-]+$/.test(page.slug ?? "")) errors.push(`${where}: slug must be kebab-case`);
        if (slugs.has(page.slug)) errors.push(`${where}: duplicate slug`);
        slugs.add(page.slug);
        if (page.title.length < 50 || page.title.length > 60) {
            errors.push(`${where}: title is ${page.title.length} chars (need 50-60)`);
        }
        if (page.description.length < 150 || page.description.length > 160) {
            errors.push(`${where}: description is ${page.description.length} chars (need 150-160)`);
        }
        if (page.examples.length < 2 || page.examples.length > 3) {
            errors.push(`${where}: needs 2-3 worked examples`);
        }
        if (page.faq.length < 3 || page.faq.length > 5) {
            errors.push(`${where}: needs 3-5 FAQ entries`);
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(page.updated)) {
            errors.push(`${where}: updated must be an ISO date`);
        }
    }
    return errors;
}

const localePrefix = (locale) => (locale === "en" ? "" : `${locale}/`);

export function sitemapEntries(pages, { baseUrl = BASE_URL, locales = LOCALES } = {}) {
    const lastmod = pages
        .map((page) => page.updated)
        .sort()
        .at(-1);
    // Only pages that really exist as files: app routes are SPA routes served
    // as HTTP 404 by GitHub Pages, so they do not belong in a sitemap.
    return [
        ...locales.map((locale) => ({ loc: `${baseUrl}${localePrefix(locale)}`, lastmod })),
        ...locales.flatMap((locale) =>
            pages.map((page) => ({
                loc: `${baseUrl}${localePrefix(locale)}${page.slug}/`,
                lastmod: page.updated,
            })),
        ),
    ];
}

export function buildSitemap(pages, options) {
    const urls = sitemapEntries(pages, options)
        .map(
            (entry) =>
                `    <url>\n        <loc>${entry.loc}</loc>\n        <lastmod>${entry.lastmod}</lastmod>\n    </url>`,
        )
        .join("\n");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

async function main() {
    const pages = JSON.parse(await readFile(new URL("src/content/pages.json", root), "utf8"));
    const errors = validatePages(pages);
    if (errors.length > 0) {
        console.error(errors.join("\n"));
        process.exit(1);
    }
    await writeFile(new URL("public/sitemap.xml", root), buildSitemap(pages));
    console.log(`Wrote public/sitemap.xml with ${sitemapEntries(pages).length} URLs.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
