// Prerenders static HTML for every content page after `vite build`, so crawlers
// and AI search engines see a per-page title, description, canonical and JSON-LD.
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

function renderPage(page) {
    const pageUrl = new URL(`${page.slug}/`, baseUrl).href;
    const jsonLd = JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "FAQPage",
                mainEntity: page.faq.map((item) => ({
                    "@type": "Question",
                    name: item.question,
                    acceptedAnswer: { "@type": "Answer", text: item.answer },
                })),
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
                    { "@type": "ListItem", position: 2, name: page.h1, item: pageUrl },
                ],
            },
        ],
    }).replaceAll("<", "\\u003c");

    let html = template;
    html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escapeText(page.title)}</title>`);
    html = replaceOnce(
        html,
        /(<meta\s+name="description"\s+content=")[^"]*(")/,
        escapeAttribute(page.description),
    );
    html = replaceOnce(html, /(<link\s+rel="canonical"\s+href=")[^"]*(")/, pageUrl);
    html = replaceOnce(
        html,
        /(<meta\s+property="og:title"\s+content=")[^"]*(")/,
        escapeAttribute(page.title),
    );
    html = replaceOnce(
        html,
        /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
        escapeAttribute(page.description),
    );
    html = replaceOnce(html, /(<meta\s+property="og:url"\s+content=")[^"]*(")/, pageUrl);
    html = replaceOnce(
        html,
        /<\/head>/,
        `\n        <script type="application/ld+json">\n            ${jsonLd}\n        </script>\n    </head>`,
    );
    return html;
}

for (const page of pages) {
    const dir = join(distDir, page.slug);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, "index.html"), renderPage(page));
}

const notFoundPath = join(distDir, "404.html");
try {
    await access(notFoundPath);
} catch {
    await writeFile(notFoundPath, template);
    console.log("Wrote dist/404.html from dist/index.html.");
}

console.log(`Prerendered ${pages.length} content pages into ${distDir}.`);
