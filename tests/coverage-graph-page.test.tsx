import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FeatureSummary } from "../src/graph/features.js";

// Rendering the full page is slow under a loaded parallel suite.
vi.setConfig({ testTimeout: 30_000 });

const hook = vi.hoisted(() => ({
    plot: vi.fn(),
    trace: null as ((x: number | null) => void) | null,
    view: null as ((x: [number, number], y: [number, number]) => void) | null,
    tangent: null as ((x: number) => { y: number; slope: number } | null) | null,
    error: "",
}));

vi.mock("../src/ui/hooks/useFunctionPlot.js", () => ({
    useFunctionPlot: (
        _ref: unknown,
        onTrace?: (x: number | null) => void,
        onViewChange?: (x: [number, number], y: [number, number]) => void,
        tangent?: (x: number) => { y: number; slope: number } | null,
    ) => {
        hook.trace = onTrace ?? null;
        hook.view = onViewChange ?? null;
        hook.tangent = tangent ?? null;
        return { error: hook.error, plot: hook.plot };
    },
}));

const downloads = vi.hoisted(() => ({
    csv: vi.fn(),
    svg: vi.fn(),
    png: vi.fn(),
}));

vi.mock("../src/graph/export.js", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../src/graph/export.js")>();
    return {
        ...actual,
        downloadCsv: downloads.csv,
        downloadSvg: downloads.svg,
        downloadPng: downloads.png,
    };
});

import { GraphPage } from "../src/ui/pages/GraphPage.js";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { resetWorkspace, sendToGraph } from "../src/session/workspace.js";

const renderGraph = () =>
    render(
        <I18nProvider>
            <GraphPage />
        </I18nProvider>,
    );

const stubMatchMedia = (matches: boolean): void => {
    vi.stubGlobal(
        "matchMedia",
        vi.fn(() => ({
            matches,
            media: "",
            onchange: null,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            addListener: vi.fn(),
            removeListener: vi.fn(),
            dispatchEvent: vi.fn(),
        })),
    );
};

const stubAnimationFrame = (): { flush: (now: number) => void } => {
    const queue: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
        queue.push(callback);
        return queue.length;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    return {
        flush: (now: number) => {
            const pending = queue.splice(0);
            act(() => {
                for (const callback of pending) callback(now);
            });
        },
    };
};

class FakeWorker {
    static instances: FakeWorker[] = [];
    onmessage: ((event: MessageEvent) => void) | null = null;
    onerror: (() => void) | null = null;
    posted: { id: number }[] = [];
    constructor() {
        FakeWorker.instances.push(this);
    }
    postMessage(data: { id: number }): void {
        this.posted.push(data);
    }
    terminate(): void {}
}

const workerSummary: FeatureSummary = {
    intercepts: [{ key: "graph.feature.xIntercept", params: { x: "1" } }],
    extrema: [],
    intersections: [],
    asymptotes: [],
    markers: [
        {
            kind: "x-intercept",
            x: 1,
            y: 0,
            color: "#000000",
            label: { key: "graph.marker.xIntercept", params: { x: "1" } },
        },
    ],
    errors: [{ key: "graph.feature.analyzeError", params: { expression: "x^2" } }],
};

const chooseOption = async (
    user: ReturnType<typeof userEvent.setup>,
    combobox: HTMLElement,
    option: string,
): Promise<void> => {
    await user.click(combobox);
    await user.click(await screen.findByRole("option", { name: option }));
};

beforeEach(() => {
    hook.plot.mockClear();
    hook.trace = null;
    hook.view = null;
    hook.tangent = null;
    hook.error = "";
    downloads.csv.mockReset();
    downloads.svg.mockReset();
    downloads.png.mockReset();
    FakeWorker.instances = [];
    resetWorkspace();
    sessionStorage.clear();
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe("Graph page coverage", () => {
    it("validates each range field and keeps zoom safe on invalid ranges", async () => {
        const user = userEvent.setup();
        renderGraph();

        const xMin = screen.getByLabelText("X min");
        fireEvent.change(xMin, { target: { value: "1e999" } });
        expect(screen.getByText("Enter a number for each range.")).toBeInTheDocument();

        await user.clear(xMin);
        await user.type(xMin, "10");
        expect(screen.getByText("X min must be less than x max.")).toBeInTheDocument();

        await user.clear(xMin);
        await user.type(xMin, "-10");
        const yMin = screen.getByLabelText("Y min");
        await user.clear(yMin);
        await user.type(yMin, "20");
        expect(screen.getByText("Y min must be less than y max.")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Zoom in" }));
        expect(screen.getByText("Y min must be less than y max.")).toBeInTheDocument();

        await user.clear(yMin);
        await user.type(yMin, "-10");
        await user.click(screen.getByRole("button", { name: "Zoom out" }));
        expect(screen.getByLabelText("X min")).not.toHaveValue(-10);
        await user.click(screen.getByRole("button", { name: "Reset view" }));
        expect(screen.getByLabelText("X min")).toHaveValue(-10);
    });

    it("edits, colors, hides and removes expressions", async () => {
        const user = userEvent.setup();
        renderGraph();

        // A single expression still goes through the expander untouched.
        await user.click(screen.getByRole("button", { name: "Plot" }));

        await user.click(screen.getByRole("button", { name: "Add expression" }));
        const second = screen.getByLabelText("Expression 2");
        await user.type(second, "sin(x), cos(x)");
        await user.type(second, "{enter}");
        expect(screen.getByLabelText("Expression 2")).toHaveValue("sin(x)");
        expect(screen.getByLabelText("Expression 3")).toHaveValue("cos(x)");

        const swatch = screen.getByRole("button", { name: "Color expression 3" });
        const before = swatch.style.backgroundColor;
        await user.click(swatch);
        fireEvent.change(document.querySelector(".fui-ColorSlider__input")!, {
            target: { value: "120" },
        });
        expect(
            screen.getByRole("button", { name: "Color expression 3" }).style.backgroundColor,
        ).not.toBe(before);
        const visibility = screen.getByRole("checkbox", { name: "Show expression 3" });
        await user.click(visibility);
        expect(visibility).not.toBeChecked();

        await user.click(screen.getByLabelText("Remove expression 3"));
        await user.click(screen.getByLabelText("Remove expression 2"));
        await user.click(screen.getByLabelText("Remove expression 1"));
        // Removing the last row leaves one fresh empty row.
        expect(screen.getByLabelText("Functions")).toHaveValue("");
    });

    it("drives parameter sliders, bounds and animation frames", async () => {
        const user = userEvent.setup();
        stubMatchMedia(false);
        const frames = stubAnimationFrame();
        renderGraph();

        const functions = screen.getByLabelText("Functions");
        await user.clear(functions);
        await user.type(functions, "a*x");

        const slider = screen.getByRole("slider", { name: "Parameter a" });
        fireEvent.change(slider, { target: { value: "2" } });

        const min = screen.getByLabelText("a min");
        await user.clear(min);
        // Empty bounds fall back to the defaults while invalid ones reset them.
        expect(screen.getByRole("slider", { name: "Parameter a" })).toHaveAttribute("min", "-5");
        const max = screen.getByLabelText("a max");
        await user.clear(max);
        expect(screen.getByRole("slider", { name: "Parameter a" })).toHaveAttribute("max", "5");
        await user.type(max, "-9");
        expect(screen.getByRole("slider", { name: "Parameter a" })).toHaveAttribute("min", "-5");
        expect(screen.getByRole("slider", { name: "Parameter a" })).toHaveAttribute("max", "5");

        const step = screen.getByLabelText("a step");
        await user.clear(step);
        expect(screen.getByRole("slider", { name: "Parameter a" })).toHaveAttribute("step", "0.01");
        await user.type(step, "0");
        expect(screen.getByRole("slider", { name: "Parameter a" })).toHaveAttribute("step", "0.01");
        await user.clear(step);
        await user.type(step, "0.5");
        await user.type(min, "-2");
        await user.clear(max);
        await user.type(max, "3");

        await user.click(screen.getByRole("button", { name: "Animate" }));
        frames.flush(100);
        frames.flush(110);
        frames.flush(200);
        expect(screen.getByRole("button", { name: "Stop" })).toBeInTheDocument();

        // Deleting the parameter expression stops the effect from animating.
        await user.clear(functions);
        frames.flush(300);
        expect(hook.plot).toHaveBeenCalled();
    });

    it("skips animation when the user prefers reduced motion", async () => {
        const user = userEvent.setup();
        stubMatchMedia(true);
        renderGraph();
        const functions = screen.getByLabelText("Functions");
        await user.clear(functions);
        await user.type(functions, "a*x");
        await user.click(screen.getByRole("button", { name: "Animate" }));
        expect(screen.getByRole("button", { name: "Stop" })).toBeInTheDocument();
    });

    it("traces rows with hover, focus, lock and a non-finite slope", async () => {
        const user = userEvent.setup();
        renderGraph();
        const functions = screen.getByLabelText("Functions");

        const firstRow = screen.getAllByRole("row")[1]!;
        await user.hover(firstRow);
        expect(screen.getByText(/x = -10,/)).toBeInTheDocument();
        await user.unhover(firstRow);
        expect(screen.getByText("Hover a row or the plot to trace values.")).toBeInTheDocument();

        fireEvent.focusIn(firstRow);
        expect(screen.getByText(/x = -10,/)).toBeInTheDocument();
        fireEvent.focusOut(firstRow);
        expect(screen.getByText("Hover a row or the plot to trace values.")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Lock trace" }));
        await user.hover(firstRow);
        expect(screen.getByText("Hover a row or the plot to trace values.")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Unlock trace" }));

        // x^400 overflows at the right edge: the slope line is omitted.
        await user.clear(functions);
        await user.type(functions, "x^400");
        const lastRow = screen.getByRole("row", { name: "Row at x = 10" });
        await user.hover(lastRow);
        expect(screen.getByText(/x = 10,/)).toBeInTheDocument();
        expect(screen.queryByText(/slope/)).not.toBeInTheDocument();
    });

    it("provides a tangent, rejects non-finite slopes and empty expression lists", async () => {
        const user = userEvent.setup();
        renderGraph();
        expect(hook.tangent).not.toBeNull();

        let point: { y: number; slope: number } | null = null;
        act(() => {
            point = hook.tangent!(2);
        });
        expect(point!.y).toBeCloseTo(4);
        expect(point!.slope).toBeCloseTo(4, 3);

        // sqrt(x) is finite at 0 but its central-difference slope is not.
        const functions = screen.getByLabelText("Functions");
        await user.clear(functions);
        await user.type(functions, "sqrt(x)");
        act(() => {
            expect(hook.tangent!(0)).toBeNull();
        });

        await user.clear(functions);
        act(() => {
            expect(hook.tangent!(1)).toBeNull();
        });
    });

    it("shows worker feature results and falls back without a worker", async () => {
        vi.stubGlobal("Worker", FakeWorker);
        renderGraph();
        await waitFor(() => expect(FakeWorker.instances).toHaveLength(1));
        const worker = FakeWorker.instances[0]!;
        await waitFor(() => expect(worker.posted.length).toBeGreaterThan(0));
        const id = worker.posted[worker.posted.length - 1]!.id;
        act(() => worker.onmessage?.({ data: { id, summary: workerSummary } } as MessageEvent));

        expect(screen.getByText("x-intercept (1, 0)")).toBeInTheDocument();
        expect(screen.getByText("Could not analyze x^2.")).toBeInTheDocument();
        const config = hook.plot.mock.calls[hook.plot.mock.calls.length - 1]?.[0];
        expect(config?.markers).toHaveLength(1);

        vi.unstubAllGlobals();
        const user = userEvent.setup();
        const functions = screen.getByLabelText("Functions");
        await user.clear(functions);
        await user.type(functions, "x^2-4");
        await waitFor(() => expect(screen.getByText(/x-intercept/)).toBeInTheDocument(), {
            timeout: 4000,
        });
    });

    it("exports the table and handles export failures", async () => {
        const user = userEvent.setup();
        renderGraph();

        await user.click(screen.getByRole("button", { name: "Export CSV" }));
        expect(downloads.csv).toHaveBeenCalledTimes(1);
        expect(screen.getByText(/Table exported as CSV/)).toBeInTheDocument();

        downloads.csv.mockImplementationOnce(() => {
            throw new Error("blocked");
        });
        await user.click(screen.getByRole("button", { name: "Export CSV" }));
        expect(screen.getByText(/Could not export the table/)).toBeInTheDocument();

        // Non-finite samples are exported as empty cells, not "undefined".
        const functions = screen.getByLabelText("Functions");
        await user.clear(functions);
        await user.type(functions, "1/x");
        await user.click(screen.getByRole("button", { name: "Export CSV" }));
        expect(
            String(downloads.csv.mock.calls[downloads.csv.mock.calls.length - 1]?.[0]),
        ).not.toContain("undefined");

        // A blank expression leaves nothing to tabulate.
        await user.clear(functions);
        expect(screen.getByText("Nothing to tabulate.")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Export CSV" })).toBeDisabled();
    });

    it("plots pasted data, switches regression kinds and reports fit errors", async () => {
        const user = userEvent.setup();
        renderGraph();
        const csv = screen.getByLabelText("CSV data");

        await user.type(csv, "1,2{enter}2,4{enter}3,9");
        await user.click(screen.getByRole("button", { name: "Add data" }));
        expect(screen.getByText(/R²/)).toBeInTheDocument();

        await chooseOption(user, screen.getByRole("combobox", { name: "Regression" }), "Quadratic");
        expect(screen.getByText(/R² =/).textContent).toContain("x^2");

        await user.click(screen.getByRole("button", { name: "Clear data" }));
        await user.type(csv, "1,-2{enter}2,-4");
        await user.click(screen.getByRole("button", { name: "Add data" }));
        await chooseOption(
            user,
            screen.getByRole("combobox", { name: "Regression" }),
            "Exponential",
        );
        expect(
            screen.getByText("Exponential regression needs positive y values."),
        ).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Clear data" }));
        await user.clear(csv);
        await user.type(csv, "nope");
        await user.click(screen.getByRole("button", { name: "Add data" }));
        expect(screen.getByText("Check the data")).toBeInTheDocument();
    });

    it("keeps the empty overlay off when only csv data is plotted", async () => {
        const user = userEvent.setup();
        renderGraph();
        await user.clear(screen.getByLabelText("Functions"));
        expect(screen.getByText("Nothing to plot")).toBeInTheDocument();
        await user.type(screen.getByLabelText("CSV data"), "1,2{enter}2,4");
        await user.click(screen.getByRole("button", { name: "Add data" }));
        expect(screen.queryByText("Nothing to plot")).not.toBeInTheDocument();
    });

    it("exports the plot as svg and png with every outcome", async () => {
        const user = userEvent.setup();
        renderGraph();

        downloads.svg.mockReturnValueOnce(true);
        await user.click(screen.getByRole("button", { name: "Export SVG" }));
        expect(screen.getByText(/SVG exported/)).toBeInTheDocument();

        downloads.svg.mockReturnValueOnce(false);
        await user.click(screen.getByRole("button", { name: "Export SVG" }));
        expect(screen.getByText(/Nothing to export yet/)).toBeInTheDocument();

        downloads.svg.mockImplementationOnce(() => {
            throw new Error("boom");
        });
        await user.click(screen.getByRole("button", { name: "Export SVG" }));
        expect(screen.getByText(/Could not export the graph/)).toBeInTheDocument();

        downloads.png.mockResolvedValueOnce(true);
        await user.click(screen.getByRole("button", { name: "Export PNG" }));
        await waitFor(() => expect(screen.getByText(/PNG exported/)).toBeInTheDocument());

        downloads.png.mockResolvedValueOnce(false);
        await user.click(screen.getByRole("button", { name: "Export PNG" }));
        await waitFor(() =>
            expect(screen.getByText(/Could not export the plot/)).toBeInTheDocument(),
        );

        downloads.png.mockRejectedValueOnce(new Error("canvas"));
        await user.click(screen.getByRole("button", { name: "Export PNG" }));
        await waitFor(() => expect(downloads.png).toHaveBeenCalledTimes(3));
    });

    // Fluent's dialog surface can be marked aria-hidden by the focus trap while
    // it settles, so role queries include hidden nodes and wait for a match.
    async function findButton(name: string): Promise<HTMLElement> {
        let found: HTMLElement | undefined;
        await waitFor(
            () => {
                const all = screen.queryAllByRole("button", { name, hidden: true });
                found = all[all.length - 1];
                expect(found).toBeDefined();
            },
            { timeout: 15000 },
        );
        return found!;
    }

    it("opens present mode, uses its controls and exits both ways", async () => {
        const user = userEvent.setup();
        renderGraph();

        await user.click(screen.getByRole("button", { name: "Present" }));
        await findButton("Exit present");

        downloads.svg.mockReturnValue(true);
        downloads.png.mockResolvedValue(true);
        await user.click(await findButton("Zoom in"));
        await user.click(await findButton("Zoom out"));
        await user.click(await findButton("Reset view"));
        await user.click(await findButton("Export SVG"));
        await user.click(await findButton("Export PNG"));
        await waitFor(() => expect(downloads.png).toHaveBeenCalled());

        downloads.png.mockRejectedValueOnce(new Error("canvas"));
        await user.click(await findButton("Export PNG"));
        await waitFor(() => expect(downloads.png).toHaveBeenCalledTimes(2));

        await user.click(await findButton("Exit present"));
        await waitFor(() =>
            expect(
                screen.queryAllByRole("button", { name: "Exit present", hidden: true }),
            ).toHaveLength(0),
        );

        await user.click(await findButton("Present"));
        // Non-Escape keys are ignored while presenting.
        fireEvent.keyDown(window, { key: "a" });
        fireEvent.keyDown(window, { key: "Escape" });
        await waitFor(() =>
            expect(
                screen.queryAllByRole("button", { name: "Exit present", hidden: true }),
            ).toHaveLength(0),
        );
    });

    it("exits present mode through the dialog's own open-change", async () => {
        const user = userEvent.setup();
        renderGraph();
        await user.click(screen.getByRole("button", { name: "Present" }));
        await findButton("Exit present");
        const surface = document.querySelector(".graph-present-surface");
        expect(surface).not.toBeNull();
        fireEvent.keyDown(surface!, { key: "Escape" });
        await waitFor(() =>
            expect(
                screen.queryAllByRole("button", { name: "Exit present", hidden: true }),
            ).toHaveLength(0),
        );
    });

    it("moves geometry vertices with the pointer and the keyboard", async () => {
        const user = userEvent.setup();
        renderGraph();

        const shape = screen.getByRole("combobox", { name: "Shape" });
        await chooseOption(user, shape, "Rectangle");
        expect(screen.getByText("Perimeter")).toBeInTheDocument();
        await chooseOption(user, shape, "Triangle");

        const canvas = screen.getByRole("group", {
            name: "Drag the vertices or use the arrow keys.",
        });
        canvas.getBoundingClientRect = () =>
            ({
                left: 0,
                top: 0,
                width: 240,
                height: 240,
                right: 240,
                bottom: 240,
                x: 0,
                y: 0,
            }) as DOMRect;

        let vertex = screen.getByRole("button", { name: "Vertex 1" });
        fireEvent.pointerDown(vertex, { clientX: 100, clientY: 100 });
        fireEvent.pointerMove(canvas, { clientX: 120, clientY: 120 });
        fireEvent.pointerUp(canvas);
        fireEvent.pointerMove(canvas, { clientX: 130, clientY: 130 });
        fireEvent.pointerLeave(canvas);

        for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]) {
            vertex = screen.getByRole("button", { name: "Vertex 1" });
            fireEvent.keyDown(vertex, { key });
            fireEvent.keyDown(vertex, { key, shiftKey: true });
        }
        fireEvent.keyDown(screen.getByRole("button", { name: "Vertex 1" }), { key: "a" });
        expect(screen.getByText("Area")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Send to Solve" })).toHaveAttribute(
            "href",
            expect.stringContaining("/solve?q="),
        );
    });

    it("applies a workspace seed once per revision", async () => {
        sendToGraph(["sin(x)", "cos(x)"]);
        const first = renderGraph();
        expect(screen.getByLabelText("Functions")).toHaveValue("sin(x)");
        expect(screen.getByLabelText("Expression 2")).toHaveValue("cos(x)");
        first.unmount();
        renderGraph();
        expect(screen.getByLabelText("Functions")).toHaveValue("x^2");
    });

    it("ignores an unreadable handled-seed marker", () => {
        const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
            throw new Error("storage disabled");
        });
        renderGraph();
        spy.mockRestore();
        expect(screen.getByLabelText("Functions")).toHaveValue("x^2");
    });

    it("toggles feature detection and shows a plot error", async () => {
        const user = userEvent.setup();
        hook.error = "graph.error.plotFailed";
        renderGraph();
        expect(screen.getByText("Could not draw the plot.")).toBeInTheDocument();
        await user.click(screen.getByRole("checkbox", { name: "Feature detection" }));
        expect(
            screen.getByText("No numeric features detected in the current window."),
        ).toBeInTheDocument();
    });

    it("keeps the range fields in sync with the chart viewport", () => {
        renderGraph();
        act(() => hook.view?.([-10, 10], [-10, 10]));
        expect(screen.getByLabelText("X min")).toHaveValue(-10);
        act(() => hook.view?.([-1, 1], [-2, 2]));
        expect(screen.getByLabelText("X min")).toHaveValue(-1);
        expect(screen.getByLabelText("Y max")).toHaveValue(2);

        // A non-finite viewport reported by the chart is rejected by the parser.
        act(() => hook.view?.([Infinity, 1], [-1, 1]));
        expect(screen.getByText("Enter a number for each range.")).toBeInTheDocument();
    });

    it("computes a finite shaded area and rejects undefined ones", async () => {
        const user = userEvent.setup();
        renderGraph();
        expect(screen.getByText("Area: —")).toBeInTheDocument();

        await user.click(screen.getByRole("checkbox", { name: "Shade area" }));
        const from = screen.getByLabelText("From x");
        const to = screen.getByLabelText("To x");
        await user.clear(from);
        await user.type(from, "0");
        await user.clear(to);
        await user.type(to, "2");
        expect(screen.getByText(/Area: \d/)).toBeInTheDocument();

        await user.clear(to);
        await user.type(to, "0");
        expect(screen.getByText("Area: —")).toBeInTheDocument();

        const functions = screen.getByLabelText("Functions");
        await user.clear(functions);
        await user.type(functions, "x*1e305");
        await user.clear(from);
        await user.type(from, "1");
        await user.clear(to);
        await user.type(to, "10");
        expect(screen.getByText("Area: —")).toBeInTheDocument();

        // A pole sampled inside the interval is reported as undefined.
        await user.clear(functions);
        await user.type(functions, "1/x");
        await user.clear(from);
        await user.type(from, "-1");
        await user.clear(to);
        await user.type(to, "1");
        expect(screen.getByText("Area: —")).toBeInTheDocument();

        // A pole between two samples shows up as a sign flip with a huge jump.
        await user.clear(functions);
        await user.type(functions, "tan(x)");
        await user.clear(from);
        await user.type(from, "1");
        await user.clear(to);
        await user.type(to, "2");
        expect(screen.getByText("Area: —")).toBeInTheDocument();
    });

    it("lists roots for the first curve and links to solve", async () => {
        const user = userEvent.setup();
        renderGraph();
        const functions = screen.getByLabelText("Functions");
        await user.clear(functions);
        await user.type(functions, "x^2-4");
        expect(screen.getByText(/Roots:/)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Solve this curve's roots" })).toHaveAttribute(
            "href",
            expect.stringContaining("q=x%5E2-4%20%3D%200"),
        );
        expect(screen.getByRole("link", { name: "Open in Solve" })).toHaveAttribute(
            "href",
            expect.stringContaining("q=x%5E2-4"),
        );
    });
});
