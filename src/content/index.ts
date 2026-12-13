import pages from "./pages.json";
import type { ContentPage } from "./types.js";

export type { ContentPage, ContentPageKind, FaqItem, WorkedExample } from "./types.js";

export const CONTENT_PAGES: readonly ContentPage[] = pages as unknown as ContentPage[];

export function getContentPage(slug: string): ContentPage | undefined {
    return CONTENT_PAGES.find((page) => page.slug === slug);
}
