// Generates public/sitemap.xml from the content pages in src/content/pages.json
// and validates the SEO fields while it is there.
// shortcut: assumes pages.json stays the single source of content routes; update this if content moves.
import { readFile, writeFile } from "node:fs/promises";

const BASE_URL = "https://richie-rich90454.github.io/math-solving/";
const root = new URL("../", import.meta.url);

const pages = JSON.parse(await readFile(new URL("src/content/pages.json", root), "utf8"));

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

if (errors.length > 0) {
    console.error(errors.join("\n"));
    process.exit(1);
}

const lastmod = pages
    .map((page) => page.updated)
    .sort()
    .at(-1);
// Kept in sync with src/i18n/types.ts (this script cannot import TypeScript).
const LOCALES = ["en", "zh-Hans", "zh-Hant", "de", "fr", "es"];
const localePrefix = (locale) => (locale === "en" ? "" : `${locale}/`);
const APP_ROUTES = [
    "solve",
    "graph",
    "practice",
    "formulas",
    "tools",
    "science",
    "notebook",
    "guide",
    "settings",
    "about",
];
const entries = [
    ...LOCALES.map((locale) => ({ loc: `${BASE_URL}${localePrefix(locale)}`, lastmod })),
    ...LOCALES.flatMap((locale) =>
        pages.map((page) => ({
            loc: `${BASE_URL}${localePrefix(locale)}${page.slug}/`,
            lastmod: page.updated,
        })),
    ),
    ...LOCALES.flatMap((locale) =>
        APP_ROUTES.map((route) => ({
            loc: `${BASE_URL}${localePrefix(locale)}${route}`,
            lastmod,
        })),
    ),
];

const urls = entries
    .map(
        (entry) =>
            `    <url>\n        <loc>${entry.loc}</loc>\n        <lastmod>${entry.lastmod}</lastmod>\n    </url>`,
    )
    .join("\n");
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

await writeFile(new URL("public/sitemap.xml", root), xml);
console.log(`Wrote public/sitemap.xml with ${entries.length} URLs.`);
