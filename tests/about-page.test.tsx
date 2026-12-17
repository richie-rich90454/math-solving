import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import pkg from "../package.json";
import { AboutPage } from "../src/ui/pages/AboutPage.js";
import { I18nProvider } from "../src/i18n/I18nProvider.js";

const REPOSITORY_URL = pkg.repository.url.replace(/^git\+/, "").replace(/\.git$/, "");

const renderAbout = () =>
    render(
        <I18nProvider>
            <AboutPage />
        </I18nProvider>,
    );

describe("About page", () => {
    it("renders the app name and version", () => {
        renderAbout();

        expect(screen.getByRole("heading", { name: "Kalveriel" })).toBeInTheDocument();
        expect(screen.getByText(`Version ${pkg.version}`)).toBeInTheDocument();
    });

    it("credits the author and license", () => {
        renderAbout();

        expect(screen.getByText("Richard Jiang")).toBeInTheDocument();
        expect(screen.getByText("MIT License")).toBeInTheDocument();
    });

    it("states that data stays on the device", () => {
        renderAbout();

        expect(screen.getByText(/everything stays on your device/i)).toBeInTheDocument();
    });

    it("links to the live site and the repository", () => {
        renderAbout();

        expect(screen.getByRole("link", { name: /live site/i })).toHaveAttribute(
            "href",
            pkg.homepage,
        );
        expect(screen.getByRole("link", { name: /source repository/i })).toHaveAttribute(
            "href",
            REPOSITORY_URL,
        );
    });
});
