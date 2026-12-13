import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import pkg from "../package.json";
import { AboutPage } from "../src/ui/pages/AboutPage.js";

const REPOSITORY_URL = pkg.repository.url.replace(/^git\+/, "").replace(/\.git$/, "");

describe("About page", () => {
    it("renders the app name and version", () => {
        render(<AboutPage />);

        expect(screen.getByRole("heading", { name: "Kalveriel" })).toBeInTheDocument();
        expect(screen.getByText(`Version ${pkg.version}`)).toBeInTheDocument();
    });

    it("credits the author and license", () => {
        render(<AboutPage />);

        expect(screen.getByText("Richard Jiang")).toBeInTheDocument();
        expect(screen.getByText("MIT License")).toBeInTheDocument();
    });

    it("states that data stays on the device", () => {
        render(<AboutPage />);

        expect(screen.getByText(/everything stays on your device/i)).toBeInTheDocument();
    });

    it("links to the live site and the repository", () => {
        render(<AboutPage />);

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
