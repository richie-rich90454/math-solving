import { analyzeFunction, findIntersections } from "./analysis.js";
import { createEvaluator } from "./evaluate.js";
import { parseExpression } from "./expression.js";
import type { GraphExpression, PlotMarker } from "./types.js";
import { formatNumber } from "./format.js";

export interface FeatureSummary {
    intercepts: string[];
    extrema: string[];
    intersections: string[];
    asymptotes: string[];
    markers: PlotMarker[];
    errors: string[];
}

const MARKER_LIMIT = 24;

export function emptyFeatureSummary(): FeatureSummary {
    return {
        intercepts: [],
        extrema: [],
        intersections: [],
        asymptotes: [],
        markers: [],
        errors: [],
    };
}

/**
 * Runs the numeric feature detection over the visible explicit functions.
 * Implicit/polar/parametric curves are skipped: there is no single y = f(x)
 * to scan.
 */
export function summarizeFeatures(
    expressions: GraphExpression[],
    scope: Record<string, number>,
    min: number,
    max: number,
): FeatureSummary {
    const summary = emptyFeatureSummary();
    const curves: {
        evaluate: ReturnType<typeof createEvaluator>;
        color: string;
        source: string;
    }[] = [];

    for (const expression of expressions) {
        if (!expression.visible || !expression.source.trim()) continue;
        const parsed = parseExpression(expression.source);
        if (parsed.kind !== "explicit" || !parsed.primary) continue;
        curves.push({
            evaluate: createEvaluator(parsed.primary, "x", scope),
            color: expression.color,
            source: expression.source,
        });
        if (curves.length >= 3) break;
    }

    const markers = summary.markers;
    const pushMarker = (marker: PlotMarker): void => {
        if (markers.length < MARKER_LIMIT) markers.push(marker);
    };

    curves.forEach((curve, index) => {
        try {
            const report = analyzeFunction(curve.evaluate, min, max);
            for (const x of report.xIntercepts) {
                summary.intercepts.push(`x-intercept (${formatNumber(x, 2)}, 0)`);
                pushMarker({
                    kind: "x-intercept",
                    x,
                    y: 0,
                    label: formatNumber(x, 2),
                    color: curve.color,
                });
            }
            if (report.yIntercept !== null) {
                summary.intercepts.push(`y-intercept (0, ${formatNumber(report.yIntercept, 2)})`);
                pushMarker({
                    kind: "y-intercept",
                    x: 0,
                    y: report.yIntercept,
                    label: formatNumber(report.yIntercept, 2),
                    color: curve.color,
                });
            }
            for (const point of report.minima) {
                summary.extrema.push(
                    `min (${formatNumber(point.x, 2)}, ${formatNumber(point.y, 2)})`,
                );
                pushMarker({
                    kind: "minimum",
                    x: point.x,
                    y: point.y,
                    label: `min ${formatNumber(point.y, 2)}`,
                    color: curve.color,
                });
            }
            for (const point of report.maxima) {
                summary.extrema.push(
                    `max (${formatNumber(point.x, 2)}, ${formatNumber(point.y, 2)})`,
                );
                pushMarker({
                    kind: "maximum",
                    x: point.x,
                    y: point.y,
                    label: `max ${formatNumber(point.y, 2)}`,
                    color: curve.color,
                });
            }
            for (const x of report.verticalAsymptotes) {
                summary.asymptotes.push(`x = ${formatNumber(x, 2)}`);
                pushMarker({
                    kind: "vertical-asymptote",
                    x,
                    y: 0,
                    label: `x = ${formatNumber(x, 2)}`,
                    color: "#8a8a8a",
                });
            }
            for (const y of report.horizontalAsymptotes) {
                summary.asymptotes.push(`y → ${formatNumber(y, 2)}`);
                pushMarker({
                    kind: "horizontal-asymptote",
                    x: max,
                    y,
                    label: `y → ${formatNumber(y, 2)}`,
                    color: "#8a8a8a",
                });
            }
        } catch (cause) {
            summary.errors.push(
                `Could not analyze ${curve.source}: ${cause instanceof Error ? cause.message : String(cause)}`,
            );
        }

        const next = curves[index + 1];
        if (next) {
            try {
                const points = findIntersections(curve.evaluate, next.evaluate, min, max);
                for (const point of points) {
                    summary.intersections.push(
                        `(${formatNumber(point.x, 2)}, ${formatNumber(point.y, 2)})`,
                    );
                    pushMarker({
                        kind: "intersection",
                        x: point.x,
                        y: point.y,
                        label: `∩ ${formatNumber(point.x, 2)}`,
                        color: "#8a8a8a",
                    });
                }
            } catch {
                // Intersections are a bonus; ignore failures.
            }
        }
    });

    return summary;
}
