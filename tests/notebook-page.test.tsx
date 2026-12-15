import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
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

    it("moves a note to the right", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("button", { name: "New note" }));
        await user.click(screen.getByRole("tab", { name: "Note 1" }));
        await user.click(screen.getByRole("button", { name: "Move right" }));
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

    it("sends a card to Solve with the active locale prefix", async () => {
        const user = userEvent.setup();
        const pushState = vi.spyOn(window.history, "pushState");
        window.history.replaceState(null, "", "/fr/notebook");
        render(<NotebookPage />);
        await user.type(screen.getByLabelText("Note text"), "2+3");
        await user.click(screen.getByRole("button", { name: "Send to Solve" }));
        const url = new URL(String(pushState.mock.calls.at(-1)?.[2]));
        expect(url.pathname).toBe("/fr/solve");
        expect(url.searchParams.get("q")).toBe("2+3");

        await user.click(screen.getByRole("button", { name: "Send to Graph" }));
        expect(new URL(String(pushState.mock.calls.at(-1)?.[2])).pathname).toBe("/fr/graph");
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
        await user.click(
            await screen.findByRole("button", { name: "Cancel" }, {}, { timeout: 15000 }),
        );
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

const STORAGE_KEY = "kalveriel-notebook";

beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    resetWorkspace();
    window.history.replaceState(null, "", "/");
});

function base64Url(text: string): string {
    return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function installBlobStream(): () => void {
    const proto = Blob.prototype as Blob & { stream?: () => ReadableStream };
    const original = proto.stream;
    proto.stream = function (this: Blob) {
        return new ReadableStream({
            start: async (controller) => {
                controller.enqueue(new Uint8Array(await this.arrayBuffer()));
                controller.close();
            },
        });
    };
    return () => {
        proto.stream = original;
    };
}

class PassthroughStream {
    readable: ReadableStream<Uint8Array>;
    writable: WritableStream<Uint8Array>;
    constructor() {
        const transform = new TransformStream<Uint8Array, Uint8Array>();
        this.readable = transform.readable;
        this.writable = transform.writable;
    }
}

function installStreamCompression(): () => void {
    const globals = globalThis as {
        CompressionStream?: unknown;
        DecompressionStream?: unknown;
    };
    const compression = globals.CompressionStream;
    const decompression = globals.DecompressionStream;
    globals.CompressionStream = PassthroughStream;
    globals.DecompressionStream = PassthroughStream;
    return () => {
        globals.CompressionStream = compression;
        globals.DecompressionStream = decompression;
    };
}

describe("Notebook page - persistence and seeds", () => {
    it("ignores stored cards that are not an array", () => {
        sessionStorage.setItem(STORAGE_KEY, "5");
        render(<NotebookPage />);
        expect(screen.getAllByRole("tab")).toHaveLength(1);
    });

    it("ignores unreadable stored cards", () => {
        sessionStorage.setItem(STORAGE_KEY, "{not json");
        render(<NotebookPage />);
        expect(screen.getAllByRole("tab")).toHaveLength(1);
    });

    it("survives storage that throws", async () => {
        const user = userEvent.setup();
        const descriptor = Object.getOwnPropertyDescriptor(window, "sessionStorage");
        Object.defineProperty(window, "sessionStorage", {
            configurable: true,
            get() {
                throw new Error("blocked");
            },
        });
        try {
            render(<NotebookPage />);
            expect(screen.getAllByRole("tab")).toHaveLength(1);
            await user.click(screen.getByRole("button", { name: "New note" }));
        } finally {
            if (descriptor) Object.defineProperty(window, "sessionStorage", descriptor);
            else delete (window as { sessionStorage?: Storage }).sessionStorage;
        }
    });

    it("applies a seed with no cards without touching the notebook", async () => {
        render(<NotebookPage />);
        act(() => sendToNotebook([]));
        await waitFor(() => expect(screen.getAllByRole("tab")).toHaveLength(1));
        act(() => sendToNotebook([{ kind: "note", text: "later" }]));
        expect(await screen.findByRole("tab", { name: "Note 2" })).toBeInTheDocument();
    });

    it("closes a card that is not the active one", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("button", { name: "New note" }));
        await user.click(screen.getByRole("tab", { name: "Note 1" }));
        await user.click(screen.getByRole("button", { name: "Close Note 1" }));
        expect(screen.queryByRole("tab", { name: "Note 1" })).not.toBeInTheDocument();
        expect(screen.getByRole("tab", { name: "Note 2" })).toBeInTheDocument();
    });
});

describe("Notebook page - card kinds and plots", () => {
    it("switches a card to a note and a plot", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("combobox", { name: "Card kind" }));
        await user.click(screen.getByRole("option", { name: "Note" }));
        expect(screen.getByLabelText("Note text")).toHaveAttribute(
            "placeholder",
            "Write anything: working, a reminder, a question.",
        );
        await user.click(screen.getByRole("combobox", { name: "Card kind" }));
        await user.click(screen.getByRole("option", { name: "Plot" }));
        expect(screen.getByLabelText("Note text")).toHaveAttribute(
            "placeholder",
            "Enter a function of x, such as sin(x) or x^2 - 3.",
        );
        expect(screen.getByText("Nothing to plot yet. Enter a function of x.")).toBeInTheDocument();
    });

    it("draws a plot preview and skips points that cannot be plotted", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("combobox", { name: "Card kind" }));
        await user.click(screen.getByRole("option", { name: "Plot" }));
        await user.type(screen.getByLabelText("Note text"), "1/x");
        expect(await screen.findByRole("img", { name: "Plot of 1/x" })).toBeInTheDocument();
        expect(document.querySelector(".notebook__plot path")?.getAttribute("d")).toContain("M");
    });

    it("keeps a flat plot visible with a fallback span", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("combobox", { name: "Card kind" }));
        await user.click(screen.getByRole("option", { name: "Plot" }));
        await user.type(screen.getByLabelText("Note text"), "5");
        expect(await screen.findByRole("img", { name: "Plot of 5" })).toBeInTheDocument();
    });

    it("does not render a plot for a note card", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("combobox", { name: "Card kind" }));
        await user.click(screen.getByRole("option", { name: "Note" }));
        expect(screen.queryByRole("img")).not.toBeInTheDocument();
    });
});

describe("Notebook page - share links", () => {
    function stubClipboard(): ReturnType<typeof vi.fn> {
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, "clipboard", {
            value: { writeText },
            configurable: true,
        });
        return writeText;
    }

    it("shrinks the payload when compression is available", async () => {
        const restoreBlob = installBlobStream();
        const restoreStreams = installStreamCompression();
        try {
            const user = userEvent.setup();
            const writeText = stubClipboard();
            render(<NotebookPage />);
            await user.type(screen.getByLabelText("Note text"), "2+3");
            await user.click(screen.getByRole("button", { name: "Share link" }));
            await waitFor(() => expect(writeText).toHaveBeenCalled());
            const payload = new URL(String(writeText.mock.calls[0]?.[0])).searchParams.get("nb");
            expect(payload?.startsWith("z.")).toBe(true);
        } finally {
            restoreStreams();
            restoreBlob();
        }
    });

    it("restores a compressed share link", async () => {
        const restoreBlob = installBlobStream();
        const restoreStreams = installStreamCompression();
        try {
            const user = userEvent.setup();
            const writeText = stubClipboard();
            const { unmount } = render(<NotebookPage />);
            await user.type(screen.getByLabelText("Note text"), "2+3");
            await user.click(screen.getByRole("button", { name: "Share link" }));
            await waitFor(() => expect(writeText).toHaveBeenCalled());
            const nb = new URL(String(writeText.mock.calls[0]?.[0])).searchParams.get("nb")!;
            unmount();
            window.history.replaceState(null, "", `/?nb=${encodeURIComponent(nb)}`);
            render(<NotebookPage />);
            expect(await screen.findByText("= 5")).toBeInTheDocument();
        } finally {
            restoreStreams();
            restoreBlob();
        }
    });

    it("falls back to a plain payload without compression", async () => {
        const restoreBlob = installBlobStream();
        const restoreStreams = installStreamCompression();
        const globals = globalThis as { CompressionStream?: unknown };
        globals.CompressionStream = undefined;
        try {
            const user = userEvent.setup();
            const writeText = stubClipboard();
            render(<NotebookPage />);
            await user.type(screen.getByLabelText("Note text"), "2+3");
            await user.click(screen.getByRole("button", { name: "Share link" }));
            await waitFor(() => expect(writeText).toHaveBeenCalled());
            const payload = new URL(String(writeText.mock.calls[0]?.[0])).searchParams.get("nb");
            expect(payload?.startsWith("b.")).toBe(true);
        } finally {
            restoreStreams();
            restoreBlob();
        }
    });

    it("ignores a compressed link when decompression is unavailable", async () => {
        const restoreBlob = installBlobStream();
        const globals = globalThis as { DecompressionStream?: unknown };
        const original = globals.DecompressionStream;
        globals.DecompressionStream = undefined;
        try {
            const cards = [{ id: "1", kind: "note", title: "Hidden", text: "x" }];
            const payload = `z.${base64Url(JSON.stringify(cards))}`;
            window.history.replaceState(null, "", `/?nb=${encodeURIComponent(payload)}`);
            render(<NotebookPage />);
            await waitFor(() => expect(screen.queryByRole("tab", { name: "Hidden" })).toBeNull());
            expect(screen.getByRole("tab", { name: "Note 1" })).toBeInTheDocument();
        } finally {
            globals.DecompressionStream = original;
            restoreBlob();
        }
    });

    it("ignores an empty share payload", async () => {
        window.history.replaceState(null, "", "/?nb=z.");
        render(<NotebookPage />);
        await waitFor(() =>
            expect(screen.getByRole("tab", { name: "Note 1" })).toBeInTheDocument(),
        );
    });

    it("ignores a malformed share payload", async () => {
        window.history.replaceState(null, "", "/?nb=b.!!!");
        render(<NotebookPage />);
        await waitFor(() =>
            expect(screen.getByRole("tab", { name: "Note 1" })).toBeInTheDocument(),
        );
    });

    it("ignores a share payload that is not a list", async () => {
        window.history.replaceState(null, "", `/?nb=b.${base64Url("5")}`);
        render(<NotebookPage />);
        await waitFor(() =>
            expect(screen.getByRole("tab", { name: "Note 1" })).toBeInTheDocument(),
        );
    });

    it("does not let a slow share decode replace typed notes", async () => {
        const payload = [{ kind: "note", title: "Restored", text: "from the link" }];
        window.history.replaceState(null, "", `/?nb=b.${base64Url(JSON.stringify(payload))}`);
        render(<NotebookPage />);
        // Typed before the decode promise resolves.
        fireEvent.change(screen.getByLabelText("Note text"), { target: { value: "typed" } });
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(screen.getByLabelText("Note text")).toHaveValue("typed");
        expect(screen.queryByRole("tab", { name: "Restored" })).toBeNull();
    });

    it("drops restored cards with invalid fields", async () => {
        const payload = [
            { kind: "note", title: "Good", text: "hello" },
            { kind: "bogus", title: "Bad kind", text: "x" },
            null,
        ];
        window.history.replaceState(null, "", `/?nb=b.${base64Url(JSON.stringify(payload))}`);
        render(<NotebookPage />);
        expect(await screen.findByRole("tab", { name: "Good" })).toBeInTheDocument();
        expect(screen.queryByRole("tab", { name: "Bad kind" })).toBeNull();
    });
});

describe("Notebook page - copy and export", () => {
    it("copies the active card text", async () => {
        const user = userEvent.setup();
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, "clipboard", {
            value: { writeText },
            configurable: true,
        });
        render(<NotebookPage />);
        await user.type(screen.getByLabelText("Note text"), "2+3");
        await user.click(screen.getByRole("button", { name: "Copy" }));
        expect(writeText).toHaveBeenCalledWith("2+3");
        expect(screen.getByText("Copied to the clipboard.")).toBeInTheDocument();
    });

    it("reports a blocked clipboard instead of claiming a copy", async () => {
        const user = userEvent.setup();
        Object.defineProperty(navigator, "clipboard", {
            value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
            configurable: true,
        });
        render(<NotebookPage />);
        await user.type(screen.getByLabelText("Note text"), "2+3");
        await user.click(screen.getByRole("button", { name: "Copy" }));
        expect(
            await screen.findByText("Could not copy: the clipboard was blocked."),
        ).toBeInTheDocument();
        expect(screen.queryByText("Copied to the clipboard.")).toBeNull();
    });

    it("reports a share link that cannot be copied", async () => {
        const user = userEvent.setup();
        Object.defineProperty(navigator, "clipboard", {
            value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
            configurable: true,
        });
        render(<NotebookPage />);
        await user.click(screen.getByRole("button", { name: "Share link" }));
        expect(
            await screen.findByText("Could not copy: the clipboard was blocked."),
        ).toBeInTheDocument();
    });

    it("reports a share link that cannot be encoded", async () => {
        const restoreBlob = installBlobStream();
        const globals = globalThis as { CompressionStream?: unknown };
        const original = globals.CompressionStream;
        globals.CompressionStream = class {
            constructor() {
                throw new Error("boom");
            }
        };
        try {
            const user = userEvent.setup();
            render(<NotebookPage />);
            await user.click(screen.getByRole("button", { name: "Share link" }));
            expect(await screen.findByText("Could not create the share link.")).toBeInTheDocument();
        } finally {
            globals.CompressionStream = original;
            restoreBlob();
        }
    });

    it("still confirms the copy without a clipboard", async () => {
        const user = userEvent.setup();
        Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
        render(<NotebookPage />);
        await user.type(screen.getByLabelText("Note text"), "2+3");
        await user.click(screen.getByRole("button", { name: "Copy" }));
        expect(
            screen.getByText("Could not copy: the clipboard is not available."),
        ).toBeInTheDocument();
    });

    function stubDownload(): ReturnType<typeof vi.fn> {
        const createObjectURL = vi.fn(() => "blob:notebook");
        URL.createObjectURL = createObjectURL as unknown as typeof URL.createObjectURL;
        URL.revokeObjectURL = vi.fn() as unknown as typeof URL.revokeObjectURL;
        vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
        return createObjectURL;
    }

    it("exports evaluated and failed cards as Markdown", async () => {
        const createObjectURL = stubDownload();
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.type(screen.getByLabelText("Note text"), "2+3");
        await user.click(screen.getByRole("button", { name: "New note" }));
        await user.type(screen.getByLabelText("Note text"), "(2+3");
        await user.click(screen.getByRole("button", { name: "New note" }));
        await user.click(screen.getByRole("combobox", { name: "Card kind" }));
        await user.click(screen.getByRole("option", { name: "Note" }));
        await user.click(screen.getByRole("button", { name: "Export Markdown" }));
        const blob = createObjectURL.mock.calls[0]?.[0] as unknown as Blob;
        const text = await blob.text();
        expect(text).toContain("## Note 1 (Expression)");
        expect(text).toContain("= 5");
        expect(text).toContain("> Error: Mismatched parentheses.");
        expect(text).toContain("## Note 3 (Note)");
    });

    it("exports an escaped HTML document with results and errors", async () => {
        const createObjectURL = stubDownload();
        const user = userEvent.setup();
        render(<NotebookPage />);
        const name = screen.getByLabelText("Note name");
        await user.clear(name);
        await user.type(name, '<b>&"');
        await user.type(screen.getByLabelText("Note text"), "2+3");
        await user.click(screen.getByRole("button", { name: "New note" }));
        await user.type(screen.getByLabelText("Note text"), "(2+3");
        await user.click(screen.getByRole("button", { name: "Export HTML" }));
        const blob = createObjectURL.mock.calls[0]?.[0] as unknown as Blob;
        const text = await blob.text();
        expect(text).toContain("&lt;b&gt;&amp;&quot;");
        expect(text).toContain('<p class="result">= 5</p>');
        expect(text).toContain('<p class="error">Mismatched parentheses.</p>');
    });

    it("exports a card with no evaluated output", async () => {
        const createObjectURL = stubDownload();
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("combobox", { name: "Card kind" }));
        await user.click(screen.getByRole("option", { name: "Note" }));
        await user.click(screen.getByRole("button", { name: "Export HTML" }));
        const blob = createObjectURL.mock.calls[0]?.[0] as unknown as Blob;
        const text = await blob.text();
        expect(text).toContain("<pre></pre>");
    });

    it("closes the clear dialog without clearing", async () => {
        const user = userEvent.setup();
        render(<NotebookPage />);
        await user.click(screen.getByRole("button", { name: "Clear all" }));
        expect(await screen.findByText("Clear all notes?")).toBeInTheDocument();
        await user.keyboard("{Escape}");
        await waitFor(() => expect(screen.queryByText("Clear all notes?")).toBeNull());
        expect(screen.getAllByRole("tab")).toHaveLength(1);
    });
});
