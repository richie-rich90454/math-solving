import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { Chart } from "function-plot";
import type { PlotConfig } from "../src/graph/types.js";
import type { GraphExpression } from "../src/graph/types.js";
import { parseCsv } from "../src/graph/csv.js";
import { normalizeExpression, parseExpression } from "../src/graph/expression.js";
import { createRegionEvaluator } from "../src/graph/evaluate.js";
import { analyzeFunction, findIntersections } from "../src/graph/analysis.js";
import { polygonMetrics, defaultPoints } from "../src/graph/geometry.js";
import { regress } from "../src/graph/regression.js";
import { createFeatureAnalyzer } from "../src/graph/analysisClient.js";
import { useFunctionPlot } from "../src/ui/hooks/useFunctionPlot.js";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe("parseCsv - column alignment", () => {
    it("does not shift an empty cell into the next column", () => {
        expect(parseCsv("x,y\n1,,3")).toEqual({ points: [], error: "graph.csv.empty" });
        expect(parseCsv("x,y\n1,2\n3,4").points).toEqual([
            { x: 1, y: 2 },
            { x: 3, y: 4 },
        ]);
    });

    it("still skips comments, headers and blank lines", () => {
        expect(parseCsv("# c\n\nx,y\n5,6\n").points).toEqual([{ x: 5, y: 6 }]);
    });
});

describe("normalizeExpression - gaps", () => {
    it("converts nested absolute-value bars", () => {
        expect(normalizeExpression("||x|-1|")).toBe("abs(abs(x)-1)");
        expect(normalizeExpression("|x|")).toBe("abs(x)");
    });

    it("treats a leading-dot number as implicit multiplication", () => {
        expect(normalizeExpression(".5x")).toBe(".5*x");
        expect(normalizeExpression("2.5x")).toBe("2.5*x");
    });
});

describe("parseExpression - chained inequality", () => {
    it("parses 1 < x < 2 as a shaded band instead of an explicit function", () => {
        const parsed = parseExpression("1 < x < 2");
        expect(parsed.kind).toBe("inequality");
        expect(parsed.orientation).toBe("none");
        expect(parsed.less).toBe(false);

        const evaluate = createRegionEvaluator(parsed.primary);
        expect(evaluate(1.5, 0)).toBeGreaterThan(0);
        expect(evaluate(0, 0)).toBeLessThan(0);
        expect(evaluate(3, 0)).toBeLessThan(0);
    });

    it("parses a reversed chain", () => {
        const parsed = parseExpression("2 > x > 1");
        expect(parsed.kind).toBe("inequality");
        const evaluate = createRegionEvaluator(parsed.primary);
        expect(evaluate(1.5, 0)).toBeGreaterThan(0);
        expect(evaluate(0.5, 0)).toBeLessThan(0);
        expect(evaluate(2.5, 0)).toBeLessThan(0);
    });
});

describe("parseExpression - polar self reference", () => {
    it("rewrites r*cos(theta) without r in its own definition", () => {
        const parsed = parseExpression("r*cos(theta)");
        expect(parsed.kind).toBe("polar");
        expect(parsed.primary).toBe("cos(theta)");
        expect(parsed.primary).not.toContain("r");
    });
});

describe("analyzeFunction - asymptotes", () => {
    it("finds an even-order pole", () => {
        const report = analyzeFunction((x) => 1 / (x * x), -5, 5);
        expect(report.verticalAsymptotes).toHaveLength(1);
        expect(report.verticalAsymptotes[0]).toBeCloseTo(0, 6);
    });

    it("reports each tan pole once", () => {
        const report = analyzeFunction(Math.tan, -5, 5);
        expect(report.verticalAsymptotes).toHaveLength(4);
        const sorted = [...report.verticalAsymptotes].sort((a, b) => a - b);
        expect(sorted[0]).toBeCloseTo(-1.5 * Math.PI, 9);
        expect(sorted[3]).toBeCloseTo(1.5 * Math.PI, 9);
    });

    it("stops bisection on a non-finite midpoint", () => {
        const report = analyzeFunction((x) => 1 / (x - 0.5), 0, 1);
        expect(report.verticalAsymptotes).toHaveLength(1);
        expect(report.verticalAsymptotes[0]).toBeCloseTo(0.5, 9);
    });

    it("detects a flat numeric tail", () => {
        const report = analyzeFunction((x) => 1 + Math.exp(-x), 1, 100);
        expect(report.horizontalAsymptotes).toHaveLength(1);
        expect(report.horizontalAsymptotes[0]).toBeCloseTo(1, 6);
    });

    it("skips a critical point with a huge second derivative", () => {
        expect(analyzeFunction((x) => 1e13 * x * x, -10, 10).minima).toEqual([]);
    });

    it("skips a critical point with a non-finite second derivative", () => {
        expect(analyzeFunction((x) => 1e308 * x * x, -10, 10).minima).toEqual([]);
    });
});

describe("findIntersections - poles", () => {
    it("does not report a spurious intersection at a pole", () => {
        const points = findIntersections(
            (x) => 1 / x,
            (x) => x,
            -10,
            10,
        );
        expect(points).toHaveLength(2);
        expect(points[0]!.x).toBeCloseTo(-1, 9);
        expect(points[1]!.x).toBeCloseTo(1, 9);
    });
});

describe("polygonMetrics - concave vertices", () => {
    it("reports the reflex interior angle at a concave vertex", () => {
        const metrics = polygonMetrics([
            { x: 0, y: 0 },
            { x: 4, y: 0 },
            { x: 4, y: 4 },
            { x: 2, y: 2 },
            { x: 0, y: 4 },
        ]);
        expect(metrics.angles[3]).toBeCloseTo(270, 6);
        const total = metrics.angles.reduce((sum, angle) => sum + angle, 0);
        expect(total).toBeCloseTo(540, 6);
    });

    it("keeps convex angles unchanged for both orientations", () => {
        const square = [
            { x: 0, y: 0 },
            { x: 1, y: 0 },
            { x: 1, y: 1 },
            { x: 0, y: 1 },
        ];
        expect(polygonMetrics(square).angles).toEqual([90, 90, 90, 90]);
        expect(polygonMetrics([...square].reverse()).angles).toEqual([90, 90, 90, 90]);
    });
});

describe("defaultPoints", () => {
    it("provides starting vertices for both shapes", () => {
        expect(defaultPoints("rectangle")).toHaveLength(4);
        expect(defaultPoints("triangle")).toHaveLength(3);
    });
});

describe("parseExpression - y on the right", () => {
    it("orients the half-plane from the right side", () => {
        expect(parseExpression("x < y").orientation).toBe("above");
        expect(parseExpression("x > y").orientation).toBe("below");
    });
});

describe("regress - relative thresholds", () => {
    const tiny = [
        { x: 1e-8, y: 1 },
        { x: 2e-8, y: 2 },
        { x: 3e-8, y: 3 },
    ];

    it("fits valid data with x around 1e-8", () => {
        const linear = regress(tiny, "linear");
        expect(linear.error).toBe("");
        expect(linear.predict(2e-8)).toBeCloseTo(2, 6);

        const exponential = regress(tiny, "exponential");
        expect(exponential.error).toBe("");
    });

    it("still rejects points that share one x", () => {
        expect(
            regress(
                [
                    { x: 1, y: 1 },
                    { x: 1, y: 2 },
                ],
                "linear",
            ).error,
        ).toBe("graph.regression.sameX");
    });
});

describe("analysisClient - cache key", () => {
    const expression = (color: string): GraphExpression => ({
        id: "x",
        source: "x",
        color,
        visible: true,
    });

    it("does not serve a cached summary to a recolored curve", async () => {
        vi.stubGlobal("Worker", undefined);
        const onResult = vi.fn();
        const analyzer = createFeatureAnalyzer(onResult, 1);
        analyzer.request({ expressions: [expression("#00A6A6")], scope: {}, min: -1, max: 1 });
        await waitFor(() => expect(onResult).toHaveBeenCalledTimes(1));
        analyzer.request({ expressions: [expression("#FF0000")], scope: {}, min: -1, max: 1 });
        await waitFor(() => expect(onResult).toHaveBeenCalledTimes(2));

        const second = onResult.mock.calls[1]![0] as { markers: { color: string }[] };
        expect(second.markers[0]!.color).toBe("#FF0000");
        analyzer.dispose();
    });

    it("serves the cache when nothing changed", async () => {
        vi.stubGlobal("Worker", undefined);
        const onResult = vi.fn();
        const analyzer = createFeatureAnalyzer(onResult, 1);
        analyzer.request({ expressions: [expression("#00A6A6")], scope: {}, min: -1, max: 1 });
        await wait(30);
        analyzer.request({ expressions: [expression("#00A6A6")], scope: {}, min: -1, max: 1 });
        await wait(30);
        expect(onResult).toHaveBeenCalledTimes(2);
        analyzer.dispose();
    });
});

describe("useFunctionPlot - area and shading", () => {
    const makeConfig = (overrides: Partial<PlotConfig> = {}): PlotConfig => ({
        expressions: [{ id: "one", source: "x^2", color: "#00A6A6", visible: true }],
        xRange: [-10, 10],
        yRange: [-10, 10],
        showGrid: true,
        showLabels: true,
        parameters: {},
        markers: [],
        points: [],
        regression: null,
        viewRevision: 0,
        ...overrides,
    });

    let frames: FrameRequestCallback[];
    let nextFrameId: number;
    let resizeCallback: ResizeObserverCallback | null;
    let container: HTMLDivElement;

    const flushFrames = (): void => {
        const pending = frames;
        frames = [];
        for (const frame of pending) frame(0);
    };

    beforeEach(() => {
        frames = [];
        nextFrameId = 1;
        resizeCallback = null;
        for (const key of Object.keys(Chart.cache)) delete Chart.cache[key];
        vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
            frames.push(callback);
            return nextFrameId++;
        });
        vi.stubGlobal("cancelAnimationFrame", vi.fn());
        vi.stubGlobal(
            "ResizeObserver",
            class {
                observe = vi.fn();
                unobserve = vi.fn();
                disconnect = vi.fn();
                constructor(callback: ResizeObserverCallback) {
                    resizeCallback = callback;
                }
            },
        );
        container = document.createElement("div");
        document.body.appendChild(container);
        Object.defineProperty(container, "clientWidth", { value: 400, configurable: true });
        Object.defineProperty(container, "clientHeight", { value: 300, configurable: true });
    });

    afterEach(() => {
        container.remove();
        for (const key of Object.keys(Chart.cache)) delete Chart.cache[key];
    });

    const draw = async (plot: (config: PlotConfig) => void, config = makeConfig()) => {
        await act(async () => {
            plot(config);
            flushFrames();
        });
        await act(async () => {
            plot(config);
            flushFrames();
        });
    };

    it("splits the area fill at a discontinuity instead of bridging it", async () => {
        const { result } = renderHook(() => useFunctionPlot({ current: container }));
        await draw(
            result.current.plot,
            makeConfig({ area: { fn: "1/x", from: -1, to: 1, color: "#00A6A6", scope: {} } }),
        );
        expect(container.querySelectorAll(".graph-area-layer path")).toHaveLength(2);
    });

    it("drops a segment with a single finite sample", async () => {
        const { result } = renderHook(() => useFunctionPlot({ current: container }));
        await draw(
            result.current.plot,
            makeConfig({
                area: { fn: "sqrt(-(x-0.5)^2)", from: 0, to: 1, color: "#00A6A6", scope: {} },
            }),
        );
        expect(container.querySelector(".graph-area-layer")).toBeNull();
    });

    it("keeps one segment when only one side has non-finite samples", async () => {
        const { result } = renderHook(() => useFunctionPlot({ current: container }));
        await draw(
            result.current.plot,
            makeConfig({ area: { fn: "sqrt(x)", from: -1, to: 1, color: "#00A6A6", scope: {} } }),
        );
        expect(container.querySelectorAll(".graph-area-layer path")).toHaveLength(1);
    });

    it("recomputes shading when the canvas grows but the sample counts clamp", async () => {
        const { result } = renderHook(() => useFunctionPlot({ current: container }));
        const config = makeConfig({
            expressions: [{ id: "f", source: "y < x", color: "#8a8a8a", visible: true }],
        });
        await draw(result.current.plot, config);
        const first = container.querySelector(".graph-inequality-layer path")!.getAttribute("d");
        expect(first).toBeTruthy();

        Object.defineProperty(container, "clientWidth", { value: 520, configurable: true });
        act(() =>
            resizeCallback?.(
                [{ contentRect: { width: 520, height: 300 } } as ResizeObserverEntry],
                {} as ResizeObserver,
            ),
        );
        await act(async () => {
            flushFrames();
        });
        const second = container.querySelector(".graph-inequality-layer path")!.getAttribute("d");
        expect(second).toBeTruthy();
        expect(second).not.toBe(first);
    });
});
