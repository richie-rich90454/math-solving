import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider, useI18n } from "../src/i18n/I18nProvider.js";
import { useLocalizedHref } from "../src/i18n/useLocalizedHref.js";
import * as messages from "../src/i18n/messages.js";
import type { Locale } from "../src/i18n/types.js";

function Probe(): React.ReactElement {
    const { t, locale, setLocale } = useI18n();
    return (
        <div>
            <span data-testid="locale">{locale}</span>
            <span data-testid="label">{t("app.nav.solve")}</span>
            <button onClick={() => setLocale("de")}>German</button>
            <button onClick={() => setLocale("zh-Hant")}>Traditional</button>
            <button onClick={() => setLocale("en")}>English</button>
        </div>
    );
}

function HrefProbe(): React.ReactElement {
    const href = useLocalizedHref();
    const { setLocale } = useI18n();
    return (
        <div>
            <span data-testid="href">{href("/solve")}</span>
            <button onClick={() => setLocale("de")}>switch</button>
        </div>
    );
}

describe("I18nProvider", () => {
    it("renders English immediately and follows locale changes", async () => {
        const user = userEvent.setup();
        render(
            <I18nProvider>
                <Probe />
            </I18nProvider>,
        );
        expect(screen.getByTestId("label")).toHaveTextContent("Solve");

        await user.click(screen.getByText("German"));
        expect(await screen.findByText("Lösen")).toBeInTheDocument();
        expect(screen.getByTestId("locale")).toHaveTextContent("de");
        expect(document.documentElement.lang).toBe("de");

        await user.click(screen.getByText("Traditional"));
        expect(await screen.findByText("求解")).toBeInTheDocument();
        expect(document.documentElement.lang).toBe("zh-Hant");

        // Switching back to English must drop the Chinese catalog.
        await user.click(screen.getByText("English"));
        expect(await screen.findByText("Solve")).toBeInTheDocument();
        expect(screen.getByTestId("locale")).toHaveTextContent("en");
    });

    it("returns the key when a message is missing", () => {
        function Missing(): React.ReactElement {
            const { t } = useI18n();
            return <span>{t("app.does.not.exist")}</span>;
        }
        render(
            <I18nProvider>
                <Missing />
            </I18nProvider>,
        );
        expect(screen.getByText("app.does.not.exist")).toBeInTheDocument();
    });

    it("throws when useI18n is used outside the provider", () => {
        function Orphan(): React.ReactElement {
            useI18n();
            return <span />;
        }
        expect(() => render(<Orphan />)).toThrow("useI18n must be used inside I18nProvider.");
    });

    it("ignores a locale load that finishes after unmount", async () => {
        const { unmount } = render(
            <I18nProvider initialLocale="de">
                <Probe />
            </I18nProvider>,
        );
        unmount();
        await new Promise((resolve) => setTimeout(resolve, 20));
    });

    it("ignores a failed locale load", async () => {
        const spy = vi
            .spyOn(messages, "loadLocaleMessages")
            .mockRejectedValueOnce(new Error("chunk failed"));
        render(
            <I18nProvider initialLocale="de">
                <Probe />
            </I18nProvider>,
        );
        await new Promise((resolve) => setTimeout(resolve, 20));
        expect(spy).toHaveBeenCalled();
        spy.mockRestore();
    });

    it("falls back to English when the locale is not a language tag", async () => {
        render(
            <I18nProvider initialLocale={"en_US" as Locale}>
                <Probe />
            </I18nProvider>,
        );
        await new Promise((resolve) => setTimeout(resolve, 20));
        expect(screen.getByTestId("label")).toHaveTextContent("Solve");
    });

    it("keeps the locale prefix in internal links", async () => {
        const user = userEvent.setup();
        render(
            <I18nProvider>
                <HrefProbe />
            </I18nProvider>,
        );
        expect(screen.getByTestId("href")).toHaveTextContent("/solve");
        await user.click(screen.getByText("switch"));
        expect(screen.getByTestId("href")).toHaveTextContent("/de/solve");
    });
});
