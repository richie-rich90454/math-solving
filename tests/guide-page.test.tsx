import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { GuidePage } from "../src/ui/pages/GuidePage.js";

const SECTIONS: { id: string; title: string }[] = [
    { id: "getting-started", title: "Getting started" },
    { id: "solve", title: "Solve" },
    { id: "graph", title: "Graph" },
    { id: "practice", title: "Practice" },
    { id: "formulas", title: "Formulas" },
    { id: "tools", title: "Tools" },
    { id: "science", title: "Science" },
    { id: "notebook", title: "Notebook" },
    { id: "settings", title: "Settings" },
    { id: "ocr-handwriting", title: "OCR and handwriting tips" },
    { id: "graph-syntax", title: "Graph syntax" },
    { id: "keyboard-shortcuts", title: "Keyboard shortcuts" },
    { id: "privacy", title: "Privacy" },
    { id: "changelog", title: "Changelog" },
];

describe("Guide page", () => {
    it("links the table of contents to every section", () => {
        render(<GuidePage />);
        for (const section of SECTIONS) {
            const link = screen.getByRole("link", { name: section.title });
            expect(link).toHaveAttribute("href", `#${section.id}`);
            expect(document.getElementById(section.id)).not.toBeNull();
        }
    });

    it("renders a heading for every section", () => {
        render(<GuidePage />);
        for (const section of SECTIONS) {
            expect(
                screen.getByRole("heading", { name: section.title, level: 2 }),
            ).toBeInTheDocument();
        }
    });

    it("documents the command palette shortcut", () => {
        render(<GuidePage />);
        expect(screen.getByText("Cmd")).toBeInTheDocument();
        expect(screen.getAllByText("K")).toHaveLength(2);
    });

    it("renders the changelog from the repository", () => {
        render(<GuidePage />);
        const changelog = document.querySelector(".guide__changelog");
        expect(changelog).not.toBeNull();
        expect(changelog).toHaveTextContent("# Changelog");
        expect(changelog).toHaveTextContent("[Unreleased]");
    });
});
