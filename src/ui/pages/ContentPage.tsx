import {
    Accordion,
    AccordionHeader,
    AccordionItem,
    AccordionPanel,
    Card,
    List,
    ListItem,
    Text,
} from "@fluentui/react-components";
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
            <Text as="p" className="content-page__intro">
                {page.intro}
            </Text>

            <section className="content-page__section" aria-labelledby="content-examples">
                <Text as="h2" className="content-page__heading" id="content-examples">
                    Worked examples
                </Text>
                <div className="content-page__examples">
                    {page.examples.map((example) => (
                        <Card appearance="outline" className="content-card" key={example.title}>
                            <Text as="h3" className="content-card__title">
                                {example.title}
                            </Text>
                            <code className="content-card__problem">{example.problem}</code>
                            <List as="ol" className="content-card__steps">
                                {example.steps.map((step, index) => (
                                    <ListItem key={`${index}-${step}`}>{step}</ListItem>
                                ))}
                            </List>
                            <Text as="p" className="content-card__answer">
                                <span className="content-card__answer-label">Answer</span>
                                <code>{example.answer}</code>
                            </Text>
                        </Card>
                    ))}
                </div>
            </section>

            <section className="content-page__section" aria-labelledby="content-faq">
                <Text as="h2" className="content-page__heading" id="content-faq">
                    Frequently asked questions
                </Text>
                <Accordion multiple collapsible className="content-page__faq">
                    {page.faq.map((item) => (
                        <AccordionItem
                            className="content-faq"
                            value={item.question}
                            key={item.question}
                        >
                            <AccordionHeader>{item.question}</AccordionHeader>
                            <AccordionPanel>
                                <Text as="p" className="content-faq__answer">
                                    {item.answer}
                                </Text>
                            </AccordionPanel>
                        </AccordionItem>
                    ))}
                </Accordion>
            </section>

            <Text as="p" className="content-page__updated">
                Last reviewed <time dateTime={page.updated}>{page.updated}</time>
            </Text>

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
