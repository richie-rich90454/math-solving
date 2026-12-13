import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PracticePage } from "../src/ui/pages/PracticePage.js";

describe("Practice page", () => {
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
});
