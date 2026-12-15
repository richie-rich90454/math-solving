import { useEffect } from "react";
import { SITE_NAME, SITE_URL } from "./structuredData.js";

export interface DocumentMeta {
    title: string;
    description: string;
    /** Route path relative to the site root, used for the canonical and og:url. */
    path?: string;
    type?: "website" | "article";
    /** Skip the update, for routes that set their own metadata. */
    enabled?: boolean;
    /** hreflang alternates, one per supported locale. */
    alternates?: { hreflang: string; path: string }[];
}

function setMeta(attribute: "name" | "property", key: string, content: string): void {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
    if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
    }
    element.setAttribute("content", content);
}

function setCanonical(href: string): void {
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
        link = document.createElement("link");
        link.rel = "canonical";
        document.head.appendChild(link);
    }
    link.href = href;
}

function setAlternates(alternates: { hreflang: string; path: string }[]): void {
    for (const element of document.head.querySelectorAll('link[rel="alternate"][hreflang]')) {
        element.remove();
    }
    for (const alternate of alternates) {
        const link = document.createElement("link");
        link.rel = "alternate";
        link.hreflang = alternate.hreflang;
        link.href = new URL(alternate.path.replace(/^\/+/, ""), SITE_URL).href;
        document.head.appendChild(link);
    }
}

/**
 * Keeps the document title, description, canonical URL and social tags in
 * sync with the current route. No dependency, no cleanup: the next route
 * overwrites the same tags.
 */
export function useDocumentMeta({
    title,
    description,
    path = "",
    type = "website",
    enabled = true,
    alternates,
}: DocumentMeta): void {
    useEffect(() => {
        if (!enabled) return;
        // Paths are route-relative ("/solve"): anchor them under the deployed base.
        const canonical = new URL(path.replace(/^\/+/, ""), SITE_URL).href;
        document.title = title;
        setMeta("name", "description", description);
        setMeta("property", "og:title", title);
        setMeta("property", "og:description", description);
        setMeta("property", "og:url", canonical);
        setMeta("property", "og:type", type);
        setMeta("property", "og:site_name", SITE_NAME);
        setMeta("name", "twitter:title", title);
        setMeta("name", "twitter:description", description);
        setCanonical(canonical);
        if (alternates) setAlternates(alternates);
    }, [title, description, path, type, enabled, alternates]);
}
