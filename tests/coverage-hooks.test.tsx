import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { useTesseract } from "../src/ui/hooks/useTesseract.js";
import { useHistory } from "../src/ui/hooks/useHistory.js";

const ocrProbe = vi.hoisted(() => ({
    progress: null as ((p: number) => void) | null,
    data: (_url: string, _single?: boolean): Promise<string> => Promise.resolve(""),
    file: (_file: File): Promise<string> => Promise.resolve(""),
    terminate: (): Promise<void> => Promise.resolve(),
}));

vi.mock("../src/input/ScanCapture.js", () => ({
    ScanCapture: class {
        onProgress(cb: (p: number) => void): void {
            ocrProbe.progress = cb;
        }
        recognizeFromDataUrl(url: string, single?: boolean): Promise<string> {
            return ocrProbe.data(url, single);
        }
        recognizeFromFile(file: File): Promise<string> {
            return ocrProbe.file(file);
        }
        terminate(): Promise<void> {
            return ocrProbe.terminate();
        }
    },
}));

const historyProbe = vi.hoisted(() => ({
    list: (): Promise<unknown[]> => Promise.resolve([]),
    add: (_expression: string, _result: string): Promise<void> => Promise.resolve(),
    remove: (_id: string): Promise<void> => Promise.resolve(),
    clear: (): Promise<void> => Promise.resolve(),
}));

vi.mock("../src/storage/HistoryStore.js", () => ({
    HistoryStore: class {
        list(): Promise<unknown[]> {
            return historyProbe.list();
        }
        add(expression: string, result: string): Promise<void> {
            return historyProbe.add(expression, result);
        }
        remove(id: string): Promise<void> {
            return historyProbe.remove(id);
        }
        clear(): Promise<void> {
            return historyProbe.clear();
        }
    },
}));

vi.mock("../src/storage/appDb.js", () => ({ getAppDb: () => ({}) }));

function OcrHarness(): React.ReactElement {
    const ocr = useTesseract();
    return (
        <div>
            <span data-testid="busy">{String(ocr.busy)}</span>
            <span data-testid="progress">{ocr.progress}</span>
            <span data-testid="error">{ocr.error}</span>
            <button onClick={() => void ocr.recognizeFile(new File([], "a.png"))}>file</button>
            <button onClick={() => void ocr.recognizeDataUrl("d")}>data</button>
            <button onClick={() => void ocr.recognizeDataUrl("d", true)}>data-line</button>
        </div>
    );
}

function HistoryHarness(): React.ReactElement {
    const history = useHistory();
    return (
        <div>
            <span data-testid="error">{history.error}</span>
            <ul>
                {history.entries.map((entry) => (
                    <li key={entry.id}>{entry.expression}</li>
                ))}
            </ul>
            <button onClick={() => history.add("2+3", "5")}>add</button>
            <button onClick={() => history.remove("id-1")}>remove</button>
            <button onClick={() => history.clear()}>clear</button>
        </div>
    );
}

function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((done) => {
        resolve = done;
    });
    return { promise, resolve };
}

describe("useTesseract", () => {
    beforeEach(() => {
        ocrProbe.progress = null;
        ocrProbe.data = () => Promise.resolve("");
        ocrProbe.file = () => Promise.resolve("");
        ocrProbe.terminate = () => Promise.resolve();
    });

    afterEach(() => vi.clearAllMocks());

    function renderHarness(): ReturnType<typeof render> {
        return render(
            <I18nProvider>
                <OcrHarness />
            </I18nProvider>,
        );
    }

    it("tracks busy state, progress and results", async () => {
        const user = userEvent.setup();
        const job = deferred<string>();
        ocrProbe.data = () => job.promise;
        renderHarness();
        await user.click(screen.getByRole("button", { name: "data" }));
        await waitFor(() => expect(screen.getByTestId("busy")).toHaveTextContent("true"));
        act(() => ocrProbe.progress?.(42));
        expect(screen.getByTestId("progress")).toHaveTextContent("42");
        await act(async () => {
            job.resolve("x + 1");
            await job.promise;
        });
        await waitFor(() => expect(screen.getByTestId("busy")).toHaveTextContent("false"));
        expect(screen.getByTestId("error")).toHaveTextContent("");
    });

    it("reports an empty result", async () => {
        const user = userEvent.setup();
        renderHarness();
        await user.click(screen.getByRole("button", { name: "data" }));
        await waitFor(() =>
            expect(screen.getByTestId("error")).toHaveTextContent(
                "No text was found in that image.",
            ),
        );
    });

    it("reports a failed recognition", async () => {
        const user = userEvent.setup();
        ocrProbe.data = () => Promise.reject(new Error("boom"));
        renderHarness();
        await user.click(screen.getByRole("button", { name: "data" }));
        await waitFor(() =>
            expect(screen.getByTestId("error")).toHaveTextContent("Could not read that image."),
        );
    });

    it("passes the single-line flag and reads files", async () => {
        const user = userEvent.setup();
        const calls: [string, boolean | undefined][] = [];
        const files: File[] = [];
        ocrProbe.data = (url, single) => {
            calls.push([url, single]);
            return Promise.resolve("ok");
        };
        ocrProbe.file = (file) => {
            files.push(file);
            return Promise.resolve("ok");
        };
        renderHarness();
        await user.click(screen.getByRole("button", { name: "data-line" }));
        await user.click(screen.getByRole("button", { name: "file" }));
        await waitFor(() => expect(files).toHaveLength(1));
        expect(calls).toEqual([["d", true]]);
        expect(files[0]?.name).toBe("a.png");
    });

    it("runs queued jobs in order", async () => {
        const user = userEvent.setup();
        const first = deferred<string>();
        const order: string[] = [];
        let count = 0;
        ocrProbe.data = (url) => {
            count++;
            if (count === 1) {
                return first.promise.then((value) => {
                    order.push(url);
                    return value;
                });
            }
            order.push(url);
            return Promise.resolve("second");
        };
        renderHarness();
        await user.click(screen.getByRole("button", { name: "data" }));
        await user.click(screen.getByRole("button", { name: "data" }));
        await act(async () => {
            first.resolve("first");
            await first.promise;
        });
        await waitFor(() => expect(order).toEqual(["d", "d"]));
    });

    it("terminates the capture on unmount and swallows termination errors", async () => {
        const terminate = vi.fn(() => Promise.reject(new Error("gone")));
        ocrProbe.terminate = terminate;
        ocrProbe.data = () => Promise.resolve("ok");
        const user = userEvent.setup();
        const view = renderHarness();
        await user.click(screen.getByRole("button", { name: "data" }));
        await waitFor(() => expect(screen.getByTestId("busy")).toHaveTextContent("false"));
        view.unmount();
        expect(terminate).toHaveBeenCalled();
    });
});

describe("useHistory", () => {
    afterEach(() => vi.clearAllMocks());

    function renderHarness(): ReturnType<typeof render> {
        return render(
            <I18nProvider>
                <HistoryHarness />
            </I18nProvider>,
        );
    }

    it("lists stored entries", async () => {
        historyProbe.list = () =>
            Promise.resolve([
                { id: "id-1", expression: "2+3", resultLatex: "5", createdAt: 1 },
                { id: "id-2", expression: "4*4", resultLatex: "16", createdAt: 2 },
            ]);
        renderHarness();
        expect(await screen.findByText("2+3")).toBeInTheDocument();
        expect(screen.getByText("4*4")).toBeInTheDocument();
        expect(screen.getByTestId("error")).toHaveTextContent("");
    });

    it("reports an unavailable history", async () => {
        historyProbe.list = () => Promise.reject(new Error("no db"));
        renderHarness();
        await waitFor(() =>
            expect(screen.getByTestId("error")).toHaveTextContent(
                "History is unavailable in this browser.",
            ),
        );
    });

    it("adds an entry and refreshes", async () => {
        const user = userEvent.setup();
        const list = vi.fn(() =>
            Promise.resolve([
                {
                    id: "id-1",
                    expression: list.mock.calls.length > 1 ? "5+5" : "2+3",
                    resultLatex: "",
                    createdAt: 1,
                },
            ]),
        );
        const add = vi.fn(() => Promise.resolve());
        historyProbe.list = list;
        historyProbe.add = add;
        renderHarness();
        await screen.findByText("2+3");
        await user.click(screen.getByRole("button", { name: "add" }));
        expect(add).toHaveBeenCalledWith("2+3", "5");
        expect(await screen.findByText("5+5")).toBeInTheDocument();
    });

    it("reports a failed save", async () => {
        const user = userEvent.setup();
        historyProbe.add = () => Promise.reject(new Error("quota"));
        renderHarness();
        await user.click(screen.getByRole("button", { name: "add" }));
        await waitFor(() =>
            expect(screen.getByTestId("error")).toHaveTextContent("Could not save to history."),
        );
    });

    it("removes an entry and reports failures", async () => {
        const user = userEvent.setup();
        const remove = vi.fn(() => Promise.resolve());
        historyProbe.remove = remove;
        renderHarness();
        await user.click(screen.getByRole("button", { name: "remove" }));
        expect(remove).toHaveBeenCalledWith("id-1");

        remove.mockRejectedValueOnce(new Error("gone"));
        await user.click(screen.getByRole("button", { name: "remove" }));
        await waitFor(() =>
            expect(screen.getByTestId("error")).toHaveTextContent("Could not remove the entry."),
        );
    });

    it("clears history and reports failures", async () => {
        const user = userEvent.setup();
        const clear = vi.fn(() => Promise.resolve());
        historyProbe.clear = clear;
        renderHarness();
        await user.click(screen.getByRole("button", { name: "clear" }));
        expect(clear).toHaveBeenCalledTimes(1);

        clear.mockRejectedValueOnce(new Error("gone"));
        await user.click(screen.getByRole("button", { name: "clear" }));
        await waitFor(() =>
            expect(screen.getByTestId("error")).toHaveTextContent("Could not clear history."),
        );
    });
});
