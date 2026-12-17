// Prerenders static HTML for every content page after `vite build`, so crawlers
// and AI search engines see a per-page title, description, canonical, hreflang
// alternates and JSON-LD. One shell is written per locale: English stays at
// /<slug>/ and every other locale at /<locale>/<slug>/.
// Only head metadata is rewritten; every script and link tag is left intact so
// the SPA boots exactly as it does from dist/index.html.
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const distDir = fileURLToPath(new URL("dist/", root));
const templatePath = join(distDir, "index.html");
const pagesPath = fileURLToPath(new URL("src/content/pages.json", root));
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Kept in sync with src/i18n/types.ts (this script cannot import TypeScript).
const LOCALES = [
    { id: "en", lang: "en" },
    { id: "zh-Hans", lang: "zh-Hans" },
    { id: "zh-Hant", lang: "zh-Hant" },
    { id: "de", lang: "de" },
    { id: "fr", lang: "fr" },
    { id: "es", lang: "es" },
];

let template;
try {
    template = await readFile(templatePath, "utf8");
} catch {
    console.error(`Missing ${templatePath}. Run \`pnpm exec vite build\` first.`);
    process.exit(1);
}

const canonicalMatch = template.match(/<link\s+rel="canonical"\s+href="([^"]+)"/);
if (!canonicalMatch || !/^https?:\/\/.+\/$/.test(canonicalMatch[1])) {
    console.error(
        "dist/index.html has no absolute trailing-slash canonical link to derive URLs from.",
    );
    process.exit(1);
}
const baseUrl = canonicalMatch[1];

const pages = JSON.parse(await readFile(pagesPath, "utf8"));

const errors = [];
const slugs = new Set();
if (!Array.isArray(pages) || pages.length === 0) {
    errors.push("pages.json must be a non-empty array");
}
for (const [index, page] of (Array.isArray(pages) ? pages : []).entries()) {
    const where = `pages[${index}] (${page?.slug ?? "missing slug"})`;
    if (typeof page?.slug !== "string" || !SLUG_PATTERN.test(page.slug)) {
        errors.push(`${where}: slug must be kebab-case`);
    } else if (slugs.has(page.slug)) {
        errors.push(`${where}: duplicate slug`);
    } else {
        slugs.add(page.slug);
    }
    for (const field of ["title", "description", "h1"]) {
        if (typeof page?.[field] !== "string" || page[field].trim() === "") {
            errors.push(`${where}: ${field} must be a non-empty string`);
        }
    }
    if (!Array.isArray(page?.faq) || page.faq.length === 0) {
        errors.push(`${where}: faq must be a non-empty array`);
    } else {
        for (const [faqIndex, item] of page.faq.entries()) {
            for (const field of ["question", "answer"]) {
                if (typeof item?.[field] !== "string" || item[field].trim() === "") {
                    errors.push(`${where}: faq[${faqIndex}].${field} must be a non-empty string`);
                }
            }
        }
    }
    if (page.locales !== undefined && (typeof page.locales !== "object" || page.locales === null)) {
        errors.push(`${where}: locales must be an object when present`);
    }
    for (const { id } of LOCALES) {
        const localized = page?.locales?.[id];
        if (!localized) continue;
        for (const field of ["title", "description", "h1"]) {
            if (
                localized[field] !== undefined &&
                (typeof localized[field] !== "string" || localized[field].trim() === "")
            ) {
                errors.push(`${where}: locales.${id}.${field} must be a non-empty string`);
            }
        }
        if (localized.faq !== undefined && !Array.isArray(localized.faq)) {
            errors.push(`${where}: locales.${id}.faq must be an array`);
        }
    }
}
if (errors.length > 0) {
    console.error(errors.join("\n"));
    process.exit(1);
}

const escapeAttribute = (value) =>
    value
        .replaceAll("&", "&amp;")
        .replaceAll('"', "&quot;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
const escapeText = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

// Replaces the first match. Patterns with two groups keep the surrounding text
// and swap only the middle, so tag formatting and attributes stay untouched.
function replaceOnce(html, pattern, value) {
    const match = html.match(pattern);
    if (!match) throw new Error(`Could not find ${pattern} in dist/index.html`);
    const [whole, before, after] = match;
    const replacement = match.length === 1 ? value : before + value + after;
    return html.replace(whole, () => replacement);
}

function localized(page, locale) {
    const translated = page.locales?.[locale] ?? {};
    return {
        title: translated.title ?? page.title,
        description: translated.description ?? page.description,
        h1: translated.h1 ?? page.h1,
        faq: translated.faq ?? page.faq,
    };
}

function pageUrl(locale, slug) {
    const prefix = locale === "en" ? "" : `${locale}/`;
    return new URL(`${prefix}${slug}/`, baseUrl).href;
}

function renderPage(page, locale) {
    const { title, description, h1, faq } = localized(page, locale.id);
    const url = pageUrl(locale.id, page.slug);
    const jsonLd = JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "FAQPage",
                mainEntity: faq.map((item) => ({
                    "@type": "Question",
                    name: item.question,
                    acceptedAnswer: { "@type": "Answer", text: item.answer },
                })),
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
                    { "@type": "ListItem", position: 2, name: h1, item: url },
                ],
            },
        ],
    }).replaceAll("<", "\\u003c");
    const alternates = LOCALES.map(
        (item) =>
            `        <link rel="alternate" hreflang="${item.lang}" href="${pageUrl(item.id, page.slug)}" />`,
    ).join("\n");

    let html = template;
    html = replaceOnce(html, /<html\s+lang="[^"]*">/, `<html lang="${locale.lang}">`);
    html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escapeText(title)}</title>`);
    html = replaceOnce(
        html,
        /(<meta\s+name="description"\s+content=")[^"]*(")/,
        escapeAttribute(description),
    );
    html = replaceOnce(html, /(<link\s+rel="canonical"\s+href=")[^"]*(")/, url);
    html = replaceOnce(
        html,
        /(<meta\s+property="og:title"\s+content=")[^"]*(")/,
        escapeAttribute(title),
    );
    html = replaceOnce(
        html,
        /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
        escapeAttribute(description),
    );
    html = replaceOnce(html, /(<meta\s+property="og:url"\s+content=")[^"]*(")/, url);
    html = replaceOnce(html, /<\/head>/, `${alternates}\n    </head>`);
    html = replaceOnce(
        html,
        /<\/head>/,
        `\n        <script type="application/ld+json" data-prerendered="content">\n            ${jsonLd}\n        </script>\n    </head>`,
    );
    return html;
}

let written = 0;
for (const page of pages) {
    for (const locale of LOCALES) {
        const dir =
            locale.id === "en" ? join(distDir, page.slug) : join(distDir, locale.id, page.slug);
        await mkdir(dir, { recursive: true });
        await writeFile(join(dir, "index.html"), renderPage(page, locale));
        written += 1;
    }
}

const notFoundPath = join(distDir, "404.html");
try {
    await access(notFoundPath);
} catch {
    await writeFile(notFoundPath, template);
    console.log("Wrote dist/404.html from dist/index.html.");
}

console.log(`Prerendered ${written} content page shells into ${distDir}.`);
