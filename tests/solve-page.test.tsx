import { afterEach, describe, it, expect, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../src/ui/app/App.js";
import { ErrorBoundary } from "../src/ui/components/ErrorBoundary.js";
import { normalizePath } from "../src/ui/hooks/usePathRoute.js";
import { useTesseract } from "../src/ui/hooks/useTesseract.js";
import { SolverClient } from "../src/engine/SolverClient.js";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { diagnoseStep } from "../src/ui/pages/SolvePage.js";
import { encodeSolutionToken } from "../src/ui/lib/shareSolution.js";
import { classifyIntent } from "../src/input/intent.js";

// The PWA virtual module is supplied by the Vite plugin, which jsdom tests do not run.
vi.mock("virtual:pwa-register", () => ({ registerSW: () => () => undefined }));

const ocrProbe = vi.hoisted(() => ({ active: 0, max: 0, order: [] as string[] }));

vi.mock("../src/input/ScanCapture.js", () => ({
    ScanCapture: class {
        onProgress(): void {}
        async recognizeFromDataUrl(dataUrl: string): Promise<string> {
            ocrProbe.active++;
            ocrProbe.max = Math.max(ocrProbe.max, ocrProbe.active);
            await new Promise((resolve) => setTimeout(resolve, 5));
            ocrProbe.order.push(dataUrl);
            ocrProbe.active--;
            return dataUrl;
        }
        async terminate(): Promise<void> {}
    },
}));

afterEach(() => window.history.replaceState(null, "", "/"));

// jsdom ships no ResizeObserver, which Fluent's MessageBar needs.
if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
    } as unknown as typeof ResizeObserver;
}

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
        await user.click(screen.getByRole("tab", { name: "Editor" }));
        expect(document.querySelector("math-field")).not.toBeNull();
        await user.click(screen.getByRole("button", { name: "Close" }));
        expect(document.querySelector("math-field")).toBeNull();
    });
});

describe("Navigation", () => {
    it("switches pages through the tab bar", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("link", { name: "Tools" }));
        expect(
            await screen.findByRole("link", { name: "Tools", current: "page" }),
        ).toBeInTheDocument();
    });

    it("moves focus to the main content after navigation", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("link", { name: "Tools" }));
        await waitFor(() => expect(document.activeElement).toBe(document.querySelector("main")));
    });
});

describe("normalizePath", () => {
    it("strips the deployed base path and trailing slashes", () => {
        expect(normalizePath("/app/solve", "/app/")).toBe("/solve");
        expect(normalizePath("/app", "/app/")).toBe("/solve");
        expect(normalizePath("/app/graph/", "/app/")).toBe("/graph");
        expect(normalizePath("/app-other/x", "/app/")).toBe("/app-other/x");
        expect(normalizePath("/", "/")).toBe("/solve");
        expect(normalizePath("/solve/", "/")).toBe("/solve");
    });
});

describe("Solve page edge cases", () => {
    it("loads a shared expression once and keeps later edits", async () => {
        window.history.replaceState(null, "", "/?q=2%2B3");
        const user = userEvent.setup();
        render(<App />);
        const input = screen.getByLabelText("Math expression");
        await waitFor(() => expect(input).toHaveValue("2+3"));
        await user.clear(input);
        await user.type(input, "7+8");
        // A bootstrap effect that re-runs would restore the shared expression here.
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 25));
        });
        expect(input).toHaveValue("7+8");
    });

    it("ignores a solve that finishes after the input is cleared", async () => {
        let finish!: (result: Awaited<ReturnType<SolverClient["solve"]>>) => void;
        const pending = new Promise<Awaited<ReturnType<SolverClient["solve"]>>>((resolve) => {
            finish = resolve;
        });
        const solveSpy = vi.spyOn(SolverClient.prototype, "solve").mockReturnValueOnce(pending);
        const user = userEvent.setup();
        render(<App />);
        await user.type(screen.getByLabelText("Math expression"), "2+3");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        await user.click(screen.getByRole("button", { name: "Clear" }));
        await act(async () => {
            finish({ expression: "2+3", latex: "2+3", resultLatex: "5", raw: "5", steps: [] });
            await pending;
        });
        expect(screen.queryByText("Result")).not.toBeInTheDocument();
        expect(screen.queryByText("Solving")).not.toBeInTheDocument();
        solveSpy.mockRestore();
    });

    it("still solves a comma list that is not a linear system", async () => {
        const solveSpy = vi.spyOn(SolverClient.prototype, "solve").mockResolvedValueOnce({
            expression: "x^2 = 4, x = 2",
            latex: "",
            resultLatex: "x = 2",
            raw: "2",
            steps: [],
        });
        const user = userEvent.setup();
        render(<App />);
        await user.type(screen.getByLabelText("Math expression"), "x^2 = 4, x = 2");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(await screen.findByText("Result")).toBeInTheDocument();
        expect(screen.queryByText("Could not solve that system")).not.toBeInTheDocument();
        solveSpy.mockRestore();
    });

    it("shows the solver's own error message when it fails", async () => {
        const solveSpy = vi
            .spyOn(SolverClient.prototype, "solve")
            .mockRejectedValueOnce(new Error("Solving took too long and was stopped."));
        const user = userEvent.setup();
        render(<App />);
        await user.type(screen.getByLabelText("Math expression"), "2+3");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(
            await screen.findByText("Solving took too long and was stopped."),
        ).toBeInTheDocument();
        expect(screen.queryByText(/^Error:/)).not.toBeInTheDocument();
        solveSpy.mockRestore();
    });

    it("asks for work before checking it", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.type(screen.getByLabelText("Math expression"), "2x + 3 = 7");
        await user.click(screen.getByRole("switch", { name: "Check my work" }));
        await user.click(screen.getByRole("button", { name: "Check" }));
        expect(await screen.findByText("Add at least one line of work.")).toBeInTheDocument();
    });

    it("canonicalizes the route under the deployed base path", async () => {
        render(<App />);
        await waitFor(() =>
            expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
                "href",
                "https://richie-rich90454.github.io/math-solving/solve",
            ),
        );
    });

    it("shows an empty state in the command palette", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.keyboard("{Control>}k{/Control}");
        const input = await screen.findByPlaceholderText("Jump to a page");
        await user.type(input, "zzzz");
        expect(screen.getByText("No matching page")).toBeInTheDocument();
        await user.keyboard("{ArrowDown}{ArrowUp}{Enter}");
        expect(screen.getByPlaceholderText("Jump to a page")).toBeInTheDocument();
    });
});

describe("useTesseract", () => {
    function OcrHarness() {
        const ocr = useTesseract();
        return (
            <button
                type="button"
                onClick={() => {
                    void ocr.recognizeDataUrl("first");
                    void ocr.recognizeDataUrl("second");
                }}
            >
                run
            </button>
        );
    }

    it("runs OCR jobs one at a time", async () => {
        ocrProbe.active = 0;
        ocrProbe.max = 0;
        ocrProbe.order = [];
        const user = userEvent.setup();
        render(
            <I18nProvider>
                <OcrHarness />
            </I18nProvider>,
        );
        await user.click(screen.getByRole("button", { name: "run" }));
        await waitFor(() => expect(ocrProbe.order).toEqual(["first", "second"]));
        expect(ocrProbe.max).toBe(1);
    });
});

describe("Smart input", () => {
    it("computes a percentage phrase", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.type(screen.getByLabelText("Math expression"), "15% of 200");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        const card = screen.getByText("Result").closest(".result-card");
        expect(card).toHaveTextContent("30");
    });

    it("converts a mixed-unit sum", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.type(screen.getByLabelText("Math expression"), "5 km + 300 m in miles");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        const card = screen.getByText("Result").closest(".result-card");
        expect(card).toHaveTextContent("mi");
    });

    it("routes graph requests to the graph page", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.type(screen.getByLabelText("Math expression"), "graph y=x^2");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(
            await screen.findByRole("heading", { name: "Graph" }, { timeout: 15000 }),
        ).toBeInTheDocument();
    });

    it("opens the equation editor for pasted LaTeX", async () => {
        render(<App />);
        expect(document.querySelector("math-field")).toBeNull();
        fireEvent.paste(screen.getByLabelText("Math expression"), {
            clipboardData: { items: [], getData: () => "\\frac{1}{2}" },
        });
        expect(document.querySelector("math-field")).not.toBeNull();
    });

    it("restores a shared solution from the url", async () => {
        const token = await encodeSolutionToken({
            q: "2+3",
            c: "arithmetic",
            r: "5",
            raw: "5",
            s: [{ d: "Add", e: "5", l: "5" }],
        });
        window.history.replaceState(null, "", `/?s=${token}`);
        render(<App />);
        const input = screen.getByLabelText("Math expression");
        await waitFor(() => expect(input).toHaveValue("2+3"));
        const card = screen.getByText("Result").closest(".result-card");
        expect(card).toHaveTextContent("5");
    });
});

describe("Math keyboard templates", () => {
    it("inserts a fraction template with editable slots", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("tab", { name: "Keyboard" }));
        await user.click(screen.getByRole("button", { name: "Math keyboard" }));
        await user.click(screen.getByRole("button", { name: "Fraction" }));
        await user.type(screen.getByLabelText("Slot 1"), "1");
        await user.type(screen.getByLabelText("Slot 2"), "2");
        await user.click(screen.getByRole("button", { name: "Insert" }));
        expect(screen.getByLabelText("Math expression")).toHaveValue("(1)/(2)");
    });
});

describe("diagnoseStep", () => {
    it("accepts the real step", () => {
        expect(diagnoseStep("2x = 4", "2x = 4")).toBe("correct");
    });

    it("names common mistakes", () => {
        expect(diagnoseStep("2x = -4", "2x = 4")).toBe("sign");
        expect(diagnoseStep("2x", "2x + 3 = 7")).toBe("dropped");
        expect(diagnoseStep("4 = 2x", "2x = 4")).toBe("side");
        expect(diagnoseStep("x = 5", "2x = 4")).toBe("wrong");
    });
});

describe("classifyIntent", () => {
    it("recognizes commands and rewrites them for the solver", () => {
        expect(classifyIntent("solve 2x+3=7 for x").expression).toBe("2x+3=7");
        expect(classifyIntent("simplify 2(x+1)").expression).toBe("2(x+1)");
        expect(classifyIntent("derivative of sin(x)cos(x)").expression).toBe("d/dx (sin(x)cos(x))");
        expect(classifyIntent("mean of 4, 8, 15").expression).toBe("mean(4, 8, 15)");
        expect(classifyIntent("graph y=x^2").graph).toEqual(["y=x^2"]);
        expect(classifyIntent("\\frac{1}{2}").kind).toBe("latex");
    });

    it("computes series, limits and bounded integrals", () => {
        expect(classifyIntent("sum from k=1 to 5 of k").result?.raw).toBe("15");
        const limit = classifyIntent("limit of 1/x as x goes to infinity");
        expect(Number(limit.result?.raw)).toBeCloseTo(0, 5);
        const integral = classifyIntent("integral from 0 to 1 of x^2");
        expect(Number(integral.result?.raw)).toBeCloseTo(1 / 3, 3);
    });

    it("keeps plain math as a solve request", () => {
        expect(classifyIntent("2+3")).toEqual({ kind: "solve", expression: "2+3" });
        expect(classifyIntent("x^2 = 4").kind).toBe("solve");
    });
});

describe("ErrorBoundary", () => {
    let fail = true;

    function Boom() {
        if (fail) throw new Error("boom");
        return <p>recovered</p>;
    }

    it("recovers from a render error without reloading", async () => {
        const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
        fail = true;
        render(
            <ErrorBoundary>
                <Boom />
            </ErrorBoundary>,
        );
        expect(screen.getByText("Something went wrong")).toBeInTheDocument();
        fail = false;
        fireEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(screen.getByText("recovered")).toBeInTheDocument();
        consoleError.mockRestore();
    });
});
