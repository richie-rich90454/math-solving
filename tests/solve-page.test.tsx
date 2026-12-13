import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../src/ui/app/App.js";

describe("Solve page", () => {
    it("solves an expression", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.type(screen.getByLabelText("Math expression"), "2+3");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(screen.getByText("Result")).toBeInTheDocument();
        const resultCard = screen.getByText("Result").closest(".result-card");
        expect(resultCard).toHaveTextContent("5");
    });

    it("clears the input and result", async () => {
        const user = userEvent.setup();
        render(<App />);
        const input = screen.getByLabelText("Math expression");
        await user.type(input, "2+3");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        await user.click(screen.getByRole("button", { name: "Clear" }));
        expect(input).toHaveValue("");
        expect(screen.queryByText("Result")).not.toBeInTheDocument();
    });

    it("shows an error for invalid input", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.type(screen.getByLabelText("Math expression"), "(2+3");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(screen.getByText("Could not solve that")).toBeInTheDocument();
    });
});

describe("Navigation", () => {
    it("switches pages through the tab bar", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("tab", { name: "Tools" }));
        expect(await screen.findByRole("heading", { name: "Tools" })).toBeInTheDocument();
    });
});
