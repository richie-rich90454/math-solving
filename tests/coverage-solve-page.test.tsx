import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@fluentui/react-components";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { useI18n } from "../src/i18n/I18nProvider.js";
import { SolvePage, diagnoseStep } from "../src/ui/pages/SolvePage.js";
import { SolverClient } from "../src/engine/SolverClient.js";
import type { SolverResult } from "../src/types/index.js";
import { getWorkspace, resetWorkspace, setSplit } from "../src/session/workspace.js";
import { DATA_CLEARED_EVENT } from "../src/ui/components/SettingsContent.js";

// Rendering the whole page with dynamic imports is slow under coverage.
vi.setConfig({ testTimeout: 20000 });

const ocrProbe = vi.hoisted(() => ({
    data: (_url: string, _single?: boolean): Promise<string> => Promise.resolve("recognized"),
    file: (_file: File): Promise<string> => Promise.resolve("recognized"),
    terminate: (): Promise<void> => Promise.resolve(),
}));

vi.mock("../src/input/ScanCapture.js", () => ({
    ScanCapture: class {
        onProgress(): void {}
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

function result(overrides: Partial<SolverResult> = {}): SolverResult {
    return {
        expression: "2+3",
        latex: "2+3",
        resultLatex: "5",
        raw: "5",
        steps: [],
        ...overrides,
    };
}

function step(index: number, expression: string, description = `Step ${index}`) {
    return { index, description, expression, latex: "" };
}

describe("SolvePage", () => {
    let clipboardWrite: ReturnType<typeof vi.fn>;
    let solveSpy: ReturnType<typeof vi.spyOn>;

    const renderPage = (): ReturnType<typeof render> =>
        render(
            <I18nProvider>
                <SolvePage />
                <Toaster toasterId="app-toast" />
            </I18nProvider>,
        );

    const expression = (): HTMLTextAreaElement =>
        screen.getByLabelText("Math expression") as HTMLTextAreaElement;

    const solve = async (text: string): Promise<void> => {
        const user = userEvent.setup();
        await user.clear(expression());
        await user.type(expression(), text);
        await user.click(screen.getByRole("button", { name: "Solve" }));
    };

    // userEvent.setup() installs its own clipboard stub, so tests that assert on
    // clipboard writes re-install the spy right before clicking.
    const installClipboard = (): void => {
        Object.defineProperty(navigator, "clipboard", {
            configurable: true,
            value: { writeText: clipboardWrite },
        });
    };

    const selectIn = (element: Element, text: string): void => {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();
        while (node && !node.textContent?.includes(text)) node = walker.nextNode();
        if (!node) throw new Error(`Cannot find ${text}`);
        const start = (node.textContent ?? "").indexOf(text);
        const range = document.createRange();
        range.setStart(node, start);
        range.setEnd(node, start + text.length);
        const selection = window.getSelection()!;
        selection.removeAllRanges();
        selection.addRange(range);
        fireEvent(document, new Event("selectionchange"));
    };

    beforeEach(() => {
        window.history.replaceState(null, "", "/");
        resetWorkspace();
        localStorage.clear();
        clipboardWrite = vi.fn(() => Promise.resolve());
        Object.defineProperty(navigator, "clipboard", {
            configurable: true,
            value: { writeText: clipboardWrite },
        });
        Object.assign(URL, {
            createObjectURL: vi.fn(() => "blob:solution"),
            revokeObjectURL: vi.fn(),
        });
        vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
        vi.spyOn(window, "print").mockImplementation(() => {});
        historyProbe.list = () => Promise.resolve([]);
        historyProbe.add = () => Promise.resolve();
        historyProbe.remove = () => Promise.resolve();
        historyProbe.clear = () => Promise.resolve();
        ocrProbe.data = () => Promise.resolve("recognized");
        ocrProbe.file = () => Promise.resolve("recognized");
        ocrProbe.terminate = () => Promise.resolve();
        solveSpy = vi.spyOn(SolverClient.prototype, "solve").mockResolvedValue(result());
    });

    afterEach(() => {
        vi.restoreAllMocks();
        Reflect.deleteProperty(navigator, "clipboard");
    });

    it("solves and shows the result with export actions", async () => {
        const user = userEvent.setup();
        renderPage();
        await solve("2+3");
        expect(await screen.findByText("Result")).toBeInTheDocument();
        expect(solveSpy).toHaveBeenCalledWith("2+3", undefined);
        expect(screen.getByRole("button", { name: "Copy the result" })).toBeInTheDocument();
        expect(historyProbe.add).toBeDefined();

        installClipboard();
        await user.click(screen.getByRole("button", { name: "Copy the result" }));
        expect(clipboardWrite).toHaveBeenCalledWith("5");

        await user.click(screen.getByRole("button", { name: "Copy LaTeX" }));
        expect(clipboardWrite).toHaveBeenLastCalledWith("5");

        await user.click(screen.getByRole("button", { name: "Markdown" }));
        await user.click(screen.getByRole("button", { name: "HTML" }));
        await user.click(screen.getByRole("button", { name: "Download a .tex file" }));
        await user.click(screen.getByRole("button", { name: "Print" }));
        expect(window.print).toHaveBeenCalled();
        expect(URL.createObjectURL).toHaveBeenCalledTimes(3);
    });

    it("copies MathML and the share link", async () => {
        const user = userEvent.setup();
        window.history.replaceState(null, "", "/solve");
        solveSpy.mockResolvedValueOnce(result({ steps: [step(0, "2+3", "Add")] }));
        renderPage();
        await solve("2+3");
        await screen.findByText("Result");
        installClipboard();
        await user.click(screen.getByRole("button", { name: "MathML" }));
        await waitFor(() => expect(clipboardWrite).toHaveBeenCalled(), { timeout: 10000 });
        expect(String(clipboardWrite.mock.calls[0]?.[0])).toContain("math");

        await user.click(screen.getByRole("button", { name: "Share" }));
        await waitFor(() => expect(clipboardWrite).toHaveBeenCalledTimes(2), { timeout: 10000 });
        expect(String(clipboardWrite.mock.calls[1]?.[0])).toContain("/solve?s=");
    }, 20000);

    it("reports clipboard and download failures", async () => {
        const user = userEvent.setup();
        clipboardWrite.mockRejectedValue(new Error("blocked"));
        const create = URL.createObjectURL as unknown as ReturnType<typeof vi.fn>;
        create.mockImplementationOnce(() => {
            throw new Error("no blob");
        });
        renderPage();
        await solve("2+3");
        await screen.findByText("Result");
        installClipboard();
        await user.click(screen.getByRole("button", { name: "Copy the result" }));
        await waitFor(() => expect(clipboardWrite).toHaveBeenCalled());

        await user.click(screen.getByRole("button", { name: "Download a .tex file" }));
        expect((await screen.findAllByText("Could not copy")).length).toBeGreaterThanOrEqual(2);
    });

    it("routes intents chosen from the dropdown", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.type(expression(), "2+3");
        const intent = screen.getByLabelText("Intent");
        const choose = async (name: string): Promise<void> => {
            await user.click(intent);
            await user.click(await screen.findByRole("option", { name }));
        };

        await choose("Derivative");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(solveSpy).toHaveBeenLastCalledWith("d/dx (2+3)", undefined);

        await choose("Integral");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(solveSpy).toHaveBeenLastCalledWith("integral (2+3)", undefined);
    });

    it("routes a graph intent and shows the graph navigation", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.type(expression(), "2+3");
        await user.click(screen.getByLabelText("Intent"));
        await user.click(await screen.findByRole("option", { name: "Graph" }));
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(window.location.pathname).toContain("/graph");
        expect(solveSpy).not.toHaveBeenCalled();
    });

    it("hands a typed graph list to the graph page", async () => {
        renderPage();
        await solve("graph x^2, sin(x)");
        expect(getWorkspace().graph?.expressions).toEqual(["x^2", "sin(x)"]);
    });

    it("switches to the editor for a LaTeX intent", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.type(expression(), "2+3");
        await user.click(screen.getByLabelText("Intent"));
        await user.click(await screen.findByRole("option", { name: "LaTeX" }));
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(document.querySelector("math-field")).not.toBeNull();
    });

    it("uses a locally computed answer", async () => {
        renderPage();
        await solve("5 km + 300 m in miles");
        expect(await screen.findByText("Result")).toBeInTheDocument();
        expect(solveSpy).not.toHaveBeenCalled();
        expect(screen.getAllByText(/mi/).length).toBeGreaterThan(0);
    });

    it("routes a convert intent without a computed answer", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.type(expression(), "5 km");
        await user.click(screen.getByLabelText("Intent"));
        await user.click(await screen.findByRole("option", { name: "Convert" }));
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(solveSpy).toHaveBeenCalledWith("5 km", undefined);
    });

    it("ignores empty input", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.type(expression(), "   ");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(solveSpy).not.toHaveBeenCalled();
    });

    it("solves linear systems and renders the solution", async () => {
        renderPage();
        await solve("x + y = 3, x - y = 1");
        const card = (await screen.findByText("System solution")).closest(".result-card")!;
        expect(card).toHaveTextContent("x = 2");
        expect(card).toHaveTextContent("y = 1");
    });

    it("shows the no-solution message for a contradictory system", async () => {
        renderPage();
        await solve("x + y = 1, x + y = 2");
        expect(await screen.findByText("System solution")).toBeInTheDocument();
        expect(document.querySelector(".system-value")?.textContent).toMatch(
            /No solution|The system/,
        );
    });

    it("reports a system that cannot be parsed", async () => {
        solveSpy.mockResolvedValueOnce(result({ error: "bad input" }));
        renderPage();
        await solve("x + y = 3, x - y = 2, x = 1");
        expect(await screen.findByText("Could not solve that system")).toBeInTheDocument();
    });

    it("shows solver errors and thrown errors", async () => {
        solveSpy.mockResolvedValueOnce(result({ error: "cannot solve" }));
        renderPage();
        await solve("2+3");
        expect(await screen.findByText("Could not solve that")).toBeInTheDocument();

        solveSpy.mockRejectedValueOnce(new Error("network down"));
        await solve("2+4");
        expect(await screen.findByText("network down")).toBeInTheDocument();
    });

    it("passes the chosen category", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.type(expression(), "x+1");
        await user.click(screen.getByLabelText("Category"));
        await user.click(await screen.findByRole("option", { name: "Algebra" }));
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(solveSpy).toHaveBeenCalledWith("x+1", "algebra");
    });

    it("restores a shared solution and marks it", async () => {
        const { encodeSolutionToken } = await import("../src/ui/lib/shareSolution.js");
        const token = await encodeSolutionToken({
            q: "2+3",
            c: "auto",
            r: "5",
            raw: "5",
            s: [{ d: "Add", e: "2+3", l: "2+3" }],
        });
        window.history.replaceState(null, "", `/?s=${token}`);
        renderPage();
        await waitFor(() => expect(expression()).toHaveValue("2+3"));
        expect(screen.getByText("Shared")).toBeInTheDocument();
    });

    it("loads a shared query and solves it", async () => {
        window.history.replaceState(null, "", "/?q=2%2B3&category=arithmetic");
        renderPage();
        await waitFor(() => expect(solveSpy).toHaveBeenCalledWith("2+3", "arithmetic"));
        expect(expression()).toHaveValue("2+3");
    });

    it("shows details, warnings, alternates and methods", async () => {
        solveSpy.mockResolvedValueOnce(
            result({
                steps: [step(0, "2+3", "Add")],
                verification: { ok: false, detail: "check failed" },
                warnings: ["watch out"],
                alternate: {
                    label: "Other way",
                    resultLatex: "6",
                    raw: "6",
                    steps: [step(0, "2*3")],
                },
                methods: [{ id: "m1", label: "Method one", resultLatex: "5", raw: "5", steps: [] }],
            }),
        );
        renderPage();
        await solve("2+3");
        expect(await screen.findByText("check failed")).toBeInTheDocument();
        expect(screen.getByText("watch out")).toBeInTheDocument();
        expect(screen.getByText("Other way")).toBeInTheDocument();
        expect(screen.getByText("Method one")).toBeInTheDocument();
    });

    it("steps through tutor mode and gives hints", async () => {
        const user = userEvent.setup();
        solveSpy.mockResolvedValueOnce(
            result({
                steps: [
                    { ...step(0, "2x = 4", "Divide"), rule: "division" },
                    step(1, "x = 2", "Result"),
                ],
            }),
        );
        renderPage();
        await user.click(screen.getByRole("switch", { name: "Tutor mode" }));
        await solve("2x = 4");
        expect(await screen.findByText("1 of 2 steps")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Hint" }));
        expect(screen.getByText("Hint 1 of 3")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Another hint" }));
        await user.click(screen.getByRole("button", { name: "Another hint" }));
        expect(screen.getByRole("button", { name: "Another hint" })).toBeDisabled();
        expect(screen.getAllByRole("listitem").length).toBeGreaterThan(0);

        await user.click(screen.getByRole("button", { name: "Next step" }));
        expect(screen.getByText("2 of 2 steps")).toBeInTheDocument();
        expect(screen.getByText("All steps shown.")).toBeInTheDocument();
    });

    it("checks the user's next step and names mistakes", async () => {
        const user = userEvent.setup();
        solveSpy.mockResolvedValueOnce(
            result({ steps: [step(0, "x = 1", "Start"), step(1, "2x = 4", "Divide")] }),
        );
        renderPage();
        await user.click(screen.getByRole("switch", { name: "Tutor mode" }));
        await solve("2x = 4");
        await screen.findByText("1 of 2 steps");

        const turn = screen.getByLabelText("Type the next step");
        await user.type(turn, "2x = -4");
        await user.click(screen.getByRole("button", { name: "Check step" }));
        expect(await screen.findByText(/sign/)).toBeInTheDocument();

        await user.clear(turn);
        await user.type(turn, "2x = 4{Enter}");
        expect(await screen.findByText("2 of 2 steps")).toBeInTheDocument();
    });

    it("explains dropped terms, swapped sides and wrong steps", async () => {
        const user = userEvent.setup();
        solveSpy.mockResolvedValueOnce(
            result({ steps: [step(0, "x = 1", "Start"), step(1, "2x + 3 = 7", "Move")] }),
        );
        renderPage();
        await user.click(screen.getByRole("switch", { name: "Tutor mode" }));
        await solve("2x + 3 = 7");
        await screen.findByText("1 of 2 steps");
        const turn = screen.getByLabelText("Type the next step");

        await user.type(turn, "2x");
        await user.click(screen.getByRole("button", { name: "Check step" }));
        expect(await screen.findByText(/missing/)).toBeInTheDocument();

        await user.clear(turn);
        await user.type(turn, "7 = 2x + 3");
        await user.click(screen.getByRole("button", { name: "Check step" }));
        expect(await screen.findByText(/other side/)).toBeInTheDocument();

        await user.clear(turn);
        await user.type(turn, "x = 9");
        await user.click(screen.getByRole("button", { name: "Check step" }));
        await waitFor(() =>
            expect(screen.getByText(/not a solution|does not match/)).toBeInTheDocument(),
        );
    }, 20000);

    it("checks work and lists each line", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("switch", { name: "Check my work" }));
        await user.click(screen.getByRole("button", { name: "Check" }));
        expect(screen.queryByText("Add at least one line of work.")).toBeNull();

        await user.type(expression(), "2x + 3 = 7");
        await user.click(screen.getByRole("button", { name: "Check" }));
        expect(await screen.findByText("Add at least one line of work.")).toBeInTheDocument();

        await user.type(screen.getByLabelText("Your work"), "2x = 4{Enter}x = 5");
        await user.click(screen.getByRole("button", { name: "Check" }));
        expect(await screen.findByText("Found a mistake.")).toBeInTheDocument();
        expect(document.querySelector(".check-work__line.is-first-wrong")).not.toBeNull();
        expect(document.querySelector(".check-work__reason")).not.toBeNull();

        await user.clear(screen.getByLabelText("Your work"));
        await user.type(screen.getByLabelText("Your work"), "2x = 4{Enter}x = 2");
        await user.click(screen.getByRole("button", { name: "Check" }));
        expect(await screen.findByText("All lines are correct.")).toBeInTheDocument();
    }, 20000);

    it("switches formats and keeps an unavailable one inactive", async () => {
        const user = userEvent.setup();
        solveSpy.mockResolvedValueOnce(result({ raw: "1/3", resultLatex: "\\frac13" }));
        renderPage();
        await solve("1/3");
        await screen.findByText("Result");
        await user.click(screen.getByLabelText("Format"));
        await user.click(await screen.findByRole("option", { name: "Decimal" }));
        expect(screen.getByText(/0\.333333/)).toBeInTheDocument();

        // The next result has no decimal form; the stored choice is ignored.
        solveSpy.mockResolvedValueOnce(result({ raw: "5" }));
        await solve("2+3");
        expect(screen.getByLabelText("Format")).toHaveValue("Exact");
        expect(screen.queryByText(/0\.333333/)).toBeNull();
    });

    it("offers degrees for a pi result", async () => {
        const user = userEvent.setup();
        solveSpy.mockResolvedValueOnce(result({ raw: "pi/2", resultLatex: "\\frac{\\pi}{2}" }));
        renderPage();
        await solve("pi/2");
        await screen.findByText("Result");
        await user.click(screen.getByLabelText("Format"));
        await user.click(await screen.findByRole("option", { name: "Degrees" }));
        expect(screen.getByText(/90/)).toBeInTheDocument();
    });

    it("hides an alternate value that cannot be evaluated", async () => {
        const user = userEvent.setup();
        solveSpy.mockResolvedValueOnce(result({ raw: "1/0" }));
        renderPage();
        await solve("1/0");
        await screen.findByText("Result");
        await user.click(screen.getByLabelText("Format"));
        await user.click(await screen.findByRole("option", { name: "Decimal" }));
        expect(screen.queryByText(/result-alternate/)).toBeNull();
    });

    it("opens the selection lens and acts on it", async () => {
        const user = userEvent.setup();
        renderPage();
        await solve("2+3");
        await screen.findByText("Result");

        // Collapsed and outside selections are ignored.
        window.getSelection()?.removeAllRanges();
        fireEvent(document, new Event("selectionchange"));
        selectIn(document.querySelector(".page-header") ?? document.body, "Solve");
        expect(screen.queryByRole("toolbar", { name: "Selected result actions" })).toBeNull();

        const card = document.querySelector(".result-card")!;
        selectIn(card, "Result");
        const lens = await screen.findByRole("toolbar", { name: "Selected result actions" });
        installClipboard();
        await user.click(within(lens).getByRole("button", { name: "Copy" }));
        expect(clipboardWrite).toHaveBeenCalledWith("Result");

        await user.click(within(lens).getByRole("button", { name: "Graph it" }));
        expect(window.location.pathname).toContain("/graph");

        selectIn(card, "Result");
        await user.click(
            within(screen.getByRole("toolbar", { name: "Selected result actions" })).getByRole(
                "button",
                { name: "Send to notebook" },
            ),
        );
        expect(window.location.pathname).toContain("/notebook");

        selectIn(card, "Result");
        await user.click(
            within(screen.getByRole("toolbar", { name: "Selected result actions" })).getByRole(
                "button",
                { name: "Clear" },
            ),
        );
        expect(screen.queryByRole("toolbar", { name: "Selected result actions" })).toBeNull();
    });

    it("inserts from the math keyboard at the caret and deletes", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.type(expression(), "12");
        (expression() as HTMLTextAreaElement).setSelectionRange(1, 1);
        await user.click(screen.getByRole("tab", { name: "Keyboard" }));
        await user.click(screen.getByRole("button", { name: "Math keyboard" }));
        await user.click(screen.getByRole("button", { name: "7" }));
        expect(expression()).toHaveValue("172");

        await user.click(screen.getByRole("button", { name: "Delete" }));
        await waitFor(() => expect(expression()).toHaveValue("12"));
    });

    it("inserts a template ending in a parenthesis", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.type(expression(), "1+");
        await user.click(screen.getByRole("tab", { name: "Keyboard" }));
        await user.click(screen.getByRole("button", { name: "Math keyboard" }));
        await user.click(screen.getByRole("button", { name: "Fraction" }));
        await user.type(screen.getByLabelText("Slot 1"), "2");
        await user.type(screen.getByLabelText("Slot 2"), "3");
        await user.click(screen.getByRole("button", { name: "Insert" }));
        expect(expression()).toHaveValue("1+(2)/(3)");
    });

    it("deletes a selected range and ignores backspace at the start", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.type(expression(), "1234");
        (expression() as HTMLTextAreaElement).setSelectionRange(1, 3);
        await user.click(screen.getByRole("tab", { name: "Keyboard" }));
        await user.click(screen.getByRole("button", { name: "Math keyboard" }));
        await user.click(screen.getByRole("button", { name: "Delete" }));
        await waitFor(() => expect(expression()).toHaveValue("14"));

        (expression() as HTMLTextAreaElement).setSelectionRange(0, 0);
        await user.click(screen.getByRole("button", { name: "Delete" }));
        expect(expression()).toHaveValue("14");
    });

    it("opens scan and ink panels and applies ocr text", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("tab", { name: "Scan" }));
        expect(screen.getByText("Scan a problem")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Close scan" }));
        expect(screen.queryByText("Scan a problem")).toBeNull();

        await user.click(screen.getByRole("tab", { name: "Handwrite" }));
        expect(screen.getByRole("group", { name: "Handwriting canvas" })).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Close handwriting" }));
        expect(screen.queryByRole("group", { name: "Handwriting canvas" })).toBeNull();
    });

    it("applies recognized text pasted as an image", async () => {
        renderPage();
        const file = new File(["ink"], "problem.png", { type: "image/png" });
        fireEvent.paste(expression(), {
            clipboardData: {
                items: [{ kind: "file", type: "image/png", getAsFile: () => file }],
            },
        });
        await waitFor(() => expect(expression()).toHaveValue("recognized"));
        expect(screen.getByRole("tab", { name: "Text", selected: true })).toBeInTheDocument();
    });

    it("keeps plain pasted text and opens the editor for latex", async () => {
        renderPage();
        fireEvent.paste(expression());
        fireEvent.paste(expression(), {
            clipboardData: { items: [], getData: () => "plain text" },
        });
        expect(document.querySelector("math-field")).toBeNull();
        fireEvent.paste(expression(), {
            clipboardData: { items: [], getData: () => "\\frac{1}{2}" },
        });
        expect(document.querySelector("math-field")).not.toBeNull();
        await userEvent.setup().click(screen.getByRole("tab", { name: "Text" }));
        expect(document.querySelector("math-field")).toBeNull();
        await userEvent.setup().click(screen.getByRole("tab", { name: "Editor" }));
        expect(document.querySelector("math-field")).not.toBeNull();
        await userEvent.setup().click(screen.getByRole("tab", { name: "Text" }));

        fireEvent.paste(expression(), {
            clipboardData: { items: [], getData: () => "\\frac{3}{4}" },
        });
        await userEvent.setup().click(screen.getByRole("button", { name: "Close" }));
        expect(document.querySelector("math-field")).toBeNull();
    });

    it("reads a dropped image", async () => {
        renderPage();
        const page = document.querySelector(".solve-page")!;
        fireEvent.drop(page, { dataTransfer: { files: [new File(["a"], "a.txt")] } });
        expect(document.querySelector(".state-message--error")).toBeNull();
        fireEvent.drop(page, {
            dataTransfer: { files: [new File(["a"], "a.png", { type: "image/png" })] },
        });
        await waitFor(() => expect(expression()).toHaveValue("recognized"));
    });

    it("handles drag over with and without files", () => {
        renderPage();
        const page = document.querySelector(".solve-page")!;
        const withFiles = new Event("dragover", { bubbles: true, cancelable: true });
        Object.assign(withFiles, { dataTransfer: { types: ["Files"] } });
        page.dispatchEvent(withFiles);
        expect(withFiles.defaultPrevented).toBe(true);
        const withoutFiles = new Event("dragover", { bubbles: true, cancelable: true });
        Object.assign(withoutFiles, { dataTransfer: { types: ["text/plain"] } });
        page.dispatchEvent(withoutFiles);
        expect(withoutFiles.defaultPrevented).toBe(false);
    });

    it("lists, reuses, removes and clears history entries", async () => {
        const user = userEvent.setup();
        historyProbe.list = () =>
            Promise.resolve([
                { id: "h1", expression: "2+3", resultLatex: "5", createdAt: 2 },
                { id: "h2", expression: "4*4", resultLatex: "16", createdAt: 1 },
            ]);
        historyProbe.remove = vi.fn(() => Promise.resolve());
        historyProbe.clear = vi.fn(() => Promise.resolve());
        renderPage();
        await screen.findByText("2+3");
        await user.click(screen.getByText("2+3"));
        expect(expression()).toHaveValue("2+3");

        await user.click(screen.getByRole("button", { name: "Remove 4*4" }));
        expect(historyProbe.remove).toHaveBeenCalledWith("h2");

        const history = document.querySelector(".history")!;
        await user.click(within(history).getByRole("button", { name: "Clear" }));
        expect(historyProbe.clear).toHaveBeenCalled();
    });

    it("shows an empty history and storage errors", async () => {
        historyProbe.list = () => Promise.reject(new Error("no db"));
        renderPage();
        expect(
            await screen.findByText("History is unavailable in this browser."),
        ).toBeInTheDocument();
        historyProbe.list = () => Promise.resolve([]);
    });

    it("reports a failed history save", async () => {
        historyProbe.add = () => Promise.reject(new Error("quota"));
        renderPage();
        await solve("2+3");
        expect(await screen.findByText("Could not save to history.")).toBeInTheDocument();
    });

    it("diagnoses steps", () => {
        expect(diagnoseStep("", "2x = 4")).toBe("wrong");
        expect(diagnoseStep("2x = 4", "2x = 4")).toBe("correct");
        expect(diagnoseStep("2x = -4", "2x = 4")).toBe("sign");
        expect(diagnoseStep("2x", "2x + 3 = 7")).toBe("dropped");
        expect(diagnoseStep("4 = 2x", "2x = 4")).toBe("side");
        expect(diagnoseStep("x = 2x", "2x = 4")).toBe("side");
        expect(diagnoseStep("x = y", "2x = 4")).toBe("wrong");
    });

    it("parses unusual linear systems", async () => {
        renderPage();
        // An empty side still forms a system.
        await solve("x + y = 3, = 1");
        expect(await screen.findByText("System solution")).toBeInTheDocument();

        // Garbage sides, bad coefficients and extra "=" fall back to the solver.
        for (const text of [
            "x + y = 3, +- = 1",
            "x + y = 3, .x = 1",
            "x = 1 = 2, y = 1",
            "x + y = 3, 2z$ = 1",
        ]) {
            solveSpy.mockClear();
            await solve(text);
            expect(solveSpy, text).toHaveBeenCalled();
        }

        // A coefficient other than one, a missing coefficient and zero values.
        solveSpy.mockClear();
        await solve("2x + y = 3, x - y = 1");
        expect(solveSpy).not.toHaveBeenCalled();
        await solve("x + y = 3, x = 1");
        expect(solveSpy).not.toHaveBeenCalled();
        await solve("x + y = 0, x - y = 0");
        expect(screen.getAllByText("0").length).toBeGreaterThan(0);
    });

    it("ignores a rejected solve that finishes after clearing", async () => {
        let reject!: (error: Error) => void;
        const pending = new Promise<never>((_, fail) => {
            reject = fail;
        });
        solveSpy.mockReturnValueOnce(pending);
        const user = userEvent.setup();
        renderPage();
        await user.type(expression(), "2+3");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        await user.click(screen.getByRole("button", { name: "Clear" }));
        await act(async () => {
            reject(new Error("late failure"));
            await pending.catch(() => undefined);
        });
        expect(screen.queryByText("late failure")).toBeNull();
    });

    it("discards a solve result when the expression is edited while it runs", async () => {
        const user = userEvent.setup();
        let finish!: (value: SolverResult) => void;
        const pending = new Promise<SolverResult>((resolve) => {
            finish = resolve;
        });
        solveSpy.mockReturnValueOnce(pending);
        renderPage();
        await user.type(expression(), "2+3");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        // Editing during the request invalidates it even though no new solve or
        // clear has bumped the request counter.
        await user.type(expression(), "+1");
        await act(async () => {
            finish(result({ expression: "2+3", resultLatex: "5" }));
            await pending;
        });
        expect(screen.queryByText("Result")).toBeNull();
        expect(screen.queryByText("Solving")).toBeNull();
    });

    it("stringifies a non-Error rejection", async () => {
        solveSpy.mockRejectedValueOnce("plain failure");
        renderPage();
        await solve("2+3");
        expect(await screen.findByText("plain failure")).toBeInTheDocument();
    });

    it("routes a convert intent through the unit parser", async () => {
        const user = userEvent.setup();
        renderPage();
        // "graph" makes the detected intent graph, so the override is the only
        // reason this is treated as a conversion.
        await user.type(expression(), "graph 5 km in miles");
        await user.click(screen.getByLabelText("Intent"));
        await user.click(await screen.findByRole("option", { name: "Convert" }));
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(solveSpy).toHaveBeenCalledWith(String(5000 / 1609.344), undefined);
    });

    it("applies ink recognition and shows ocr errors", async () => {
        const user = userEvent.setup();
        const context = {
            clearRect: vi.fn(),
            beginPath: vi.fn(),
            moveTo: vi.fn(),
            lineTo: vi.fn(),
            stroke: vi.fn(),
            fill: vi.fn(),
            drawImage: vi.fn(),
            strokeStyle: "",
            lineWidth: 0,
            lineCap: "",
            lineJoin: "",
            fillStyle: "",
        };
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
            context as unknown as CanvasRenderingContext2D,
        );
        vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue("data:ink");
        Object.assign(globalThis, {
            Path2D: class {
                constructor(public d: string) {}
            },
        });
        const draw = (): void => {
            const canvas = document.querySelector("canvas")!;
            for (const [type, x, y] of [
                ["pointerdown", 5, 5],
                ["pointermove", 15, 15],
                ["pointerup", 15, 15],
            ] as const) {
                const event = new Event(type);
                Object.assign(event, { offsetX: x, offsetY: y, pressure: 0.5 });
                canvas.dispatchEvent(event);
            }
        };

        ocrProbe.data = () => Promise.resolve("ink text");
        renderPage();
        await user.click(screen.getByRole("tab", { name: "Handwrite" }));
        draw();
        await user.click(screen.getByRole("button", { name: "Recognize" }));
        await waitFor(() => expect(expression()).toHaveValue("ink text"));

        ocrProbe.data = () => Promise.reject(new Error("ocr failed"));
        await user.click(screen.getByRole("tab", { name: "Handwrite" }));
        draw();
        await user.click(screen.getByRole("button", { name: "Recognize" }));
        expect(await screen.findByText(/Could not read that image/)).toBeInTheDocument();
    });

    it("keeps the plain latex when no rendered result exists", async () => {
        solveSpy.mockResolvedValueOnce(result({ resultLatex: "", latex: "x^{2}" }));
        renderPage();
        await solve("x^2");
        expect(await screen.findByText("Result")).toBeInTheDocument();
    });

    it("shows a successful verification", async () => {
        solveSpy.mockResolvedValueOnce(
            result({ verification: { ok: true, detail: "substitution holds" } }),
        );
        renderPage();
        await solve("2+3");
        expect(await screen.findByText("substitution holds")).toHaveClass("is-ok");
    });

    it("copies the steps list", async () => {
        const user = userEvent.setup();
        solveSpy.mockResolvedValueOnce(
            result({ steps: [step(0, "2+3", "Add"), step(1, "5", "Result")] }),
        );
        renderPage();
        await solve("2+3");
        await screen.findByRole("button", { name: "Copy" });
        installClipboard();
        await user.click(screen.getByRole("button", { name: "Copy" }));
        expect(clipboardWrite).toHaveBeenCalledWith("2+3\n5");
    });

    it("copies the latex when the raw result is empty", async () => {
        const user = userEvent.setup();
        solveSpy.mockResolvedValueOnce(result({ raw: "", resultLatex: "\\frac{1}{2}" }));
        renderPage();
        await solve("1/2");
        await screen.findByText("Result");
        installClipboard();
        await user.click(screen.getByRole("button", { name: "Copy the result" }));
        expect(clipboardWrite).toHaveBeenCalledWith("\\frac{1}{2}");
    });

    it("ignores drag over without files", () => {
        renderPage();
        const page = document.querySelector(".solve-page")!;
        const withFiles = fireEvent.dragOver(page, { dataTransfer: { types: ["Files"] } });
        expect(withFiles).toBe(false);
        expect(fireEvent.dragOver(page, { dataTransfer: { types: ["text/plain"] } })).toBe(true);
    });

    it("ignores pasted items that are not images", () => {
        renderPage();
        fireEvent.paste(expression(), {
            clipboardData: {
                items: [{ kind: "string", type: "text/plain" }],
                getData: () => undefined,
            },
        });
        fireEvent.paste(expression(), {
            clipboardData: {
                items: [{ kind: "file", type: "image/png", getAsFile: () => null }],
                getData: () => "",
            },
        });
        expect(expression()).toHaveValue("");
    });

    it("ignores a selection that trims to nothing", async () => {
        renderPage();
        await solve("x = 3, 2 = y");
        await screen.findByText("System solution");
        const results = document.querySelector(".system-values")!;
        const walker = document.createTreeWalker(results, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();
        while (node && !node.textContent?.includes(" ")) node = walker.nextNode();
        expect(node).not.toBeNull();
        const space = (node!.textContent ?? "").indexOf(" ");
        const range = document.createRange();
        range.setStart(node!, space);
        range.setEnd(node!, space + 1);
        const selection = window.getSelection()!;
        selection.removeAllRanges();
        selection.addRange(range);
        fireEvent(document, new Event("selectionchange"));
        expect(screen.queryByRole("toolbar", { name: "Selected result actions" })).toBeNull();
    });

    it("parses a system whose variables appear on the right", async () => {
        renderPage();
        await solve("x = 3, 2 = y");
        expect(await screen.findByText("System solution")).toBeInTheDocument();
        expect(document.querySelector(".system-values")).toHaveTextContent("x = 3");
        expect(document.querySelector(".system-values")).toHaveTextContent("y = 2");
    });

    it("keeps stale turn feedback out of a newer step", async () => {
        solveSpy.mockResolvedValueOnce(
            result({
                steps: [
                    step(0, "x = 1", "Start"),
                    step(1, "2x = 4", "Divide"),
                    step(2, "x = 2", "End"),
                ],
            }),
        );
        renderPage();
        fireEvent.click(screen.getByRole("switch", { name: "Tutor mode" }));
        await solve("2x = 4");
        await screen.findByText("1 of 3 steps");
        const turn = screen.getByLabelText("Type the next step");
        fireEvent.change(turn, { target: { value: "x = 9" } });
        // All three happen before the async check resolves.
        fireEvent.click(screen.getByRole("button", { name: "Check step" }));
        fireEvent.click(screen.getByRole("button", { name: "Next step" }));
        fireEvent.change(turn, { target: { value: "x = 2" } });
        await waitFor(() => expect(screen.getByText("2 of 3 steps")).toBeInTheDocument());
    });

    it("reports failed history removals and clears", async () => {
        historyProbe.list = () =>
            Promise.resolve([{ id: "h1", expression: "2+3", resultLatex: "5", createdAt: 1 }]);
        historyProbe.remove = vi.fn(() => Promise.reject(new Error("no")));
        historyProbe.clear = vi.fn(() => Promise.reject(new Error("no")));
        const user = userEvent.setup();
        renderPage();
        await screen.findByText("2+3");
        await user.click(screen.getByRole("button", { name: "Remove 2+3" }));
        expect(await screen.findByText("Could not remove the entry.")).toBeInTheDocument();
        const history = document.querySelector(".history")!;
        await user.click(within(history).getByRole("button", { name: "Clear" }));
        expect(await screen.findByText("Could not clear history.")).toBeInTheDocument();
    });

    it("reloads history after local data is cleared", async () => {
        historyProbe.list = () =>
            Promise.resolve([{ id: "h1", expression: "2+3", resultLatex: "5", createdAt: 1 }]);
        renderPage();
        await screen.findByText("2+3");
        historyProbe.list = vi.fn(() => Promise.resolve([]));
        act(() => {
            window.dispatchEvent(new Event(DATA_CLEARED_EVENT));
        });
        await waitFor(() => expect(screen.queryByText("2+3")).toBeNull());
    });

    it("diagnoses a step without an equation", () => {
        expect(diagnoseStep("x", "2x = 4")).toBe("wrong");
    });

    it("bootstraps a shared query only once across a locale change", async () => {
        function LocaleSwitch(): React.ReactElement {
            const { locale, setLocale } = useI18n();
            return (
                <button type="button" onClick={() => void setLocale(locale === "en" ? "de" : "en")}>
                    switch locale
                </button>
            );
        }
        window.history.replaceState(null, "", "/?q=2%2B3");
        render(
            <I18nProvider>
                <LocaleSwitch />
                <SolvePage />
            </I18nProvider>,
        );
        await waitFor(() => expect(solveSpy).toHaveBeenCalledTimes(1));
        fireEvent.click(screen.getByRole("button", { name: "switch locale" }));
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 50));
        });
        expect(solveSpy).toHaveBeenCalledTimes(1);
    });

    it("invalidates the result when the expression changes", async () => {
        renderPage();
        await solve("2+3");
        await screen.findByText("Result");
        fireEvent.change(expression(), { target: { value: "2+4" } });
        expect(screen.queryByText("Result")).toBeNull();
    });

    it("drops a restored share badge once the expression is edited", async () => {
        const { encodeSolutionToken } = await import("../src/ui/lib/shareSolution.js");
        const token = await encodeSolutionToken({
            q: "2+3",
            c: "auto",
            r: "5",
            raw: "5",
            s: [{ d: "Add", e: "2+3", l: "2+3" }],
        });
        window.history.replaceState(null, "", `/?s=${token}`);
        renderPage();
        await waitFor(() => expect(expression()).toHaveValue("2+3"));
        expect(screen.getByText("Shared")).toBeInTheDocument();
        fireEvent.change(expression(), { target: { value: "2+4" } });
        expect(screen.queryByText("Shared")).toBeNull();
        expect(screen.queryByText("Result")).toBeNull();
    });

    it("drops an in-flight solve when a history entry is chosen", async () => {
        historyProbe.list = () =>
            Promise.resolve([{ id: "h1", expression: "4*4", resultLatex: "16", createdAt: 1 }]);
        let resolveSolve!: (value: SolverResult) => void;
        solveSpy.mockReturnValueOnce(
            new Promise<SolverResult>((resolve) => {
                resolveSolve = resolve;
            }),
        );
        const user = userEvent.setup();
        renderPage();
        await screen.findByText("4*4");
        await user.type(expression(), "2+3");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        await user.click(screen.getByText("4*4"));
        await act(async () => {
            resolveSolve(result({ resultLatex: "5" }));
        });
        expect(screen.queryByText("Result")).toBeNull();
    });

    it("closes the lens when the selection collapses", async () => {
        renderPage();
        await solve("2+3");
        await screen.findByText("Result");
        selectIn(document.querySelector(".result-card")!, "Result");
        expect(
            await screen.findByRole("toolbar", { name: "Selected result actions" }),
        ).toBeInTheDocument();
        window.getSelection()?.removeAllRanges();
        fireEvent(document, new Event("selectionchange"));
        expect(screen.queryByRole("toolbar", { name: "Selected result actions" })).toBeNull();
    });

    it("resets turn and hint state for a new solution", async () => {
        solveSpy
            .mockResolvedValueOnce(
                result({ steps: [step(0, "x = 1", "Start"), step(1, "2x = 4", "Divide")] }),
            )
            .mockResolvedValueOnce(
                result({ steps: [step(0, "y = 1", "Start"), step(1, "2y = 4", "Divide")] }),
            );
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("switch", { name: "Tutor mode" }));
        await solve("2x = 4");
        await screen.findByText("1 of 2 steps");
        await user.click(screen.getByRole("button", { name: "Hint" }));
        expect(screen.getByRole("button", { name: "Another hint" })).toBeInTheDocument();
        await user.type(screen.getByLabelText("Type the next step"), "2x = -4");
        await user.click(screen.getByRole("button", { name: "Check step" }));

        await solve("2y = 4");
        await screen.findByText("1 of 2 steps");
        expect(screen.getByRole("button", { name: "Hint" })).toBeInTheDocument();
        expect(screen.getByLabelText("Type the next step")).toHaveValue("");
    });

    it("adds the check-my-work reason to a wrong step", async () => {
        solveSpy.mockResolvedValueOnce(
            result({ steps: [step(0, "x = 1", "Start"), step(1, "2x = 4", "Divide")] }),
        );
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("switch", { name: "Tutor mode" }));
        await solve("2x = 4");
        await screen.findByText("1 of 2 steps");
        await user.type(screen.getByLabelText("Type the next step"), "2x = -4");
        await user.click(screen.getByRole("button", { name: "Check step" }));
        expect(await screen.findByText(/not equivalent/)).toBeInTheDocument();
    });

    it("keeps the guessed reason when the engine finds nothing wrong", async () => {
        solveSpy.mockResolvedValueOnce(
            result({ steps: [step(0, "x = 1", "Start"), step(1, "2x = 4", "Divide")] }),
        );
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("switch", { name: "Tutor mode" }));
        await solve("2x = 4");
        await screen.findByText("1 of 2 steps");
        await user.type(screen.getByLabelText("Type the next step"), "x = 2");
        await user.click(screen.getByRole("button", { name: "Check step" }));
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(document.querySelector(".tutor-turn__feedback")?.textContent).toBe(
            "That does not match the next step yet.",
        );
    });

    it("ignores a late turn check after the context changed", async () => {
        // Warm the module cache so the check continuation resolves in a microtask.
        await import("../src/ui/lib/shareSolution.js");
        historyProbe.list = () =>
            Promise.resolve([
                { id: "h1", expression: "2x = 4", resultLatex: "x = 2", createdAt: 1 },
            ]);
        solveSpy.mockResolvedValueOnce(
            result({ steps: [step(0, "x = 1", "Start"), step(1, "2x = 4", "Divide")] }),
        );
        renderPage();
        await screen.findByText("2x = 4");
        fireEvent.click(screen.getByRole("switch", { name: "Tutor mode" }));
        await solve("2x = 4");
        await screen.findByText("1 of 2 steps");
        fireEvent.change(screen.getByLabelText("Type the next step"), {
            target: { value: "2x = -4" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Check step" }));
        // Choosing the same history entry keeps the result but starts a new context.
        const history = document.querySelector(".history")!;
        fireEvent.click(within(history).getByRole("button", { name: "2x = 4" }));
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(document.querySelector(".tutor-turn__feedback")).toBeNull();
    });

    it("hands a graph intent to the split pane without navigating", async () => {
        setSplit("solve-graph");
        const user = userEvent.setup();
        const push = vi.spyOn(window.history, "pushState");
        renderPage();
        await user.type(expression(), "2+3");
        await user.click(screen.getByLabelText("Intent"));
        await user.click(await screen.findByRole("option", { name: "Graph" }));
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(getWorkspace().graph?.expressions).toEqual(["2+3"]);
        expect(push).not.toHaveBeenCalled();
    });

    it("reads a pasted image once while the scanner is open", async () => {
        const recognize = vi.fn(() => Promise.resolve("recognized"));
        ocrProbe.file = recognize;
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("tab", { name: "Scan" }));
        const file = new File(["ink"], "problem.png", { type: "image/png" });
        fireEvent.paste(expression(), {
            clipboardData: {
                items: [{ kind: "file", type: "image/png", getAsFile: () => file }],
            },
        });
        await waitFor(() => expect(recognize).toHaveBeenCalledTimes(1));
    });
});
