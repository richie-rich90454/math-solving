import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ContentPage } from "../src/ui/pages/ContentPage.js";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { CONTENT_PAGES } from "../src/content/index.js";

describe("ContentPage", () => {
    it("renders the page heading", () => {
        const page = CONTENT_PAGES[0]!;
        render(
            <I18nProvider>
                <ContentPage page={page} />
            </I18nProvider>,
        );
        expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    });

    it("removes prerendered JSON-LD from the head once it renders its own", () => {
        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.setAttribute("data-prerendered", "content");
        document.head.appendChild(script);

        render(
            <I18nProvider>
                <ContentPage page={CONTENT_PAGES[0]!} />
            </I18nProvider>,
        );

        expect(document.head.querySelector("script[data-prerendered]")).toBeNull();
    });
});
