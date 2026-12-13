import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../src/ui/app/App.js";

// The PWA virtual module is supplied by the Vite plugin, which jsdom tests do not run.
vi.mock("virtual:pwa-register", () => ({ registerSW: () => () => undefined }));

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

    it("reveals steps one at a time in tutor mode", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.type(screen.getByLabelText("Math expression"), "2+3*4");
        await user.click(screen.getByRole("switch", { name: "Tutor mode" }));
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(screen.getByText("1 of 2 steps")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Next step" }));
        expect(screen.getByText("2 of 2 steps")).toBeInTheDocument();
        expect(screen.getByText("All steps shown.")).toBeInTheDocument();
    });

    it("solves a system of linear equations", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.type(screen.getByLabelText("Math expression"), "x + y = 3, x - y = 1");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        const card = screen.getByText("System solution").closest(".result-card");
        expect(card).toHaveTextContent("x = 2");
        expect(card).toHaveTextContent("y = 1");
    });

    it("toggles the visual equation editor", async () => {
        const user = userEvent.setup();
        render(<App />);
        expect(document.querySelector("math-field")).toBeNull();
        await user.click(screen.getByRole("button", { name: "Visual equation editor" }));
        expect(document.querySelector("math-field")).not.toBeNull();
        await user.click(screen.getByRole("button", { name: "Close" }));
        expect(document.querySelector("math-field")).toBeNull();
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
