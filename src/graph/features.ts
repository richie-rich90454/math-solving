import { analyzeFunction, findIntersections } from "./analysis.js";
import { createEvaluator } from "./evaluate.js";
import { parseExpression } from "./expression.js";
import { findRoots } from "../engine/numeric.js";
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
        expression: string;
    }[] = [];
    const polarCurves: {
        evaluate: ReturnType<typeof createEvaluator>;
        color: string;
    }[] = [];

    for (const expression of expressions) {
        if (!expression.visible || !expression.source.trim()) continue;
        const parsed = parseExpression(expression.source);
        if (parsed.kind === "explicit" && parsed.primary) {
            if (curves.length >= 3) continue;
            curves.push({
                evaluate: createEvaluator(parsed.primary, "x", scope),
                color: expression.color,
                source: expression.source,
                expression: parsed.primary,
            });
        } else if (parsed.kind === "polar" && parsed.primary && polarCurves.length < 3) {
            polarCurves.push({
                evaluate: createEvaluator(parsed.primary, "theta", scope),
                color: expression.color,
            });
        }
    }

    const markers = summary.markers;
    const markerPositions = new Set<string>();
    const pushMarker = (marker: PlotMarker): void => {
        if (markers.length >= MARKER_LIMIT) return;
        // A root that is also a y-intercept (or a vertex) must not stack three
        // markers on the same pixel.
        const key = `${Number(marker.x.toFixed(3))},${Number(marker.y.toFixed(3))}`;
        if (markerPositions.has(key)) return;
        markerPositions.add(key);
        markers.push(marker);
    };

    curves.forEach((curve, index) => {
        try {
            const report = analyzeFunction(curve.evaluate, min, max, {
                expression: curve.expression,
            });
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

    // Explicit vs polar: parametrize the polar curve by theta and look for
    // f(x(theta)) - y(theta) = 0. Implicit curves have no single parametrization
    // here, so they stay out of this pass.
    for (const curve of curves) {
        for (const polar of polarCurves) {
            try {
                const difference = (theta: number): number => {
                    const r = polar.evaluate(theta);
                    if (!Number.isFinite(r)) return NaN;
                    const x = r * Math.cos(theta);
                    const y = r * Math.sin(theta);
                    const value = curve.evaluate(x);
                    if (!Number.isFinite(value)) return NaN;
                    return value - y;
                };
                for (const theta of findRoots(difference, -Math.PI, Math.PI, 1200)) {
                    const r = polar.evaluate(theta);
                    const x = r * Math.cos(theta);
                    const y = r * Math.sin(theta);
                    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
                    summary.intersections.push(`(${formatNumber(x, 2)}, ${formatNumber(y, 2)})`);
                    pushMarker({
                        kind: "intersection",
                        x,
                        y,
                        label: `∩ ${formatNumber(x, 2)}`,
                        color: "#8a8a8a",
                    });
                }
            } catch {
                // Intersections are a bonus; ignore failures.
            }
        }
    }

    return summary;
}
