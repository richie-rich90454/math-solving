import { PageHeader } from "../components/PageHeader.js";
import { useDocumentMeta } from "../lib/useDocumentMeta.js";
import { breadcrumbListSchema, faqPageSchema, SITE_URL } from "../lib/structuredData.js";
import type { ContentPage as ContentPageData } from "../../content/types.js";
import "../styles/content.css";

export function ContentPage({ page }: { page: ContentPageData }): React.ReactElement {
    useDocumentMeta({
        title: page.title,
        description: page.description,
        path: `${page.slug}/`,
        type: "article",
    });

    const canonical = new URL(`${page.slug}/`, SITE_URL).href;
    const faqJsonLd = faqPageSchema(page.faq);
    const breadcrumbJsonLd = breadcrumbListSchema([
        { name: "Home", url: SITE_URL },
        { name: page.h1, url: canonical },
    ]);

    return (
        <article className="page content-page">
            <PageHeader title={page.h1} />
            <p className="content-page__intro">{page.intro}</p>

            <section className="content-page__section" aria-labelledby="content-examples">
                <h2 className="content-page__heading" id="content-examples">
                    Worked examples
                </h2>
                <div className="content-page__examples">
                    {page.examples.map((example) => (
                        <section className="content-card" key={example.title}>
                            <h3 className="content-card__title">{example.title}</h3>
                            <code className="content-card__problem">{example.problem}</code>
                            <ol className="content-card__steps">
                                {example.steps.map((step, index) => (
                                    <li key={`${index}-${step}`}>{step}</li>
                                ))}
                            </ol>
                            <p className="content-card__answer">
                                <span className="content-card__answer-label">Answer</span>
                                <code>{example.answer}</code>
                            </p>
                        </section>
                    ))}
                </div>
            </section>

            <section className="content-page__section" aria-labelledby="content-faq">
                <h2 className="content-page__heading" id="content-faq">
                    Frequently asked questions
                </h2>
                <div className="content-page__faq">
                    {page.faq.map((item) => (
                        <details className="content-faq" key={item.question}>
                            <summary className="content-faq__question">{item.question}</summary>
                            <p className="content-faq__answer">{item.answer}</p>
                        </details>
                    ))}
                </div>
            </section>

            <p className="content-page__updated">
                Last reviewed <time dateTime={page.updated}>{page.updated}</time>
            </p>

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
            />
        </article>
    );
}
