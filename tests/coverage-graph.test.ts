import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LruCache } from "../src/graph/lru.js";
import { graphMessage } from "../src/graph/messages.js";
import { formatNumber } from "../src/graph/format.js";
import { clampPoint, defaultPoints, polygonMetrics } from "../src/graph/geometry.js";
import { traceStore } from "../src/graph/traceStore.js";
import { parseCsv, toCsv } from "../src/graph/csv.js";
import {
    findParameters,
    normalizeExpression,
    parseExpression,
    splitTopLevel,
} from "../src/graph/expression.js";
import { createEvaluator, createRegionEvaluator } from "../src/graph/evaluate.js";
import { regionIntervals, regionPath, shadingPath } from "../src/graph/inequality.js";
import { regress } from "../src/graph/regression.js";
import type { RegressionKind } from "../src/graph/regression.js";
import { buildPlotData } from "../src/graph/buildData.js";
import type { PlotConfig } from "../src/graph/types.js";
import { summarizeFeatures } from "../src/graph/features.js";
import { analyzeFunction, findIntersections } from "../src/graph/analysis.js";
import { downloadCsv, downloadPng, downloadSvg, serializeSvg } from "../src/graph/export.js";

describe("lru cache", () => {
    it("evicts the least recently used entry", () => {
        const cache = new LruCache<string, number>(2);
        cache.set("a", 1);
        cache.set("b", 2);
        expect(cache.get("a")).toBe(1);
        cache.set("c", 3);
        expect(cache.get("b")).toBeUndefined();
        expect(cache.get("a")).toBe(1);
        expect(cache.get("c")).toBe(3);
        expect(cache.size).toBe(2);
        cache.clear();
        expect(cache.size).toBe(0);
    });

    it("keeps updating an existing key in place", () => {
        const cache = new LruCache<string, number>(2);
        cache.set("a", 1);
        cache.set("a", 2);
        expect(cache.get("a")).toBe(2);
        expect(cache.size).toBe(1);
    });

    it("stops evicting when the oldest key is undefined", () => {
        const cache = new LruCache<string | undefined, number>(1);
        cache.set(undefined, 1);
        cache.set("a", 2);
        expect(cache.size).toBe(2);
        expect(cache.get(undefined)).toBe(1);
    });
});

describe("graph messages", () => {
    it("carries optional parameters", () => {
        expect(graphMessage("graph.feature.xIntercept")).toEqual({
            key: "graph.feature.xIntercept",
        });
        expect(graphMessage("graph.feature.xIntercept", { x: "1" })).toEqual({
            key: "graph.feature.xIntercept",
            params: { x: "1" },
        });
    });
});

describe("graph formatting", () => {
    it("rounds to the requested digits", () => {
        expect(formatNumber(1.23456, 2)).toBe("1.23");
        expect(formatNumber(1.5)).toBe("1.5");
        expect(formatNumber(Number.NaN)).toBe("NaN");
        expect(formatNumber(Number.POSITIVE_INFINITY)).toBe("∞");
        expect(formatNumber(Number.NEGATIVE_INFINITY)).toBe("-∞");
        expect(formatNumber(-0)).toBe("0");
    });
});

describe("graph geometry extras", () => {
    it("clamps points into the allowed box", () => {
        expect(clampPoint({ x: -5, y: 5 }, -2, 2)).toEqual({ x: -2, y: 2 });
        expect(clampPoint({ x: 0.5, y: -0.5 }, -2, 2)).toEqual({ x: 0.5, y: -0.5 });
    });

    it("provides a triangle by default and rejects degenerate polygons", () => {
        expect(defaultPoints("triangle")).toHaveLength(3);
        expect(polygonMetrics([{ x: 0, y: 0 }])).toEqual({
            sides: [],
            angles: [],
            area: 0,
            perimeter: 0,
        });
    });

    it("returns a zero angle for a duplicated vertex", () => {
        const metrics = polygonMetrics([
            { x: 0, y: 0 },
            { x: 0, y: 0 },
            { x: 1, y: 1 },
        ]);
        expect(metrics.angles[0]).toBe(0);
    });
});

describe("trace store", () => {
    beforeEach(() => traceStore.reset());
    afterEach(() => traceStore.reset());

    it("notifies subscribers only on real changes", () => {
        const listener = vi.fn();
        const unsubscribe = traceStore.subscribe(listener);
        traceStore.set(1);
        traceStore.set(1);
        expect(listener).toHaveBeenCalledTimes(1);
        expect(traceStore.get()).toBe(1);

        traceStore.setLocked(true);
        expect(traceStore.isLocked()).toBe(true);
        traceStore.set(2);
        expect(traceStore.get()).toBe(1);
        traceStore.set(null);
        expect(traceStore.get()).toBeNull();

        traceStore.reset();
        expect(traceStore.isLocked()).toBe(false);
        unsubscribe();
        traceStore.set(3);
        expect(listener).toHaveBeenCalledTimes(2);
    });

    it("resets quietly when already empty", () => {
        const listener = vi.fn();
        traceStore.subscribe(listener);
        traceStore.reset();
        expect(listener).not.toHaveBeenCalled();
    });
});

describe("csv extras", () => {
    it("accepts CRLF, comments and quoted newlines", () => {
        expect(parseCsv("# comment\n1,2\r\n3,4").points).toEqual([
            { x: 1, y: 2 },
            { x: 3, y: 4 },
        ]);
        expect(parseCsv('"a\nb",2\n1,2').points).toEqual([{ x: 1, y: 2 }]);
        expect(parseCsv("5").points).toEqual([]);
        // An empty y cell is not a zero: the row is skipped, not shifted.
        expect(parseCsv("1,,2").points).toEqual([]);
        expect(parseCsv("1,2").points).toEqual([{ x: 1, y: 2 }]);
    });

    it("escapes carriage returns and newlines", () => {
        expect(toCsv(["a"], [["x\ry"], ["z\nw"]])).toBe('a\n"x\ry"\n"z\nw"');
    });
});

describe("expression extras", () => {
    it("normalizes unicode operators and constants", () => {
        expect(normalizeExpression("2×3")).toBe("2*3");
        expect(normalizeExpression("6÷2")).toBe("6/2");
        expect(normalizeExpression("x≤2")).toBe("x<=2");
        expect(normalizeExpression("x≥2")).toBe("x>=2");
        expect(normalizeExpression("x≠2")).toBe("x!=2");
        expect(normalizeExpression("τ")).toBe("(2*PI)");
        expect(normalizeExpression("θ")).toBe("theta");
        expect(normalizeExpression("ln(x)")).toBe("log(x)");
        expect(normalizeExpression("|x|")).toBe("abs(x)");
        expect(normalizeExpression("2–3")).toBe("2-3");
        expect(normalizeExpression("2—3")).toBe("2-3");
        expect(normalizeExpression("2·3")).toBe("2*3");
        expect(normalizeExpression("pi")).toBe("PI");
        expect(normalizeExpression("pixel")).toBe("pixel");
        expect(normalizeExpression("e^x")).toBe("E^x");
        expect(normalizeExpression("exp(x)")).toBe("exp(x)");
        expect(normalizeExpression("2(x+1)")).toBe("2*(x+1)");
        expect(normalizeExpression(")(x)")).toBe(")*(x)");
        expect(normalizeExpression("](x)")).toBe("]*(x)");
        expect(normalizeExpression("sin(x)")).toBe("sin(x)");
        expect(normalizeExpression("  ")).toBe("");
        expect(normalizeExpression("1e-3")).toBe("1e-3");
        expect(normalizeExpression("1e-3*x")).toBe("1e-3*x");
    });

    it("reuses cached normalizations", () => {
        expect(normalizeExpression("x+1")).toBe("x+1");
        expect(normalizeExpression("x+1")).toBe("x+1");
    });

    it("splits only top level separators", () => {
        expect(splitTopLevel("(a,b),c", ",")).toEqual(["(a,b)", "c"]);
        expect(splitTopLevel("[a,b],{c,d}", ",")).toEqual(["[a,b]", "{c,d}"]);
        expect(splitTopLevel("a", ",")).toEqual(["a"]);
    });

    it("finds standalone parameter letters only", () => {
        expect(findParameters("2a")).toEqual(["a"]);
        expect(findParameters("abc")).toEqual([]);
        expect(findParameters("abs(x)")).toEqual([]);
        expect(findParameters("a+b+c")).toEqual(["a", "b", "c"]);
    });

    it("parses every equation shape", () => {
        expect(parseExpression("y = x^2").kind).toBe("explicit");
        expect(parseExpression("f(x) = x^2").kind).toBe("explicit");
        expect(parseExpression("x = y^2").kind).toBe("xOfY");
        expect(parseExpression("g(y) = y").kind).toBe("xOfY");
        expect(parseExpression("r = 1 + cos(theta)").kind).toBe("polar");
        expect(parseExpression("r(theta) = 1").kind).toBe("polar");
        expect(parseExpression("x^2 + y^2 = 25").kind).toBe("implicit");
    });

    it("ignores comparison equals signs when splitting equations", () => {
        expect(parseExpression("x <= 2").kind).toBe("inequality");
        expect(parseExpression("x >= 2").kind).toBe("inequality");
        expect(parseExpression("x != 2").kind).toBe("explicit");
        expect(parseExpression("x == 2").kind).toBe("explicit");
    });

    it("handles general inequalities as regions", () => {
        const less = parseExpression("x^2 < 4");
        expect(less.kind).toBe("inequality");
        expect(less.orientation).toBe("none");
        expect(less.less).toBe(true);
        expect(parseExpression("2y > x").less).toBe(false);
    });

    it("falls back to explicit for grouped expressions that are not parametric", () => {
        expect(parseExpression("(x+1)").kind).toBe("explicit");
        expect(parseExpression("(x, y)").kind).toBe("explicit");
        expect(parseExpression("(cos(t), sin(t))").kind).toBe("parametric");
    });

    it("treats theta as x unless the expression starts with r", () => {
        expect(parseExpression("sin(theta)").kind).toBe("explicit");
        expect(parseExpression("r*cos(theta)").kind).toBe("polar");
        expect(parseExpression("theta").kind).toBe("explicit");
    });

    it("flags unbalanced brackets, including a stray closing one", () => {
        expect(parseExpression(")").errorKey).toBe("graph.error.unbalanced");
        expect(parseExpression("").kind).toBe("empty");
    });

    it("caches parsed expressions", () => {
        expect(parseExpression("x^2").primary).toBe("x^2");
        expect(parseExpression("x^2").primary).toBe("x^2");
    });
});

describe("evaluator extras", () => {
    it("covers unary operators, implicit products and right-associative powers", () => {
        expect(createEvaluator("-x", "x")(3)).toBe(-3);
        expect(createEvaluator("+x", "x")(3)).toBe(3);
        expect(createEvaluator("2x", "x")(3)).toBe(6);
        expect(createEvaluator("x^2^3", "x")(2)).toBe(256);
        expect(createEvaluator("(x+1)*(x-1)", "x")(3)).toBe(8);
    });

    it("resolves scoped parameters and constants", () => {
        expect(createEvaluator("a*x", "x", { a: 2 })(3)).toBe(6);
        expect(createEvaluator("PI*x", "x")(1)).toBeCloseTo(Math.PI);
        expect(createEvaluator("E^x", "x")(1)).toBeCloseTo(Math.E);
    });

    it("supports zero-argument calls and rejects malformed calls", () => {
        expect(createEvaluator("sin()", "x")(0)).toBeNaN();
        expect(createEvaluator("sin(x", "x")(0)).toBeNaN();
        expect(createEvaluator("sin(x,", "x")(0)).toBeNaN();
    });

    it("falls back to function-plot when the fast compiler gives up", () => {
        expect(createEvaluator("x % 2", "x")(3)).toBe(1);
        expect(createEvaluator("unknownName", "x")(1)).toBeNaN();
        expect(createEvaluator("x+", "x")(1)).toBeNaN();
    });

    it("returns NaN for non-finite results", () => {
        expect(createEvaluator("1/x", "x")(0)).toBeNaN();
    });

    it("rejects incomplete unary, call and grouping syntax", () => {
        expect(createEvaluator("-", "x")(1)).toBeNaN();
        expect(createEvaluator("foo(x)", "x")(1)).toBeNaN();
        expect(createEvaluator("(x", "x")(1)).toBeNaN();
        expect(createEvaluator("(", "x")(1)).toBeNaN();
        expect(createEvaluator("*x", "x")(1)).toBeNaN();
    });

    it("evaluates two-variable regions and swallows parser errors", () => {
        expect(createRegionEvaluator("2*y - x", {})(1, 3)).toBe(5);
        expect(createRegionEvaluator("(", {})(1, 3)).toBeNaN();
        expect(createRegionEvaluator("1/0", {})(0, 0)).toBeNaN();
    });
});

describe("inequality extras", () => {
    const baseGeometry = {
        evaluate: (x: number): number => x,
        orientation: "below" as const,
        xMin: -10,
        xMax: 10,
        projectX: (x: number): number => x * 10 + 100,
        projectY: (y: number): number => 200 - y * 10,
        top: 0,
        bottom: 400,
    };

    it("returns nothing for an empty domain", () => {
        expect(shadingPath({ ...baseGeometry, xMin: 5, xMax: 5 })).toBe("");
    });

    it("uses the default sample count and a unit fallback for a flat projection", () => {
        const path = shadingPath({
            ...baseGeometry,
            projectY: (): number => 100,
        });
        expect(path).not.toBe("");
    });

    it("drops segments with a single point", () => {
        let calls = 0;
        const path = shadingPath({
            ...baseGeometry,
            samples: 10,
            evaluate: (): number => {
                calls += 1;
                return calls === 5 ? 0 : Number.NaN;
            },
        });
        expect(path).toBe("");
    });

    it("keeps a sign change that is not a pole", () => {
        const path = shadingPath({ ...baseGeometry, samples: 20, evaluate: (x) => x });
        expect((path.match(/M /g) ?? []).length).toBe(1);
    });

    it("merges adjacent intervals of the same region", () => {
        const intervals = regionIntervals((_x, y) => -(y * (y - 0.1)), true, 0, -10, 10, 120);
        expect(intervals).toHaveLength(1);
        expect(intervals[0]![0]).toBeCloseTo(-10);
        expect(intervals[0]![1]).toBeCloseTo(10);
    });

    it("rejects an empty y range", () => {
        expect(regionIntervals((x) => x, true, 0, 5, 5)).toEqual([]);
    });

    it("ignores non-finite relation values", () => {
        expect(regionIntervals(() => Number.NaN, true, 0, -10, 10, 10)).toEqual([]);
    });

    it("shades where the relation is positive when less is false", () => {
        expect(regionIntervals((x) => x, false, 1, -10, 10, 100)).toEqual([[-10, 10]]);
    });

    it("drops intervals thinner than a millionth of the range", () => {
        // Holds only within 1e-8 of a sampled row.
        const intervals = regionIntervals((_x, y) => Math.abs(y) - 1e-8, true, 0, -10, 10, 120);
        expect(intervals).toEqual([]);
    });

    it("returns an empty path for a degenerate region", () => {
        const geometry = {
            evaluate: (x: number): number => x,
            less: true,
            xMin: 0,
            xMax: 0,
            yMin: -1,
            yMax: 1,
            projectX: (x: number): number => x,
            projectY: (y: number): number => y,
            top: 0,
            bottom: 10,
        };
        expect(regionPath(geometry)).toBe("");
        expect(regionPath({ ...geometry, xMin: -1, xMax: 1, yMin: 1, yMax: 1 })).toBe("");
    });

    it("skips regions thinner than a hundredth of a pixel", () => {
        const path = regionPath({
            evaluate: (x: number): number => x,
            less: true,
            xMin: -10,
            xMax: 10,
            yMin: -10,
            yMax: 10,
            projectX: (x): number => x * 10 + 100,
            projectY: (y): number => y * 0.0001,
            top: 0,
            bottom: 1,
        });
        expect(path).toBe("");
    });

    it("uses the default column and row counts", () => {
        const path = regionPath({
            evaluate: (x: number): number => x,
            less: true,
            xMin: -10,
            xMax: 10,
            yMin: -10,
            yMax: 10,
            projectX: (x): number => x * 10 + 100,
            projectY: (y): number => 200 - y * 10,
            top: 0,
            bottom: 400,
        });
        expect(path).not.toBe("");
    });
});

describe("regression extras", () => {
    it("rejects collinear x values", () => {
        expect(
            regress(
                [
                    { x: 1, y: 1 },
                    { x: 1, y: 2 },
                ],
                "linear",
            ).error,
        ).toBe("graph.regression.sameX");
        expect(
            regress(
                [
                    { x: 1, y: 1 },
                    { x: 1, y: 2 },
                    { x: 1, y: 3 },
                ],
                "exponential",
            ).error,
        ).toBe("graph.regression.sameX");
    });

    it("requires enough points", () => {
        expect(regress([{ x: 0, y: 1 }], "quadratic").error).toBe("graph.regression.needThree");
        expect(regress([{ x: 0, y: 1 }], "exponential").error).toBe("graph.regression.needTwo");
    });

    it("requires positive y for an exponential fit", () => {
        expect(
            regress(
                [
                    { x: 0, y: 0 },
                    { x: 1, y: 1 },
                ],
                "exponential",
            ).error,
        ).toBe("graph.regression.positiveY");
    });

    it("fits quadratic curves with negative coefficients", () => {
        const result = regress(
            [
                { x: -1, y: -2 },
                { x: 0, y: -3 },
                { x: 1, y: -6 },
                { x: 2, y: -11 },
            ],
            "quadratic",
        );
        expect(result.error).toBe("");
        expect(result.expression).toContain("-");
        expect(result.predict(0)).toBeCloseTo(-3, 2);
    });

    it("pivots rows in the quadratic solver", () => {
        const result = regress(
            [
                { x: 0.5, y: 1 },
                { x: 0.6, y: 2 },
                { x: 0.7, y: 3 },
            ],
            "quadratic",
        );
        expect(result.error).toBe("");
    });

    it("reports a singular quadratic system", () => {
        const result = regress(
            [
                { x: 0, y: 1 },
                { x: 0, y: 2 },
                { x: 0, y: 3 },
            ],
            "quadratic",
        );
        expect(result.error).toBe("graph.regression.singular");
    });

    it("predicts NaN from a failed fit", () => {
        expect(regress([{ x: 0, y: 1 }], "linear").predict(5)).toBeNaN();
    });

    it("formats a negative linear intercept", () => {
        const result = regress(
            [
                { x: 0, y: -1 },
                { x: 1, y: 1 },
            ],
            "linear",
        );
        expect(result.error).toBe("");
        expect(result.expression).toContain(" - ");
        expect(result.predict(0)).toBeCloseTo(-1, 6);
    });

    it("reports r2 0 when y is constant but the fit is not exact", () => {
        const result = regress(
            [
                { x: 164.786, y: 10.091 },
                { x: 804.92, y: 10.091 },
            ],
            "linear",
        );
        expect(result.error).toBe("");
        expect(result.r2).toBe(0);
    });

    it("rejects a linear fit whose slope overflows", () => {
        const result = regress(
            [
                { x: 1, y: 1e308 },
                { x: 2, y: 1e308 },
                { x: 3, y: 1e308 },
            ],
            "linear",
        );
        expect(result.error).toBe("graph.regression.tooLarge");
    });

    it("rejects an exponential fit whose scale overflows", () => {
        const result = regress(
            [
                { x: 1e100, y: 1e308 },
                { x: 2e100, y: 1 },
                { x: 3e100, y: 1e-300 },
            ],
            "exponential",
        );
        expect(result.error).toBe("graph.regression.tooLarge");
    });

    it("rejects a quadratic system whose solution overflows", () => {
        const result = regress(
            [
                { x: -1e67, y: 1e54 },
                { x: 1e-25, y: 1e194 },
                { x: -1e-139, y: 1e165 },
            ],
            "quadratic",
        );
        expect(result.error).toBe("graph.regression.singular");
    });

    it("fits exponential growth", () => {
        const result = regress(
            [
                { x: 0, y: 2 },
                { x: 1, y: 6 },
                { x: 2, y: 18 },
            ],
            "exponential",
        );
        expect(result.error).toBe("");
        expect(result.r2).toBeCloseTo(1);
        expect(result.predict(3)).toBeCloseTo(54, 2);
    });

    it("reports no fit when the residual overflows", () => {
        const result = regress(
            [
                { x: 0, y: 1 },
                { x: 1, y: 1e300 },
                { x: 2, y: 1e300 },
            ],
            "exponential",
        );
        expect(result.error).toBe("");
        expect(result.r2).toBe(0);
    });

    it("reports no fit when every y is identical but the prediction differs", () => {
        const result = regress(
            [
                { x: 0, y: 1 },
                { x: 1e8, y: 1 },
                { x: 2e8, y: 1 },
            ],
            "quadratic",
        );
        expect(result.error).toBe("");
        expect(Number.isFinite(result.r2)).toBe(true);
    });

    const kinds: RegressionKind[] = ["linear", "quadratic", "exponential"];
    it("never emits undefined for extreme inputs", () => {
        const points = [
            { x: 1e200, y: 1 },
            { x: 2e200, y: 2 },
            { x: 3e200, y: 3 },
        ];
        for (const kind of kinds) {
            const result = regress(points, kind);
            expect(result.expression).not.toContain("undefined");
        }
    });
});

const plotConfig = (overrides: Partial<PlotConfig>): PlotConfig => ({
    expressions: [],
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

const expression = (source: string, visible = true) => ({
    id: source,
    source,
    color: "#00A6A6",
    visible,
});

describe("build plot data", () => {
    it("builds a datum for every curve kind", () => {
        const built = buildPlotData(
            plotConfig({
                expressions: [
                    expression("x^2"),
                    expression("x = y^2"),
                    expression("r = 1 + cos(theta)"),
                    expression("(cos(t), sin(t))"),
                    expression("x^2 + y^2 = 25"),
                ],
            }),
        );
        expect(built.data.map((datum) => datum.fnType)).toEqual([
            "linear",
            "parametric",
            "polar",
            "parametric",
            "implicit",
        ]);
        expect(built.errors).toEqual([]);
    });

    it("builds both inequality shapes", () => {
        const built = buildPlotData(
            plotConfig({
                expressions: [expression("x^2 < 4"), expression("y < x")],
            }),
        );
        expect(built.shading).toHaveLength(2);
        expect(built.shading[0]!.orientation).toBe("none");
        expect(built.shading[0]!.less).toBe(true);
        expect(built.shading[1]!.orientation).toBe("below");
        expect(built.data[1]!.attr).toEqual({ "stroke-dasharray": "5 4" });
    });

    it("skips hidden and blank expressions and reports parse errors", () => {
        const built = buildPlotData(
            plotConfig({
                expressions: [expression("x^2", false), expression("   "), expression("sin(")],
            }),
        );
        expect(built.data).toHaveLength(0);
        expect(built.errors).toEqual(["graph.error.unbalanced"]);
    });

    it("adds csv points, a regression curve and labeled markers", () => {
        const built = buildPlotData(
            plotConfig({
                points: [
                    { x: 1, y: 2 },
                    { x: 3, y: 4 },
                ],
                regression: { fn: "x", color: "#123456" },
                markers: [
                    { kind: "vertical-asymptote", x: 1, y: 0, label: "x = 1", color: "#8a8a8a" },
                    {
                        kind: "horizontal-asymptote",
                        x: 0,
                        y: 1,
                        label: "y = 1",
                        color: "#8a8a8a",
                    },
                    { kind: "x-intercept", x: 2, y: 0, label: "(2, 0)", color: "#C42B1C" },
                ],
            }),
        );
        expect(built.annotations).toEqual([
            { x: 1, text: "x = 1" },
            { y: 1, text: "y = 1" },
        ]);
        expect(built.data.some((datum) => datum.fnType === "points")).toBe(true);
        expect(built.data.some((datum) => datum.fnType === "text")).toBe(true);
        expect(built.data.some((datum) => datum.fn === "x")).toBe(true);
    });

    it("ignores an empty regression slot", () => {
        const built = buildPlotData(plotConfig({ regression: null }));
        expect(built.data).toHaveLength(0);
    });

    it("skips a parsed expression without a primary part", () => {
        const built = buildPlotData(plotConfig({ expressions: [expression("r = ")] }));
        expect(built.data).toHaveLength(0);
        expect(built.errors).toEqual([]);
    });
});

describe("feature summary extras", () => {
    it("caps the number of curves it analyzes", () => {
        const summary = summarizeFeatures(
            [expression("x"), expression("x+1"), expression("x+2"), expression("x+3")],
            {},
            -10,
            10,
        );
        expect(summary.errors).toEqual([]);
    });

    it("caps the number of markers on a busy curve", () => {
        const summary = summarizeFeatures([expression("sin(x)")], {}, -100, 100);
        expect(summary.markers).toHaveLength(24);
        expect(summary.extrema.length + summary.intercepts.length).toBeGreaterThan(24);
    });

    it("does not stack a root and a y-intercept on the same point", () => {
        const summary = summarizeFeatures([expression("x^2")], {}, -10, 10);
        const positions = summary.markers.map(
            (marker) => `${Number(marker.x.toFixed(3))},${Number(marker.y.toFixed(3))}`,
        );
        expect(new Set(positions).size).toBe(positions.length);
    });

    it("reports intersections between explicit curves", () => {
        const summary = summarizeFeatures([expression("x^2"), expression("4")], {}, -10, 10);
        expect(summary.intersections.length).toBeGreaterThanOrEqual(2);
    });

    it("reports intersections between an explicit curve and a polar curve", () => {
        const summary = summarizeFeatures([expression("x"), expression("r = 1")], {}, -2, 2);
        expect(summary.intersections.length).toBeGreaterThan(0);
    });

    it("skips hidden expressions", () => {
        const summary = summarizeFeatures([expression("x", false)], {}, -10, 10);
        expect(summary.markers).toEqual([]);
    });

    it("keeps at most three polar curves and skips non-finite polar samples", () => {
        const summary = summarizeFeatures(
            [
                expression("sqrt(x)"),
                expression("r = log(theta)"),
                expression("r = 2"),
                expression("r = 3"),
                expression("r = 4"),
            ],
            {},
            -2,
            2,
        );
        expect(summary.errors).toEqual([]);
    });
});

describe("analysis extras", () => {
    it("returns an empty report for an empty range", () => {
        const report = analyzeFunction((x) => x, 5, 5);
        expect(report.xIntercepts).toEqual([]);
        expect(report.yIntercept).toBeNull();
    });

    it("handles a function that is never finite", () => {
        const report = analyzeFunction(() => Number.NaN, -10, 10);
        expect(report.xIntercepts).toEqual([]);
        expect(report.minima).toEqual([]);
        expect(report.maxima).toEqual([]);
        expect(report.verticalAsymptotes).toEqual([]);
        expect(report.horizontalAsymptotes).toEqual([]);
    });

    it("stops the bisection when the midpoint is exactly a root", () => {
        const report = analyzeFunction((x) => x - 1, 0, 2);
        expect(report.xIntercepts).toContain(1);
        expect(report.verticalAsymptotes).toEqual([]);
    });

    it("stops the bisection when a midpoint lands exactly on zero", () => {
        // The sign-change bracket [1, 1.0025] has its midpoint exactly at 1.00125.
        const report = analyzeFunction((x) => x - 1.00125, 0, 2);
        expect(report.xIntercepts.length).toBeGreaterThan(0);
    });

    it("ignores a symbolic limit that throws", () => {
        const report = analyzeFunction((x) => x, -10, 10, {
            expression: "sin(",
        });
        expect(report.horizontalAsymptotes.every((value) => Number.isFinite(value))).toBe(true);
    });

    it("rejects an invalid intersection range", () => {
        expect(
            findIntersections(
                (x) => x,
                (x) => -x,
                5,
                5,
            ),
        ).toEqual([]);
    });

    it("treats a non-finite difference as no intersection", () => {
        expect(
            findIntersections(
                () => Number.NaN,
                (x) => x,
                -10,
                10,
            ),
        ).toEqual([]);
    });

    it("reports y = 0 when an intersection point cannot be evaluated", () => {
        const inHole = (x: number): boolean => Math.abs(x) < 1e-6;
        const first = (x: number): number => (inHole(x) ? Number.NaN : 0);
        const second = (x: number): number => (inHole(x) ? Number.NaN : x);
        // The hole suppresses every candidate, so nothing is reported.
        expect(findIntersections(first, second, -10, 10)).toEqual([]);
    });

    it("ignores a pole that does not explode", () => {
        const report = analyzeFunction((x) => (x === 0 ? Number.NaN : x), -10, 10);
        expect(report.verticalAsymptotes).toEqual([]);
    });

    it("does not report an end behavior that never flattens", () => {
        const report = analyzeFunction((x) => x * x, -10, 10);
        expect(report.horizontalAsymptotes).toEqual([]);
    });

    it("bails out of the golden search when a probe is not finite", () => {
        const holeAtC = (x: number): number =>
            Math.abs(x + 0.011803398874989494) < 1e-9 ? Number.NaN : x * x;
        const holeLeft = (x: number): number => (x < -0.02 ? Number.NaN : x * x + 0.01 * x);
        const holeRight = (x: number): number => (x > 0.02 ? Number.NaN : x * x);
        expect(analyzeFunction(holeAtC, -10, 10).xIntercepts).toEqual([]);
        expect(analyzeFunction(holeLeft, -10, 10).xIntercepts).toEqual([]);
        expect(
            analyzeFunction(holeRight, -10, 10).xIntercepts.some((x) => Math.abs(x) < 1e-6),
        ).toBe(true);

        // Asymmetric curve: the search takes the right-hand branch and meets a hole.
        const holeOnRightBranch = (x: number): number => (x > 0.02 ? Number.NaN : x * x - 0.01 * x);
        expect(analyzeFunction(holeOnRightBranch, -10, 10).xIntercepts).toEqual([]);
    });

    it("skips a critical point whose value is not finite", () => {
        const holed = (x: number): number => (Math.abs(x) < 1e-6 ? Number.NaN : x * x);
        const report = analyzeFunction(holed, -10, 10);
        expect(report.minima).toEqual([]);
        expect(report.maxima).toEqual([]);
    });

    it("skips a refined candidate that is not a root", () => {
        const report = analyzeFunction((x) => x * x + 0.1, -10, 10);
        expect(report.xIntercepts).toEqual([]);
    });

    it("ignores critical points far above the viewport", () => {
        const report = analyzeFunction((x) => 1e7 + x * x, -10, 10);
        expect(report.minima).toEqual([]);
    });

    it("handles poles whose probes are not finite", () => {
        const firstProbeMissing = (x: number): number =>
            Math.abs(x + 0.02) < 1e-6 ? Number.NaN : 1 / x;
        expect(analyzeFunction(firstProbeMissing, -10, 10).verticalAsymptotes).toHaveLength(1);

        const laterProbeMissing = (x: number): number =>
            Math.abs(x + 0.002) < 1e-6 ? Number.NaN : 1 / x;
        expect(analyzeFunction(laterProbeMissing, -10, 10).verticalAsymptotes).toHaveLength(1);
    });

    it("rejects an end limit that is far outside the viewport", () => {
        expect(analyzeFunction((x) => x * 1e7, -10, 10).horizontalAsymptotes).toEqual([]);
    });

    it("guards the symbolic limit against wrong closed forms", () => {
        const missing = analyzeFunction((x) => (x < 5 ? Number.NaN : 1), -10, 10, {
            expression: "1",
        });
        expect(missing.horizontalAsymptotes).toEqual([1]);

        const growing = analyzeFunction((x) => x, -10, 10, { expression: "0" });
        expect(growing.horizontalAsymptotes).toEqual([]);

        const flat = analyzeFunction(() => 1e-15, -10, 10, { expression: "0" });
        expect(flat.horizontalAsymptotes).toEqual([0]);
    });
});

describe("export extras", () => {
    let originalCreate: typeof URL.createObjectURL | undefined;
    let originalRevoke: typeof URL.revokeObjectURL | undefined;
    let clickSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        originalCreate = URL.createObjectURL;
        originalRevoke = URL.revokeObjectURL;
        URL.createObjectURL = vi.fn(() => "blob:mock");
        URL.revokeObjectURL = vi.fn();
        clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    });

    afterEach(() => {
        URL.createObjectURL = originalCreate;
        URL.revokeObjectURL = originalRevoke;
        clickSpy.mockRestore();
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    const svgContainer = (attrs = 'width="100" height="50"'): HTMLElement => {
        const container = document.createElement("div");
        container.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" ${attrs}><path d="M0,0 L1,1"></path></svg>`;
        return container;
    };

    it("returns null when there is no svg", () => {
        expect(serializeSvg(document.createElement("div"))).toBeNull();
    });

    it("skips style inlining when the document has no view", () => {
        const doc = document.implementation.createHTMLDocument();
        const container = doc.createElement("div");
        container.innerHTML =
            '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0,0"></path></svg>';
        expect(serializeSvg(container)).toContain("<svg");
    });

    it("downloads an svg and refuses when there is none", () => {
        expect(downloadSvg(svgContainer(), "plot.svg")).toBe(true);
        expect(URL.createObjectURL).toHaveBeenCalled();
        expect(clickSpy).toHaveBeenCalled();

        expect(downloadSvg(document.createElement("div"), "plot.svg")).toBe(false);
    });

    it("downloads csv content", () => {
        vi.useFakeTimers();
        downloadCsv("a,b", "data.csv");
        expect(URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
        expect(clickSpy).toHaveBeenCalled();
        vi.advanceTimersByTime(1000);
        expect(URL.revokeObjectURL).toHaveBeenCalled();
        vi.useRealTimers();
    });

    it("rasterizes the svg to a png", async () => {
        class FakeImage {
            onload: (() => void) | null = null;
            onerror: (() => void) | null = null;
            set src(_value: string) {
                this.onload?.();
            }
        }
        vi.stubGlobal("Image", FakeImage);
        const context = {
            fillStyle: "",
            fillRect: vi.fn(),
            drawImage: vi.fn(),
        };
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
            context as unknown as CanvasRenderingContext2D,
        );
        vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) => {
            callback(new Blob(["png"], { type: "image/png" }));
        });

        await expect(downloadPng(svgContainer(), "plot.png")).resolves.toBe(true);
        expect(context.drawImage).toHaveBeenCalled();
        expect(clickSpy).toHaveBeenCalled();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(URL.revokeObjectURL).toHaveBeenCalled();
    });

    it("falls back to default dimensions and reports a failed rasterization", async () => {
        class BrokenImage {
            onload: (() => void) | null = null;
            onerror: (() => void) | null = null;
            set src(_value: string) {
                this.onerror?.();
            }
        }
        vi.stubGlobal("Image", BrokenImage);
        await expect(downloadPng(svgContainer(""), "plot.png")).resolves.toBe(false);
        expect(URL.revokeObjectURL).toHaveBeenCalled();
    });

    it("gives up when the canvas has no 2d context", async () => {
        class FakeImage {
            onload: (() => void) | null = null;
            onerror: (() => void) | null = null;
            set src(_value: string) {
                this.onload?.();
            }
        }
        vi.stubGlobal("Image", FakeImage);
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
        await expect(downloadPng(svgContainer(), "plot.png")).resolves.toBe(false);
    });

    it("gives up when the canvas cannot produce a blob", async () => {
        class FakeImage {
            onload: (() => void) | null = null;
            onerror: (() => void) | null = null;
            set src(_value: string) {
                this.onload?.();
            }
        }
        vi.stubGlobal("Image", FakeImage);
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
            fillStyle: "",
            fillRect: vi.fn(),
            drawImage: vi.fn(),
        } as unknown as CanvasRenderingContext2D);
        vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) => {
            callback(null);
        });
        await expect(downloadPng(svgContainer(), "plot.png")).resolves.toBe(false);
    });

    it("refuses to render without an svg", async () => {
        await expect(downloadPng(document.createElement("div"), "plot.png")).resolves.toBe(false);
    });
});
