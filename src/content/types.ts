import type { Locale } from "../i18n/types.js";

export type ContentPageKind = "solver" | "tool" | "migration" | "comparison";

export interface WorkedExample {
    title: string;
    problem: string;
    steps: string[];
    answer: string;
}

export interface FaqItem {
    question: string;
    answer: string;
}

/** A translated variant of a content page. Missing fields fall back to English. */
export interface LocalizedContent {
    title?: string;
    description?: string;
    h1?: string;
    intro?: string;
    examples?: WorkedExample[];
    faq?: FaqItem[];
}

export interface ContentPage {
    slug: string;
    kind: ContentPageKind;
    title: string;
    description: string;
    h1: string;
    intro: string;
    examples: WorkedExample[];
    faq: FaqItem[];
    /** ISO date (YYYY-MM-DD) of the last content review. */
    updated: string;
    /** Per-locale translations keyed by locale; English fields stay canonical. */
    locales?: Partial<Record<Locale, LocalizedContent>>;
}
