import { beforeEach, describe, expect, it, vi } from "vitest";
import {
    act,
    fireEvent,
    render,
    renderHook,
    screen,
    waitFor,
    within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Chart, EvalBuiltIn } from "function-plot";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { resetWorkspace, sendToGraph } from "../src/session/workspace.js";
import { defaultPoints, polygonMetrics } from "../src/graph/geometry.js";

const plotSpy = vi.hoisted(() => vi.fn());
const traceBridge = vi.hoisted(() => ({
    callback: null as ((x: number | null) => void) | null,
}));
const viewBridge = vi.hoisted(() => ({
    callback: null as ((x: [number, number], y: [number, number]) => void) | null,
}));
const downloadCsvSpy = vi.hoisted(() => vi.fn());

vi.mock("../src/ui/hooks/useFunctionPlot.js", () => ({
    useFunctionPlot: (
        _ref: unknown,
        onTrace?: (x: number | null) => void,
        onViewChange?: (x: [number, number], y: [number, number]) => void,
    ) => {
        traceBridge.callback = onTrace ?? null;
        viewBridge.callback = onViewChange ?? null;
        return { error: "", plot: plotSpy };
    },
}));

vi.mock("../src/graph/export.js", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../src/graph/export.js")>();
    return { ...actual, downloadCsv: downloadCsvSpy };
});

import { GraphPage, hexToHsv, hsvToHex } from "../src/ui/pages/GraphPage.js";
import { summarizeFeatures } from "../src/graph/features.js";
import { regionIntervals, regionPath, shadingPath } from "../src/graph/inequality.js";
import { parseCsv, toCsv } from "../src/graph/csv.js";
import { findParameters, normalizeExpression, parseExpression } from "../src/graph/expression.js";
import { analyzeFunction, findIntersections } from "../src/graph/analysis.js";
import { createEvaluator, createRegionEvaluator } from "../src/graph/evaluate.js";
import { regress } from "../src/graph/regression.js";
import { formatNumber } from "../src/graph/format.js";
import { serializeSvg } from "../src/graph/export.js";

const lastPlotConfig = () => {
    const calls = plotSpy.mock.calls;
    return calls[calls.length - 1]?.[0];
};

const renderGraph = () =>
    render(
        <I18nProvider>
            <GraphPage />
        </I18nProvider>,
    );

beforeEach(() => {
    plotSpy.mockClear();
    downloadCsvSpy.mockClear();
    traceBridge.callback = null;
    viewBridge.callback = null;
    resetWorkspace();
    sessionStorage.clear();
});

describe("Graph page", () => {
    it("rejects invalid ranges", async () => {
        const user = userEvent.setup();
        renderGraph();
        const xMin = screen.getByLabelText("X min");
        const xMax = screen.getByLabelText("X max");
        await user.clear(xMin);
        await user.type(xMin, "10");
        await user.clear(xMax);
        await user.type(xMax, "-10");
        expect(screen.getByText("Check the ranges")).toBeInTheDocument();
    });

    it("renders the default function", () => {
        renderGraph();
        expect(screen.getByLabelText("Functions")).toHaveValue("x^2");
    });

    it("expands comma separated input into multiple expressions", async () => {
        const user = userEvent.setup();
        renderGraph();
        await user.clear(screen.getByLabelText("Functions"));
        await user.type(screen.getByLabelText("Functions"), "x^2, sin(x)");
        await user.click(screen.getByRole("button", { name: "Plot" }));

        expect(screen.getByLabelText("Expression 2")).toHaveValue("sin(x)");
        await waitFor(() => {
            expect(lastPlotConfig()?.expressions).toHaveLength(2);
        });
    });

    it("adds and removes expressions", async () => {
        const user = userEvent.setup();
        renderGraph();
        await user.click(screen.getByRole("button", { name: "Add expression" }));
        expect(screen.getByLabelText("Expression 2")).toBeInTheDocument();

        await user.click(screen.getByLabelText("Remove expression 1"));
        expect(screen.queryByLabelText("Expression 2")).not.toBeInTheDocument();
        expect(screen.getByLabelText("Functions")).toBeInTheDocument();
    });

    it("toggles an expression's visibility", async () => {
        const user = userEvent.setup();
        renderGraph();
        const toggle = screen.getByRole("checkbox", { name: "Show expression 1" });
        expect(toggle).toBeChecked();
        await user.click(toggle);
        expect(toggle).not.toBeChecked();
    });

    it("shows parameter sliders for a, b and c", async () => {
        const user = userEvent.setup();
        renderGraph();
        expect(screen.queryByRole("slider", { name: "Parameter a" })).not.toBeInTheDocument();

        await user.clear(screen.getByLabelText("Functions"));
        await user.type(screen.getByLabelText("Functions"), "a*sin(b*x)");

        expect(screen.getByRole("slider", { name: "Parameter a" })).toBeInTheDocument();
        expect(screen.getByRole("slider", { name: "Parameter b" })).toBeInTheDocument();
        expect(screen.queryByRole("slider", { name: "Parameter c" })).not.toBeInTheDocument();
    });

    it("renders a table of values", () => {
        renderGraph();
        expect(screen.getByRole("columnheader", { name: "x" })).toBeInTheDocument();
        // header row + 11 samples
        expect(screen.getAllByRole("row")).toHaveLength(12);
        expect(screen.getAllByRole("row")[1]).toHaveAccessibleName("Row at x = -10");
    });

    it("applies a workspace seed once and not again after a remount", () => {
        sendToGraph(["sin(x)"]);
        const first = renderGraph();
        expect(screen.getByLabelText("Functions")).toHaveValue("sin(x)");
        first.unmount();
        renderGraph();
        // The handled revision survives the remount, so the seed is not replayed.
        expect(screen.getByLabelText("Functions")).toHaveValue("x^2");
    });

    it("reports a shaded area across a pole as undefined", async () => {
        const user = userEvent.setup();
        renderGraph();
        const input = screen.getByLabelText("Functions");
        await user.clear(input);
        await user.type(input, "1/x");
        await user.click(screen.getByRole("checkbox", { name: "Shade area" }));
        const from = screen.getByLabelText("From x");
        await user.clear(from);
        await user.type(from, "-1");
        const to = screen.getByLabelText("To x");
        await user.clear(to);
        await user.type(to, "1");
        expect(screen.getByText("Area: —")).toBeInTheDocument();
    });

    it("lists every visible explicit expression as a table column", async () => {
        const user = userEvent.setup();
        renderGraph();
        await user.clear(screen.getByLabelText("Functions"));
        await user.type(screen.getByLabelText("Functions"), "x^2, sin(x)");
        await user.click(screen.getByRole("button", { name: "Plot" }));

        expect(screen.getByRole("columnheader", { name: "x^2" })).toBeInTheDocument();
        expect(screen.getByRole("columnheader", { name: "sin(x)" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Export CSV" })).toBeEnabled();
    });

    it("shows a trace readout when hovering a table row", async () => {
        const user = userEvent.setup();
        renderGraph();
        const rows = screen.getAllByRole("row");
        await user.hover(rows[1]!);
        expect(screen.getByText(/x = -10,/)).toBeInTheDocument();
    });

    it("lets parameter ranges be edited", async () => {
        const user = userEvent.setup();
        renderGraph();
        await user.clear(screen.getByLabelText("Functions"));
        await user.type(screen.getByLabelText("Functions"), "a*x");

        const slider = screen.getByRole("slider", { name: "Parameter a" });
        expect(slider).toHaveAttribute("min", "-5");
        expect(slider).toHaveAttribute("max", "5");

        const min = screen.getByLabelText("a min");
        await user.clear(min);
        await user.type(min, "-2");
        const max = screen.getByLabelText("a max");
        await user.clear(max);
        await user.type(max, "3");

        const updated = screen.getByRole("slider", { name: "Parameter a" });
        expect(updated).toHaveAttribute("min", "-2");
        expect(updated).toHaveAttribute("max", "3");
    });

    it("shades opposite half-planes for y < f and y > f", () => {
        const geometry = {
            evaluate: (x: number): number => x,
            xMin: -10,
            xMax: 10,
            projectX: (x: number): number => x * 10 + 100,
            projectY: (y: number): number => 200 - y * 10,
            top: 0,
            bottom: 400,
            samples: 8,
        };
        const below = shadingPath({ ...geometry, orientation: "below" });
        const above = shadingPath({ ...geometry, orientation: "above" });

        expect(below).not.toEqual(above);
        // Below closes against the bottom edge, above against the top edge.
        expect(below).toContain(",400");
        expect(above).toContain(",0");
    });

    it("serializes table data as csv", () => {
        expect(
            toCsv(
                ["x", "y"],
                [
                    [1, 2],
                    [3, 4],
                ],
            ),
        ).toBe("x,y\n1,2\n3,4");
    });

    it("passes detected feature markers to the plot", async () => {
        const user = userEvent.setup();
        renderGraph();
        await user.clear(screen.getByLabelText("Functions"));
        await user.type(screen.getByLabelText("Functions"), "x^2-4");
        await waitFor(() => {
            const markers = lastPlotConfig()?.markers ?? [];
            expect(markers.length).toBeGreaterThan(0);
        });
    });

    it("summarizes features as markers", () => {
        const summary = summarizeFeatures(
            [{ id: "one", source: "x^2-4", color: "#000000", visible: true }],
            { a: 1, b: 1, c: 1 },
            -10,
            10,
        );
        expect(summary.intercepts.length).toBeGreaterThan(0);
        expect(summary.markers.length).toBeGreaterThan(0);
    });

    it("plots csv data and shows the regression fit", async () => {
        const user = userEvent.setup();
        renderGraph();
        await user.type(screen.getByLabelText("CSV data"), "1,2{enter}2,4{enter}3,6");
        await user.click(screen.getByRole("button", { name: "Add data" }));

        expect(screen.getByText(/R²/)).toBeInTheDocument();
        await waitFor(() => {
            expect(lastPlotConfig()?.points).toHaveLength(3);
            expect(lastPlotConfig()?.regression?.fn).toContain("x");
        });
    });

    it("reports unparseable csv data", async () => {
        const user = userEvent.setup();
        renderGraph();
        await user.type(screen.getByLabelText("CSV data"), "not,numbers");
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

    it("clamps parameters to the edited slider range", async () => {
        const user = userEvent.setup();
        renderGraph();
        await user.clear(screen.getByLabelText("Functions"));
        await user.type(screen.getByLabelText("Functions"), "a*x");

        const min = screen.getByLabelText("a min");
        await user.clear(min);
        await user.type(min, "2");

        await waitFor(() => {
            expect(lastPlotConfig()?.parameters?.a).toBe(2);
        });
    });

    it("traces using the chart's own coordinates", () => {
        renderGraph();
        expect(traceBridge.callback).not.toBeNull();
        act(() => traceBridge.callback?.(2));
        expect(screen.getByText(/x = 2,/)).toBeInTheDocument();
    });

    it("syncs the range fields with the chart viewport", () => {
        renderGraph();
        expect(viewBridge.callback).not.toBeNull();
        act(() => viewBridge.callback?.([-1, 1], [-2, 2]));
        expect(screen.getByLabelText("X min")).toHaveValue(-1);
        expect(screen.getByLabelText("X max")).toHaveValue(1);
        expect(screen.getByLabelText("Y min")).toHaveValue(-2);
        expect(screen.getByLabelText("Y max")).toHaveValue(2);
    });

    it("traces a table row from the keyboard", () => {
        renderGraph();
        fireEvent.focusIn(screen.getAllByRole("row")[1]!);
        expect(screen.getByText(/x = -10,/)).toBeInTheDocument();
    });

    it("keeps zooming precise for tiny ranges", async () => {
        const user = userEvent.setup();
        renderGraph();
        await user.clear(screen.getByLabelText("X min"));
        await user.type(screen.getByLabelText("X min"), "0.0001");
        await user.clear(screen.getByLabelText("X max"));
        await user.type(screen.getByLabelText("X max"), "0.005");

        await user.click(screen.getByRole("button", { name: "Zoom in" }));
        expect(screen.queryByText("Check the ranges")).not.toBeInTheDocument();
    });

    it("leaves non-finite table values out of the exported csv", async () => {
        const user = userEvent.setup();
        renderGraph();
        await user.clear(screen.getByLabelText("Functions"));
        await user.type(screen.getByLabelText("Functions"), "1/x");
        await user.click(screen.getByRole("button", { name: "Export CSV" }));

        const content = String(downloadCsvSpy.mock.calls[0]?.[0] ?? "");
        expect(content).not.toContain("undefined");
        const zeroRow = content.split("\n").find((row) => row.startsWith("0,"));
        expect(zeroRow).toBe("0,");
    });
});

describe("graph expression parsing", () => {
    it("normalizes implicit multiplication and constants", () => {
        expect(normalizeExpression("2pi")).toBe("2*PI");
        expect(createEvaluator(normalizeExpression("2pi"), "x")(0)).toBeCloseTo(2 * Math.PI);
        expect(createEvaluator(normalizeExpression("2x"), "x")(3)).toBe(6);
        expect(createEvaluator(normalizeExpression("x(x+1)"), "x")(2)).toBe(6);
    });

    it("round-trips hex colours through hsv", () => {
        for (const hex of [
            "#00A6A6",
            "#FF8C00",
            "#000000",
            "#FFFFFF",
            "#C42B1C",
            "#0000FF",
            "#80FF00",
            "#00FF80",
            "#FF00FF",
        ]) {
            expect(hsvToHex(hexToHsv(hex)).toLowerCase()).toBe(hex.toLowerCase());
        }
        expect(hexToHsv("#FF0000")).toEqual({ h: 0, s: 1, v: 1 });
    });

    it("keeps scientific notation intact", () => {
        const parsed = parseExpression("1e-3");
        expect(createEvaluator(parsed.primary, "x")(0)).toBeCloseTo(0.001);
    });

    it("finds parameters next to digits but not inside names", () => {
        expect(findParameters("2a")).toEqual(["a"]);
        expect(findParameters("a*sin(b*x)")).toEqual(["a", "b"]);
        expect(findParameters("abs(x)")).toEqual([]);
        expect(findParameters("max(a,b)")).toEqual(["a", "b"]);
    });

    it("classifies the supported curve kinds", () => {
        expect(parseExpression("(cos(t), sin(t))").kind).toBe("parametric");
        expect(parseExpression("x = y^2").kind).toBe("xOfY");
        expect(parseExpression("r = 1 + cos(theta)").kind).toBe("polar");
        expect(parseExpression("x^2 + y^2 = 25").kind).toBe("implicit");
        expect(parseExpression("y = x^2").kind).toBe("explicit");
    });

    it("only treats r-based expressions as polar", () => {
        const sine = parseExpression("sin(theta)");
        expect(sine.kind).toBe("explicit");
        expect(createEvaluator(sine.primary, "x")(Math.PI / 2)).toBeCloseTo(1);
        expect(parseExpression("theta^2").kind).toBe("explicit");
        expect(parseExpression("r*cos(theta)").kind).toBe("polar");
    });

    it("orients inequalities toward the shaded half-plane", () => {
        expect(parseExpression("y < x").orientation).toBe("below");
        expect(parseExpression("y > x").orientation).toBe("above");
        expect(parseExpression("x < y").orientation).toBe("above");
        expect(parseExpression("x > y").orientation).toBe("below");
    });

    it("reports unbalanced parentheses instead of failing silently", () => {
        expect(parseExpression("sin(").error).toMatch(/Unbalanced/);
        expect(parseExpression("(x+1").error).toMatch(/Unbalanced/);
        expect(parseExpression("sin(x)").error).toBe("");
    });

    it("evaluates outside the domain as NaN", () => {
        expect(createEvaluator("1/x", "x")(0)).toBeNaN();
        expect(createEvaluator("sqrt(x)", "x")(-1)).toBeNaN();
        expect(createEvaluator("log(x)", "x")(0)).toBeNaN();
        expect(createEvaluator("x^400", "x")(10)).toBeNaN();
    });
});

describe("graph analysis", () => {
    it("detects vertical asymptotes even on the default range", () => {
        const reciprocal = analyzeFunction(createEvaluator("1/x", "x"), -10, 10);
        expect(reciprocal.verticalAsymptotes).toHaveLength(1);
        expect(Math.abs(reciprocal.verticalAsymptotes[0]!)).toBeLessThan(1e-3);

        const tangent = analyzeFunction(createEvaluator("tan(x)", "x"), -10, 10);
        expect(tangent.verticalAsymptotes.length).toBeGreaterThanOrEqual(4);

        const identity = analyzeFunction(createEvaluator("x", "x"), -10, 10);
        expect(identity.verticalAsymptotes).toHaveLength(0);
    });

    it("does not mistake a straight line for a horizontal asymptote", () => {
        const line = analyzeFunction(createEvaluator("0.001*x", "x"), -10, 10);
        expect(line.horizontalAsymptotes).toHaveLength(0);

        const constant = analyzeFunction(createEvaluator("5", "x"), -10, 10);
        expect(constant.horizontalAsymptotes).toEqual([5]);

        const decaying = analyzeFunction(createEvaluator("exp(-x)", "x"), -10, 10);
        expect(decaying.horizontalAsymptotes).toHaveLength(1);
        expect(Math.abs(decaying.horizontalAsymptotes[0]!)).toBeLessThan(1e-3);
    });

    it("reports only real extrema at the right height for high-frequency curves", () => {
        const report = analyzeFunction(createEvaluator("sin(50*x)", "x"), -10, 10);
        expect(report.minima.length + report.maxima.length).toBeGreaterThan(0);
        for (const point of [...report.minima, ...report.maxima]) {
            expect(Math.abs(Math.abs(point.y) - 1)).toBeLessThan(0.01);
        }
    });

    it("finds tangential roots where the curve only touches the axis", () => {
        const parabola = analyzeFunction(createEvaluator("x^2", "x"), -10, 10);
        expect(parabola.xIntercepts.some((x) => Math.abs(x) < 1e-3)).toBe(true);

        const shifted = analyzeFunction(createEvaluator("(x-2)^2", "x"), -10, 10);
        expect(shifted.xIntercepts.some((x) => Math.abs(x - 2) < 1e-2)).toBe(true);
    });

    it("finds tangential intersections between touching curves", () => {
        const points = findIntersections(
            createEvaluator("x^2", "x"),
            createEvaluator("0", "x"),
            -10,
            10,
        );
        expect(points.some((point) => Math.abs(point.x) < 1e-3)).toBe(true);
    });

    it("uses symbolic limits for slow-converging horizontal asymptotes", () => {
        const reciprocal = analyzeFunction(createEvaluator("1/x", "x"), -10, 10, {
            expression: "1/x",
        });
        expect(reciprocal.horizontalAsymptotes).toContain(0);

        const rational = analyzeFunction(createEvaluator("x/(x+1)", "x"), -10, 10, {
            expression: "x/(x+1)",
        });
        expect(rational.horizontalAsymptotes).toContain(1);

        const tangent = analyzeFunction(createEvaluator("tan(x)", "x"), -10, 10, {
            expression: "tan(x)",
        });
        expect(tangent.horizontalAsymptotes).toHaveLength(0);

        const line = analyzeFunction(createEvaluator("0.001*x", "x"), -10, 10, {
            expression: "0.001*x",
        });
        expect(line.horizontalAsymptotes).toHaveLength(0);
    });
});

describe("graph features", () => {
    it("never stacks markers on the same point", () => {
        const summary = summarizeFeatures(
            [{ id: "one", source: "x^2", color: "#000000", visible: true }],
            {},
            -10,
            10,
        );
        const positions = summary.markers.map(
            (marker) => `${Number(marker.x.toFixed(3))},${Number(marker.y.toFixed(3))}`,
        );
        expect(new Set(positions).size).toBe(positions.length);
    });

    it("emits an asymptote marker for a pole", () => {
        const summary = summarizeFeatures(
            [{ id: "one", source: "1/x", color: "#000000", visible: true }],
            {},
            -10,
            10,
        );
        expect(summary.markers.some((marker) => marker.kind === "vertical-asymptote")).toBe(true);
    });
});

describe("graph regression", () => {
    it("fails cleanly on overflowing data instead of emitting undefined", () => {
        const points = [
            { x: 1e200, y: 1 },
            { x: 2e200, y: 2 },
            { x: 3e200, y: 3 },
        ];
        for (const kind of ["linear", "quadratic", "exponential"] as const) {
            const result = regress(points, kind);
            expect(result.error).not.toBe("");
            expect(result.expression).not.toContain("undefined");
            expect(Number.isFinite(result.r2)).toBe(true);
        }
    });

    it("solves ordinary fits", () => {
        const line = regress(
            [
                { x: 0, y: 1 },
                { x: 1, y: 3 },
                { x: 2, y: 5 },
            ],
            "linear",
        );
        expect(line.error).toBe("");
        expect(line.r2).toBeCloseTo(1);

        const constant = regress(
            [
                { x: 0, y: 2 },
                { x: 1, y: 2 },
                { x: 2, y: 2 },
            ],
            "linear",
        );
        expect(constant.error).toBe("");
        expect(constant.r2).toBe(1);
    });

    it("rejects a singular quadratic system", () => {
        const result = regress(
            [
                { x: 0, y: 1 },
                { x: 0, y: 2 },
                { x: 0, y: 3 },
            ],
            "quadratic",
        );
        expect(result.error).not.toBe("");
    });
});

describe("graph csv", () => {
    it("reads the first two numeric columns from any separator", () => {
        expect(parseCsv("x,y\n1,2\n3;4\n5\t6").points).toEqual([
            { x: 1, y: 2 },
            { x: 3, y: 4 },
            { x: 5, y: 6 },
        ]);
        expect(parseCsv("1,2,3").points).toEqual([{ x: 1, y: 2 }]);
        expect(parseCsv("Infinity,2").error).not.toBe("");
        expect(parseCsv("  \n").error).not.toBe("");
    });

    it("escapes cells that contain separators or quotes", () => {
        expect(toCsv(["a", "b"], [["x,y", 'say "hi"']])).toBe('a,b\n"x,y","say ""hi"""');
    });

    it("keeps quoted cells together, including escaped quotes", () => {
        // A naive split would read this as x=1, y=5; the quoted cell is "1,5".
        expect(parseCsv('"1,5",2').points).toEqual([]);
        expect(parseCsv('"3",4').points).toEqual([{ x: 3, y: 4 }]);
        expect(parseCsv('1,2\n"say ""hi""",3').points).toEqual([{ x: 1, y: 2 }]);
    });
});

describe("graph shading", () => {
    const geometry = (evaluate: (x: number) => number, samples: number) => ({
        evaluate,
        orientation: "below" as const,
        xMin: -10,
        xMax: 10,
        projectX: (x: number): number => x * 10 + 100,
        projectY: (y: number): number => 200 - y * 10,
        top: 0,
        bottom: 400,
        samples,
    });

    it("splits the shaded area at a pole instead of smearing across it", () => {
        const path = shadingPath(geometry(createEvaluator("1/x", "x"), 100));
        expect((path.match(/M /g) ?? []).length).toBe(2);
    });

    it("splits at a pole even when no sample lands exactly on it", () => {
        const path = shadingPath(geometry(createEvaluator("1/x", "x"), 99));
        expect((path.match(/M /g) ?? []).length).toBe(2);
    });

    it("keeps a steep continuous curve in one piece", () => {
        const path = shadingPath(geometry((x: number): number => 100 * x, 99));
        expect((path.match(/M /g) ?? []).length).toBe(1);
    });
});

describe("graph region shading", () => {
    it("shades a vertical half-plane for x < 2", () => {
        expect(regionIntervals((x) => x - 2, true, 0, -10, 10, 200)).toEqual([[-10, 10]]);
        expect(regionIntervals((x) => x - 2, true, 5, -10, 10, 200)).toEqual([]);
    });

    it("shades between the bounds for x^2 < 4", () => {
        const inside = regionIntervals((x) => x * x - 4, true, 0, -10, 10, 200);
        expect(inside).toHaveLength(1);
        expect(inside[0]![0]).toBeCloseTo(-10);
        expect(inside[0]![1]).toBeCloseTo(10);
        expect(regionIntervals((x) => x * x - 4, true, 3, -10, 10, 200)).toEqual([]);
    });

    it("shades 2y < x like y < x/2", () => {
        const region = regionIntervals((x, y) => 2 * y - x, true, -4, -10, 10, 200);
        const halfPlane = regionIntervals((x, y) => y - x / 2, true, -4, -10, 10, 200);
        expect(region).toHaveLength(1);
        expect(halfPlane).toHaveLength(1);
        expect(region[0]![1]).toBeCloseTo(-2, 1);
        expect(halfPlane[0]![1]).toBeCloseTo(region[0]![1], 1);
    });

    it("builds a region path clipped to the plot", () => {
        const path = regionPath({
            evaluate: (x) => x * x - 4,
            less: true,
            xMin: -10,
            xMax: 10,
            yMin: -10,
            yMax: 10,
            projectX: (x) => x * 10 + 100,
            projectY: (y) => 200 - y * 20,
            top: 0,
            bottom: 400,
            columns: 40,
            rows: 40,
        });
        expect(path).not.toBe("");
        const xs = [...path.matchAll(/[ML] (-?[\d.]+),/g)].map((match) => Number(match[1]));
        expect(Math.min(...xs)).toBeGreaterThanOrEqual(80 - 1);
        expect(Math.max(...xs)).toBeLessThanOrEqual(120 + 1);
        expect(path).toContain(",0");
        expect(path).toContain(",400");
    });

    it("evaluates a two-variable relation", () => {
        expect(createRegionEvaluator("2*y - x", {})(1, 3)).toBe(5);
    });
});

describe("graph export", () => {
    it("inlines computed colors into the exported svg", () => {
        const container = document.createElement("div");
        container.innerHTML = `<style>
            .curve { stroke: #00A6A6; fill: none; }
            text { fill: #123456; }
        </style>
        <svg xmlns="http://www.w3.org/2000/svg" width="100" height="50">
            <path class="curve" d="M0,0 L1,1"></path>
            <text x="0" y="10">hi</text>
        </svg>`;
        document.body.appendChild(container);

        const exported = serializeSvg(container);
        expect(exported).not.toBeNull();
        const parsed = new DOMParser().parseFromString(exported ?? "", "image/svg+xml");
        expect(parsed.querySelector("path")?.getAttribute("stroke")).toBe("rgb(0, 166, 166)");
        expect(parsed.querySelector("text")?.getAttribute("fill")).toBe("rgb(18, 52, 86)");

        container.remove();
    });
});

describe("graph formatting", () => {
    it("labels non-finite values", () => {
        expect(formatNumber(Number.NaN)).toBe("NaN");
        expect(formatNumber(Number.POSITIVE_INFINITY)).toBe("∞");
        expect(formatNumber(Number.NEGATIVE_INFINITY)).toBe("-∞");
        expect(formatNumber(-0)).toBe("0");
    });
});

describe("compiled evaluator", () => {
    const corpus = [
        "x^2",
        "sin(x)",
        "cos(x)",
        "2*x+1",
        "x/(x+1)",
        "1/x",
        "sqrt(x)",
        "abs(x)",
        "exp(-x)",
        "log(x)",
        "x^3-2*x+1",
        "sin(x)*cos(x)",
        "2^3^2",
        "-x^2",
        "(-x)^2",
        "3*x^2+2*x-1",
        "1e-3*x",
        "PI*x",
        "E^x",
        "tan(x)",
        "pow(x,3)",
        "min(x,2)",
        "max(x,2)",
        "x^0.5",
    ];
    const samples = [-2, -0.5, 0, 0.5, 1, 2, 3];

    const reference = (expression: string, x: number): number => {
        const result: unknown = EvalBuiltIn({ fn: expression, scope: {} }, "fn", { x });
        return typeof result === "number" && Number.isFinite(result) ? result : NaN;
    };

    for (const expression of corpus) {
        it(`matches function-plot for ${expression}`, () => {
            const compiled = createEvaluator(expression, "x");
            for (const x of samples) {
                const expected = reference(expression, x);
                const actual = compiled(x);
                if (Number.isNaN(expected)) {
                    expect(Number.isNaN(actual), `${expression} at ${x}`).toBe(true);
                } else {
                    expect(actual, `${expression} at ${x}`).toBeCloseTo(expected, 9);
                }
            }
        });
    }
});

describe("graph geometry", () => {
    it("measures a 3-4-5 triangle", () => {
        const metrics = polygonMetrics([
            { x: 0, y: 0 },
            { x: 3, y: 0 },
            { x: 0, y: 4 },
        ]);
        expect(metrics.area).toBeCloseTo(6);
        expect(metrics.perimeter).toBeCloseTo(12);
        expect(metrics.sides.map((side) => Number(side.toFixed(6)))).toEqual([3, 5, 4]);
        expect(metrics.angles[0]).toBeCloseTo(90);
    });

    it("measures a rectangle with square corners", () => {
        const metrics = polygonMetrics(defaultPoints("rectangle"));
        expect(metrics.area).toBeCloseTo(8);
        expect(metrics.perimeter).toBeCloseTo(12);
        for (const angle of metrics.angles) expect(angle).toBeCloseTo(90);
    });

    it("shows live metrics and a Solve handoff", () => {
        renderGraph();
        expect(screen.getByText("Sides")).toBeInTheDocument();
        expect(screen.getByText("Area")).toBeInTheDocument();
        const link = screen.getByRole("link", { name: "Send to Solve" });
        expect(link.getAttribute("href")).toContain("/solve?q=");
    });
});

describe("localized graph messages", () => {
    it("emits message keys instead of English text from the math modules", () => {
        const summary = summarizeFeatures(
            [{ id: "one", source: "x^2-4", color: "#000000", visible: true }],
            {},
            -10,
            10,
        );
        expect(summary.intercepts[0]?.key).toMatch(/^graph\.feature\./);
        expect(summary.markers[0]?.label.key).toMatch(/^graph\.marker\./);
        expect(parseCsv("nope").error).toBe("graph.csv.empty");
        expect(regress([{ x: 0, y: 1 }], "linear").error).toBe("graph.regression.needTwo");
        expect(parseExpression("sin(").errorKey).toBe("graph.error.unbalanced");
    });
});

describe("graph extras", () => {
    it("loads expressions handed off through the workspace", async () => {
        sendToGraph(["x^3"]);
        renderGraph();
        await waitFor(() => expect(screen.getByLabelText("Functions")).toHaveValue("x^3"));
    });

    it("enters present mode and leaves it with Escape", async () => {
        renderGraph();
        fireEvent.click(screen.getByRole("button", { name: "Present" }));
        const dialog = await screen.findByRole("dialog", {}, { timeout: 30_000 });
        expect(within(dialog).getByRole("button", { name: "Exit present" })).toBeInTheDocument();
        fireEvent.keyDown(dialog, { key: "Escape" });
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    });

    it("links each expression to Solve", async () => {
        const user = userEvent.setup();
        renderGraph();
        await user.clear(screen.getByLabelText("Functions"));
        await user.type(screen.getByLabelText("Functions"), "x^2-4");
        const link = screen.getByRole("link", { name: "Open in Solve" });
        expect(link.getAttribute("href")).toContain("q=x%5E2-4");
    });
});

describe("function plot hook", () => {
    const stubResizeObserver = (): void => {
        vi.stubGlobal(
            "ResizeObserver",
            class {
                observe(): void {}
                unobserve(): void {}
                disconnect(): void {}
            },
        );
    };

    const makeConfig = (source: string) => ({
        expressions: [{ id: "one", source, color: "#00A6A6", visible: true }],
        xRange: [-10, 10] as [number, number],
        yRange: [-10, 10] as [number, number],
        showGrid: true,
        showLabels: false,
        parameters: {},
        markers: [
            {
                kind: "vertical-asymptote" as const,
                x: 1,
                y: 0,
                label: "x = 1",
                color: "#8a8a8a",
            },
        ],
        points: [],
        regression: null,
        viewRevision: 0,
    });

    const cachedChart = (): { listenerCount: (event: string) => number } =>
        Object.values(Chart.cache)[0] as unknown as { listenerCount: (event: string) => number };

    it("draws annotations, follows the container width and cleans up", async () => {
        stubResizeObserver();
        for (const key of Object.keys(Chart.cache)) delete Chart.cache[key];

        const { useFunctionPlot } = await vi.importActual<
            typeof import("../src/ui/hooks/useFunctionPlot.js")
        >("../src/ui/hooks/useFunctionPlot.js");
        const container = document.createElement("div");
        document.body.appendChild(container);
        Object.defineProperty(container, "clientWidth", { value: 250, configurable: true });
        Object.defineProperty(container, "clientHeight", { value: 300, configurable: true });
        const ref = { current: container };
        const { result, unmount } = renderHook(() => useFunctionPlot(ref));

        await act(async () => {
            result.current.plot(makeConfig("x^2"));
        });
        await waitFor(() => expect(container.querySelector("svg")).toBeTruthy());

        expect(container.querySelectorAll("svg")).toHaveLength(1);
        expect(container.querySelector("svg")?.getAttribute("width")).toBe("250");
        expect(container.querySelectorAll("g.annotations")).toHaveLength(1);
        expect(Object.keys(Chart.cache)).toHaveLength(1);
        expect(cachedChart().listenerCount("after:draw")).toBe(1);
        const zoomListeners = cachedChart().listenerCount("all:zoom");
        expect(zoomListeners).toBeGreaterThanOrEqual(1);

        await act(async () => {
            result.current.plot(makeConfig("x^3"));
        });
        await act(async () => {
            result.current.plot(makeConfig("x^4"));
        });
        await waitFor(() => expect(container.querySelectorAll("svg")).toHaveLength(1));

        // A redraw must not pile another listener on the cached chart.
        expect(cachedChart().listenerCount("after:draw")).toBe(1);
        expect(cachedChart().listenerCount("all:zoom")).toBe(zoomListeners);
        expect(Object.keys(Chart.cache)).toHaveLength(1);

        unmount();
        expect(Object.keys(Chart.cache)).toHaveLength(0);
        container.remove();
    });
});
