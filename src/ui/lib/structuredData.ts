export const SITE_URL = "https://richie-rich90454.github.io/math-solving/";
export const SITE_NAME = "Kalveriel";
export const GITHUB_URL = "https://github.com/richie-rich90454/math-solving";
export const LICENSE_URL = `${GITHUB_URL}/blob/main/LICENSE`;

export interface FaqEntry {
    question: string;
    answer: string;
}

export interface HowToStep {
    name: string;
    text: string;
}

export interface BreadcrumbEntry {
    name: string;
    url: string;
}

type Schema = Record<string, unknown>;

const context = { "@context": "https://schema.org" };

export function webApplicationSchema(): Schema {
    return {
        ...context,
        "@type": "WebApplication",
        name: SITE_NAME,
        url: SITE_URL,
        description:
            "Free, open source math solver that runs in the browser. Solves equations, calculus, matrices, statistics, triangles and unit conversions with step-by-step explanations, and keeps working offline once installed.",
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any",
        browserRequirements:
            "Requires JavaScript and WebAssembly. Installable as a progressive web app for offline use.",
        isAccessibleForFree: true,
        offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
        },
        license: LICENSE_URL,
        featureList: [
            "Step-by-step equation solving",
            "Derivatives and integrals",
            "Systems of equations and matrices",
            "Function graphing",
            "Statistics and triangle solvers",
            "Unit converter",
            "Offline use as an installed web app",
        ],
    };
}

export function organizationSchema(): Schema {
    return {
        ...context,
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}icon-512.png`,
        sameAs: [GITHUB_URL],
    };
}

export function webSiteSchema(): Schema {
    return {
        ...context,
        "@type": "WebSite",
        name: SITE_NAME,
        url: SITE_URL,
        potentialAction: {
            "@type": "SearchAction",
            target: {
                "@type": "EntryPoint",
                urlTemplate: `${SITE_URL}#/solve?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
        },
    };
}

export function faqPageSchema(faq: FaqEntry[]): Schema {
    return {
        ...context,
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
                "@type": "Answer",
                text: item.answer,
            },
        })),
    };
}

export function howToSchema(input: {
    name: string;
    description: string;
    steps: HowToStep[];
}): Schema {
    return {
        ...context,
        "@type": "HowTo",
        name: input.name,
        description: input.description,
        step: input.steps.map((step, index) => ({
            "@type": "HowToStep",
            position: index + 1,
            name: step.name,
            text: step.text,
        })),
    };
}

export function breadcrumbListSchema(items: BreadcrumbEntry[]): Schema {
    return {
        ...context,
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: item.url,
        })),
    };
}
