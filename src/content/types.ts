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
}
