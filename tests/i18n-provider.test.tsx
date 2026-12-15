import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider, useI18n } from "../src/i18n/I18nProvider.js";

function Probe(): React.ReactElement {
    const { t, locale, setLocale } = useI18n();
    return (
        <div>
            <span data-testid="locale">{locale}</span>
            <span data-testid="label">{t("app.nav.solve")}</span>
            <button onClick={() => setLocale("de")}>German</button>
            <button onClick={() => setLocale("zh-Hant")}>Traditional</button>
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
});
