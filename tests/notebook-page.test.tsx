import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NotebookPage } from "../src/ui/pages/NotebookPage.js";
import { getWorkspace, resetWorkspace, sendToNotebook } from "../src/session/workspace.js";

function storageSnapshot(): string {
    return JSON.stringify(Object.entries(localStorage).sort());
}

beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    resetWorkspace();
    window.history.replaceState(null, "", "/");
});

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
        await user.click(screen.getByRole("button", { name: "Close Note 2" }));
        expect(screen.queryByRole("tab", { name: "Note 2" })).not.toBeInTheDocument();
        expect(screen.getByRole("tab", { name: "Note 1" })).toBeInTheDocument();
    });

    it("reorders notes with the move buttons", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("button", { name: "New note" }));
        await user.click(screen.getByRole("button", { name: "Move left" }));
        // Fluent keeps a hidden copy of the label to reserve space, so read the
        // visible content span rather than the tab's whole text.
        const labels = screen
            .getAllByRole("tab")
            .map(
                (tab) =>
                    tab.querySelector(".fui-Tab__content:not(.fui-Tab__content--reserved-space)")
                        ?.textContent,
            );
        expect(labels).toEqual(["Note 2", "Note 1"]);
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

    it("updates later cards when an earlier assignment changes", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.type(screen.getByLabelText("Note text"), "a = 3");
        await user.click(screen.getByRole("button", { name: "New note" }));
        await user.type(screen.getByLabelText("Note text"), "a * 2");
        expect(screen.getByText("= 6")).toBeInTheDocument();

        await user.click(screen.getByRole("tab", { name: "Note 1" }));
        const text = screen.getByLabelText("Note text");
        await user.clear(text);
        await user.type(text, "a = 5");
        await user.click(screen.getByRole("tab", { name: "Note 2" }));
        expect(screen.getByText("= 10")).toBeInTheDocument();
    });

    it("sends a card to the graph workspace", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.type(screen.getByLabelText("Note text"), "x^2");
        await user.click(screen.getByRole("button", { name: "Send to Graph" }));
        expect(getWorkspace().graph?.expressions).toEqual(["x^2"]);
    });

    it("appends workspace cards once per revision", async () => {
        const { rerender } = render(<NotebookPage />);
        act(() =>
            sendToNotebook([
                { kind: "expression", text: "2+3" },
                { kind: "note", text: "remember this" },
            ]),
        );
        expect(await screen.findByRole("tab", { name: "Note 2" })).toBeInTheDocument();
        expect(screen.getByRole("tab", { name: "Note 3" })).toBeInTheDocument();
        expect(screen.getByText("= 5")).toBeInTheDocument();
        rerender(<NotebookPage />);
        expect(screen.getAllByRole("tab")).toHaveLength(3);
    });

    it("sends a card to Solve with the expression in the URL", async () => {
        const user = userEvent.setup();
        const pushState = vi.spyOn(window.history, "pushState");
        render(<NotebookPage />);
        await user.type(screen.getByLabelText("Note text"), "2+3");
        await user.click(screen.getByRole("button", { name: "Send to Solve" }));
        expect(pushState).toHaveBeenCalled();
        const url = String(pushState.mock.calls.at(-1)?.[2]);
        expect(url).toContain("/solve");
        expect(url).toContain("q=2%2B3");
    });

    it("exports the notebook as Markdown", async () => {
        const user = userEvent.setup();
        const createObjectURL = vi.fn(() => "blob:notebook");
        URL.createObjectURL = createObjectURL as unknown as typeof URL.createObjectURL;
        URL.revokeObjectURL = vi.fn() as unknown as typeof URL.revokeObjectURL;
        const click = vi
            .spyOn(HTMLAnchorElement.prototype, "click")
            .mockImplementation(() => undefined);
        render(<NotebookPage />);
        await user.type(screen.getByLabelText("Note text"), "2+3");
        await user.click(screen.getByRole("button", { name: "Export Markdown" }));
        expect(createObjectURL).toHaveBeenCalled();
        expect(click).toHaveBeenCalled();
        const blob = createObjectURL.mock.calls[0]?.[0] as unknown as Blob;
        expect(await blob.text()).toContain("= 5");
    });

    it("restores a shared notebook from the URL", async () => {
        const user = userEvent.setup();
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, "clipboard", {
            value: { writeText },
            configurable: true,
        });
        const { unmount } = render(<NotebookPage />);
        await user.click(screen.getByRole("tab", { name: "Note 1" }));
        const name = screen.getByLabelText("Note name");
        await user.clear(name);
        await user.type(name, "Shared");
        await user.click(screen.getByRole("button", { name: "Share link" }));
        await waitFor(() => expect(writeText).toHaveBeenCalled());
        const url = new URL(String(writeText.mock.calls[0]?.[0]));
        const nb = url.searchParams.get("nb");
        expect(nb).toBeTruthy();
        unmount();
        window.history.replaceState(null, "", `/?nb=${encodeURIComponent(nb!)}`);
        render(<NotebookPage />);
        const tabs = await screen.findAllByRole("tab");
        expect(tabs.map((tab) => tab.textContent)).toContain("Shared");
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
        await user.click(screen.getByRole("tab", { name: "Note 1" }));
        await user.click(screen.getByRole("button", { name: "Close Note 1" }));
        expect(storageSnapshot()).toBe(before);
    });
});
