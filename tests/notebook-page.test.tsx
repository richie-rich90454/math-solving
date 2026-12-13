import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NotebookPage } from "../src/ui/pages/NotebookPage.js";

function storageSnapshot(): string {
    return JSON.stringify(Object.entries(localStorage).sort());
}

describe("Notebook page", () => {
    it("adds a note", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("button", { name: "New note" }));
        expect(screen.getAllByRole("tab")).toHaveLength(2);
        expect(screen.getByRole("tab", { name: "Note 2" })).toBeInTheDocument();
        expect(screen.getByLabelText("Note text")).toBeInTheDocument();
    });

    it("renames the active note", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        const name = screen.getByLabelText("Note name");
        await user.clear(name);
        await user.type(name, "Scratch");
        expect(screen.getByRole("tab", { name: "Scratch" })).toBeInTheDocument();
    });

    it("closes a note", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("button", { name: "New note" }));
        await user.click(screen.getByRole("button", { name: "Close Note 1" }));
        expect(screen.queryByRole("tab", { name: "Note 1" })).not.toBeInTheDocument();
        expect(screen.getByRole("tab", { name: "Note 2" })).toBeInTheDocument();
    });

    it("reorders notes with the move buttons", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("button", { name: "New note" }));
        await user.click(screen.getByRole("button", { name: "Move left" }));
        expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
            "Note 2",
            "Note 1",
        ]);
    });

    it("evaluates the note text with the solver", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.type(screen.getByLabelText("Note text"), "2+3");
        await user.click(screen.getByRole("button", { name: "Evaluate" }));
        expect(screen.getByText("= 5")).toBeInTheDocument();
    });

    it("shows the solver error for invalid input", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.type(screen.getByLabelText("Note text"), "(2+3");
        await user.click(screen.getByRole("button", { name: "Evaluate" }));
        expect(screen.getByText("Mismatched parentheses.")).toBeInTheDocument();
    });

    it("keeps the notes when the clear confirmation is cancelled", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("button", { name: "Clear all" }));
        expect(await screen.findByText("Clear all notes?")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Cancel" }));
        expect(screen.getAllByRole("tab")).toHaveLength(1);
    });

    it("clears all notes after confirmation", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("button", { name: "Clear all" }));
        await user.click(await screen.findByRole("button", { name: "Clear all notes" }));
        expect(screen.queryAllByRole("tab")).toHaveLength(0);
        expect(screen.getByText(/No notes are open/)).toBeInTheDocument();
    });

    it("never touches local storage", async () => {
        const before = storageSnapshot();
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("button", { name: "New note" }));
        await user.type(screen.getByLabelText("Note text"), "2+3");
        await user.click(screen.getByRole("button", { name: "Evaluate" }));
        await user.click(screen.getByRole("button", { name: "Close Note 1" }));
        expect(storageSnapshot()).toBe(before);
    });
});
