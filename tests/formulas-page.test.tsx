import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FormulasPage } from "../src/ui/pages/FormulasPage.js";
import { latexToPlainText } from "../src/formulas/index.js";

function cardFor(name: string): HTMLElement {
    const card = screen.getByRole("heading", { name }).closest(".formula-card");
    if (!(card instanceof HTMLElement)) throw new Error(`No card for ${name}`);
    return card;
}

describe("latexToPlainText", () => {
    it("expands greek letters, superscripts and minus signs", () => {
        expect(latexToPlainText("\\Delta = b^2 - 4ac")).toBe("Δ = b² − 4ac");
    });

    it("expands fractions and square roots", () => {
        expect(latexToPlainText("x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}")).toBe(
            "x = (−b ± √(b² − 4ac))/2a",
        );
    });

    it("keeps simple products and squares readable", () => {
        expect(latexToPlainText("(a+b)^2 = a^2 + 2ab + b^2")).toBe("(a+b)² = a² + 2ab + b²");
        expect(latexToPlainText("\\pi r^2")).toBe("π r²");
    });
});

describe("Formulas page", () => {
    it("shows category and subcategory without uppercase separators", () => {
        render(<FormulasPage />);
        const card = cardFor("Quadratic formula");
        expect(within(card).getByText("Mathematics")).toBeInTheDocument();
        expect(within(card).getByText("Algebra")).toBeInTheDocument();
        expect(within(card).queryByText(/·/)).not.toBeInTheDocument();
        expect(within(card).queryByText("Mathematics · Algebra")).not.toBeInTheDocument();
    });

    it("shows the equation in plain standard notation next to the rendered LaTeX", () => {
        render(<FormulasPage />);
        const card = cardFor("Square of a binomial");
        expect(within(card).getByText("(a+b)² = a² + 2ab + b²")).toBeInTheDocument();
        expect(within(card).getByText("First term")).toBeInTheDocument();
        expect(within(card).getByText(/Conditions:/)).toBeInTheDocument();
    });

    it("filters the cards by search", async () => {
        const user = userEvent.setup();
        render(<FormulasPage />);
        await user.type(
            screen.getByPlaceholderText("Name, description, symbol or LaTeX"),
            "Pythagorean",
        );
        expect(
            screen.queryByRole("heading", { name: "Quadratic formula" }),
        ).not.toBeInTheDocument();
        expect(screen.getAllByRole("heading", { name: /Pythagorean/ }).length).toBeGreaterThan(0);
    });

    it("switches to the formula sheet grouped by subcategory", async () => {
        const user = userEvent.setup();
        render(<FormulasPage />);
        await user.click(screen.getByRole("tab", { name: "Sheet" }));
        expect(screen.getByRole("heading", { name: "Algebra" })).toBeInTheDocument();
        expect(screen.getByText("Quadratic formula")).toBeInTheDocument();
    });

    it("applies the same search inside the sheet view", async () => {
        const user = userEvent.setup();
        render(<FormulasPage />);
        await user.click(screen.getByRole("tab", { name: "Sheet" }));
        await user.type(
            screen.getByPlaceholderText("Name, description, symbol or LaTeX"),
            "Pythagorean",
        );
        expect(screen.queryByText("Quadratic formula")).not.toBeInTheDocument();
        expect(screen.getAllByText(/Pythagorean/).length).toBeGreaterThan(0);
    });
});
