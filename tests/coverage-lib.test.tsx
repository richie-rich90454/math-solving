import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { FluentProvider, Toaster } from "@fluentui/react-components";
import { TOAST_ID, useNotify } from "../src/ui/lib/toast.js";
import { useDocumentMeta } from "../src/ui/lib/useDocumentMeta.js";
import { readSharedText, useServiceWorkerUpdate } from "../src/ui/lib/useServiceWorkerUpdate.js";
import {
    breadcrumbListSchema,
    faqPageSchema,
    GITHUB_URL,
    howToSchema,
    LICENSE_URL,
    organizationSchema,
    SITE_NAME,
    SITE_URL,
    webApplicationSchema,
    webSiteSchema,
} from "../src/ui/lib/structuredData.js";

const sw = vi.hoisted(() => ({
    options: null as { onNeedRefresh?: () => void } | null,
    update: vi.fn((): Promise<void> => Promise.resolve()),
    missing: false,
}));

vi.mock("virtual:pwa-register", () => ({
    registerSW: (options: { onNeedRefresh?: () => void }) => {
        sw.options = options;
        return sw.missing ? undefined : sw.update;
    },
}));

afterEach(() => {
    vi.restoreAllMocks();
    document.head.innerHTML = "";
    document.title = "";
});

describe("structuredData", () => {
    it("builds the site-wide schemas", () => {
        expect(webApplicationSchema()).toMatchObject({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: SITE_NAME,
            url: SITE_URL,
            license: LICENSE_URL,
        });
        expect(organizationSchema()).toMatchObject({
            "@type": "Organization",
            sameAs: [GITHUB_URL],
        });
        expect(webSiteSchema()).toMatchObject({ "@type": "WebSite", url: SITE_URL });
    });

    it("builds FAQ and HowTo schemas from content", () => {
        const faq = faqPageSchema([{ question: "Why?", answer: "Because." }]);
        expect(faq).toMatchObject({
            "@type": "FAQPage",
            mainEntity: [
                {
                    "@type": "Question",
                    name: "Why?",
                    acceptedAnswer: { "@type": "Answer", text: "Because." },
                },
            ],
        });

        const howTo = howToSchema({
            name: "Solve",
            description: "How to solve",
            steps: [
                { name: "One", text: "First" },
                { name: "Two", text: "Second" },
            ],
        });
        expect(howTo).toMatchObject({
            "@type": "HowTo",
            step: [
                { "@type": "HowToStep", position: 1, name: "One", text: "First" },
                { "@type": "HowToStep", position: 2, name: "Two", text: "Second" },
            ],
        });
    });

    it("builds a breadcrumb list", () => {
        expect(breadcrumbListSchema([{ name: "Home", url: SITE_URL }])).toMatchObject({
            "@type": "BreadcrumbList",
            itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }],
        });
    });
});

describe("useDocumentMeta", () => {
    function Meta(props: React.ComponentProps<typeof useDocumentMeta>): null {
        useDocumentMeta(props);
        return null;
    }

    it("does nothing when disabled", () => {
        render(<Meta title="Off" description="Off" enabled={false} />);
        expect(document.title).toBe("");
        expect(document.head.querySelector('meta[name="description"]')).toBeNull();
    });

    it("creates and then updates the tags in place", () => {
        const { rerender } = render(<Meta title="First" description="One" />);
        expect(document.title).toBe("First");
        expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute(
            "content",
            "One",
        );
        expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute(
            "href",
            SITE_URL,
        );

        rerender(<Meta title="Second" description="Two" path="/solve" type="article" />);
        expect(document.title).toBe("Second");
        expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
        expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute(
            "content",
            "Two",
        );
        expect(document.head.querySelector('meta[property="og:type"]')).toHaveAttribute(
            "content",
            "article",
        );
        expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
        expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute(
            "href",
            `${SITE_URL}solve`,
        );
    });

    it("replaces hreflang alternates on each update", () => {
        const alternates = [
            { hreflang: "en", path: "/solve" },
            { hreflang: "de", path: "/de/solve" },
        ];
        const { rerender } = render(<Meta title="T" description="D" alternates={alternates} />);
        expect(document.head.querySelectorAll('link[rel="alternate"]')).toHaveLength(2);

        rerender(
            <Meta title="T" description="D" alternates={[{ hreflang: "fr", path: "/fr/solve" }]} />,
        );
        const links = document.head.querySelectorAll('link[rel="alternate"]');
        expect(links).toHaveLength(1);
        expect(links[0]).toHaveAttribute("hreflang", "fr");
        expect(links[0]).toHaveAttribute("href", `${SITE_URL}fr/solve`);
    });
});

describe("readSharedText", () => {
    it("reads the share-target query parameters", () => {
        expect(readSharedText("?title=T&text=X&url=U")).toEqual({
            title: "T",
            text: "X",
            url: "U",
        });
        expect(readSharedText("?title=T")).toEqual({ title: "T", text: "", url: "" });
        expect(readSharedText("?url=U")).toEqual({ title: "", text: "", url: "U" });
        expect(readSharedText("")).toBeNull();
    });

    it("defaults to the current location", () => {
        window.history.replaceState(null, "", "/?text=from-url");
        try {
            expect(readSharedText()).toEqual({ title: "", text: "from-url", url: "" });
        } finally {
            window.history.replaceState(null, "", "/");
        }
    });
});

describe("useServiceWorkerUpdate", () => {
    function Harness(): React.ReactElement {
        const { updateAvailable, applyUpdate } = useServiceWorkerUpdate();
        return (
            <div>
                <span>{updateAvailable ? "update" : "idle"}</span>
                <button onClick={applyUpdate}>apply</button>
            </div>
        );
    }

    it("shows the update and applies it", async () => {
        sw.update.mockClear();
        render(<Harness />);
        expect(screen.getByText("idle")).toBeInTheDocument();

        act(() => sw.options?.onNeedRefresh?.());
        expect(screen.getByText("update")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "apply" }));
        await waitFor(() => expect(screen.getByText("idle")).toBeInTheDocument());
        expect(sw.update).toHaveBeenCalledWith(true);
    });

    it("keeps the update visible after a failure and retries", async () => {
        sw.update.mockClear();
        sw.update.mockReturnValueOnce(Promise.reject(new Error("offline")));
        render(<Harness />);
        act(() => sw.options?.onNeedRefresh?.());
        fireEvent.click(screen.getByRole("button", { name: "apply" }));
        await waitFor(() => expect(sw.update).toHaveBeenCalledTimes(1));
        expect(screen.getByText("update")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "apply" }));
        await waitFor(() => expect(screen.getByText("idle")).toBeInTheDocument());
        expect(sw.update).toHaveBeenCalledTimes(2);
    });

    it("does nothing when no update function is registered", () => {
        sw.update.mockClear();
        sw.missing = true;
        try {
            render(<Harness />);
            act(() => sw.options?.onNeedRefresh?.());
            fireEvent.click(screen.getByRole("button", { name: "apply" }));
            expect(screen.getByText("update")).toBeInTheDocument();
            expect(sw.update).not.toHaveBeenCalled();
        } finally {
            sw.missing = false;
        }
    });
});

describe("toast", () => {
    function Harness(): React.ReactElement {
        const notify = useNotify();
        return (
            <>
                <button onClick={() => notify("Saved")}>plain</button>
                <button onClick={() => notify("Failed", "Try again", "error")}>detailed</button>
                <Toaster toasterId={TOAST_ID} />
            </>
        );
    }

    it("dispatches a toast with and without a body", async () => {
        render(
            <FluentProvider>
                <Harness />
            </FluentProvider>,
        );

        fireEvent.click(screen.getByRole("button", { name: "plain" }));
        expect(await screen.findByText("Saved")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "detailed" }));
        expect(await screen.findByText("Failed")).toBeInTheDocument();
        expect(screen.getByText("Try again")).toBeInTheDocument();
    });
});
