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
import { useI18n } from "../../i18n/I18nProvider.js";
import { localePath } from "../../i18n/path.js";
import { LOCALES, htmlLang } from "../../i18n/types.js";
import type { ContentPage as ContentPageData } from "../../content/types.js";
import { useEffect } from "react";
import "../styles/content.css";

export function ContentPage({ page }: { page: ContentPageData }): React.ReactElement {
    const { locale, t } = useI18n();
    const localized = page.locales?.[locale] ?? {};
    const title = localized.title ?? page.title;
    const description = localized.description ?? page.description;
    const h1 = localized.h1 ?? page.h1;
    const intro = localized.intro ?? page.intro;
    const examples = localized.examples ?? page.examples;
    const faq = localized.faq ?? page.faq;
    const path = localePath(locale, `/${page.slug}/`);

    useDocumentMeta({
        title,
        description,
        path,
        type: "article",
        alternates: LOCALES.map((item) => ({
            hreflang: htmlLang(item),
            path: localePath(item, `/${page.slug}/`),
        })),
    });

    const canonical = new URL(path.replace(/^\/+/, ""), SITE_URL).href;
    // The prerendered shell already ships these scripts in <head>; drop them
    // once React renders its own copies so crawlers never see duplicates.
    useEffect(() => {
        for (const script of document.head.querySelectorAll(
            'script[type="application/ld+json"][data-prerendered]',
        )) {
            script.remove();
        }
    }, [page.slug]);
    const faqJsonLd = faqPageSchema(faq);
    const breadcrumbJsonLd = breadcrumbListSchema([
        { name: t("content.breadcrumb.home"), url: SITE_URL },
        { name: h1, url: canonical },
    ]);

    return (
        <article className="page content-page" lang={htmlLang(locale)}>
            <PageHeader title={h1} />
            <Text as="p" className="content-page__intro">
                {intro}
            </Text>

            <section className="content-page__section" aria-labelledby="content-examples">
                <Text as="h2" className="content-page__heading" id="content-examples">
                    {t("content.page.examples")}
                </Text>
                <div className="content-page__examples">
                    {examples.map((example) => (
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
                                <Text className="content-card__answer-label">
                                    {t("content.page.answer")}
                                </Text>
                                <code>{example.answer}</code>
                            </Text>
                        </Card>
                    ))}
                </div>
            </section>

            <section className="content-page__section" aria-labelledby="content-faq">
                <Text as="h2" className="content-page__heading" id="content-faq">
                    {t("content.page.faq")}
                </Text>
                <Accordion multiple collapsible className="content-page__faq">
                    {faq.map((item) => (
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
                {t("content.page.updated", { date: page.updated })}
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
