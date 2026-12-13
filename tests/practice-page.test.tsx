import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PracticePage } from "../src/ui/pages/PracticePage.js";

// jsdom has no ResizeObserver, which Fluent MessageBar uses for reflow.
if (!("ResizeObserver" in window)) {
    window.ResizeObserver = class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
    } as unknown as typeof ResizeObserver;
}

describe("Practice page", () => {
    beforeEach(() => localStorage.clear());

    it("starts a session and reveals hints", async () => {
        const user = userEvent.setup();
        render(<PracticePage />);
        await user.click(screen.getByRole("button", { name: "Start" }));
        expect(await screen.findByText(/Problem 1 of/)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Hint" }));
        expect(document.querySelectorAll(".practice-hints__list li").length).toBe(1);
    });

    it("submits an answer and shows feedback", async () => {
        const user = userEvent.setup();
        render(<PracticePage />);
        await user.click(screen.getByRole("button", { name: "Start" }));
        await user.type(await screen.findByLabelText("Your answer"), "0");
        await user.click(screen.getByRole("button", { name: "Check" }));
        expect(screen.getByRole("status")).not.toBeEmptyDOMElement();
    });

    it("explains a wrong answer", async () => {
        const user = userEvent.setup();
        render(<PracticePage />);
        await user.click(screen.getByRole("button", { name: "Start" }));
        await user.type(await screen.findByLabelText("Your answer"), "zzz");
        await user.click(screen.getByRole("button", { name: "Check" }));
        expect(screen.getByRole("status")).toHaveTextContent(/Not quite/);
        expect(
            document.querySelectorAll("#practice-feedback .practice-explanation li").length,
        ).toBeGreaterThan(0);
    });

    it("shows the chosen difficulty while auto-tune suggests another", async () => {
        localStorage.setItem(
            "kalveriel-srs",
            JSON.stringify({ stats: { algebra: { attempts: 5, correct: 5 } } }),
        );
        const user = userEvent.setup();
        render(<PracticePage />);
        await user.click(screen.getByRole("checkbox", { name: /Auto-tune difficulty/ }));
        expect(screen.getByText("Suggested: Medium")).toBeInTheDocument();
        expect(screen.getByRole("combobox", { name: "Difficulty" })).toHaveTextContent("Easy");
    });

    it("saves a custom set", async () => {
        const user = userEvent.setup();
        render(<PracticePage />);
        await user.type(screen.getByLabelText("Set name"), "Warm up");
        await user.click(screen.getByRole("button", { name: "Save set" }));
        expect(screen.getByText("Warm up")).toBeInTheDocument();
        expect(JSON.parse(localStorage.getItem("kalveriel-practice-sets") ?? "[]")).toHaveLength(1);
    });
});
