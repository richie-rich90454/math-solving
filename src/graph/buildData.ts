import type { FunctionPlotAnnotation, FunctionPlotDatum } from "function-plot";
import { parseExpression } from "./expression.js";
import type { PlotConfig, ShadingSpec } from "./types.js";

export interface BuiltPlot {
    data: FunctionPlotDatum[];
    annotations: FunctionPlotAnnotation[];
    shading: ShadingSpec[];
    /** Translation keys, not English text. */
    errors: string[];
}

/**
 * Turns the UI expression list into function-plot datums: explicit curves,
 * implicit equations, inequalities, polar/parametric curves, CSV points,
 * regression curves and labeled feature markers.
 */
export function buildPlotData(config: PlotConfig): BuiltPlot {
    const data: FunctionPlotDatum[] = [];
    const annotations: FunctionPlotAnnotation[] = [];
    const shading: ShadingSpec[] = [];
    const errors: string[] = [];
    const scope = config.parameters;

    for (const expression of config.expressions) {
        if (!expression.visible || !expression.source.trim()) continue;
        const parsed = parseExpression(expression.source);
        if (parsed.error) {
            errors.push(parsed.errorKey ?? "graph.error.invalidExpression");
            continue;
        }
        if (!parsed.primary) continue;
        const color = expression.color;

        switch (parsed.kind) {
            case "explicit":
                data.push({
                    fn: parsed.primary,
                    fnType: "linear",
                    graphType: "polyline",
                    sampler: "builtIn",
                    color,
                    scope,
                });
                break;
            case "xOfY":
                data.push({
                    x: parsed.primary,
                    y: "t",
                    fnType: "parametric",
                    graphType: "polyline",
                    sampler: "builtIn",
                    color,
                    scope,
                    range: config.yRange,
                });
                break;
            case "polar":
                data.push({
                    r: parsed.primary,
                    fnType: "polar",
                    graphType: "polyline",
                    sampler: "builtIn",
                    color,
                    scope,
                    range: [-Math.PI, Math.PI],
                });
                break;
            case "parametric":
                data.push({
                    x: parsed.primary,
                    y: parsed.secondary,
                    fnType: "parametric",
                    graphType: "polyline",
                    sampler: "builtIn",
                    color,
                    scope,
                    range: [0, 2 * Math.PI],
                });
                break;
            case "implicit":
                data.push({
                    fn: parsed.primary,
                    fnType: "implicit",
                    graphType: "interval",
                    sampler: "interval",
                    color,
                    scope,
                    skipTip: true,
                });
                break;
            case "inequality":
                if (parsed.orientation === "none") {
                    // General region: the relation L - R is drawn as its zero
                    // set (boundary) and shaded separately as a 2D region.
                    data.push({
                        fn: parsed.primary,
                        fnType: "implicit",
                        graphType: "interval",
                        sampler: "interval",
                        color,
                        scope,
                        skipTip: true,
                    });
                    shading.push({
                        fn: parsed.primary,
                        orientation: "none",
                        less: parsed.less ?? true,
                        color,
                        scope,
                    });
                    break;
                }
                data.push({
                    fn: parsed.primary,
                    fnType: "linear",
                    graphType: "polyline",
                    sampler: "builtIn",
                    color,
                    scope,
                    attr: { "stroke-dasharray": "5 4" },
                });
                shading.push({
                    fn: parsed.primary,
                    orientation: parsed.orientation,
                    color,
                    scope,
                });
                break;
            default:
                break;
        }
    }

    if (config.points.length) {
        data.push({
            fnType: "points",
            points: config.points.map((point) => [point.x, point.y]),
            graphType: "scatter",
            sampler: "builtIn",
            color: "#C42B1C",
            skipTip: true,
            attr: { r: 4 },
        });
    }

    if (config.regression && config.regression.fn) {
        data.push({
            fn: config.regression.fn,
            fnType: "linear",
            graphType: "polyline",
            sampler: "builtIn",
            color: config.regression.color,
        });
    }

    const labelOffsetX = (config.xRange[1] - config.xRange[0]) * 0.012;
    const labelOffsetY = (config.yRange[1] - config.yRange[0]) * 0.022;
    for (const marker of config.markers) {
        if (marker.kind === "vertical-asymptote") {
            annotations.push({ x: marker.x, text: marker.label });
            continue;
        }
        if (marker.kind === "horizontal-asymptote") {
            annotations.push({ y: marker.y, text: marker.label });
            continue;
        }
        data.push({
            fnType: "points",
            points: [[marker.x, marker.y]],
            graphType: "scatter",
            sampler: "builtIn",
            color: marker.color,
            skipTip: true,
            attr: { r: 3 },
        });
        data.push({
            fnType: "text",
            graphType: "text",
            text: marker.label,
            // Offset the label so it never sits on top of the marker or curve.
            location: [marker.x + labelOffsetX, marker.y + labelOffsetY],
            color: marker.color,
        });
    }

    return { data, annotations, shading, errors };
}
