import { analyzeFunction, findIntersections } from "./analysis.js";
import { createEvaluator } from "./evaluate.js";
import { parseExpression } from "./expression.js";
import { findRoots } from "../engine/numeric.js";
import { graphMessage } from "./messages.js";
import type { GraphMessage } from "./messages.js";
import type { GraphExpression, MarkerKind } from "./types.js";
import { formatNumber } from "./format.js";

export interface FeatureMarker {
    kind: MarkerKind;
    x: number;
    y: number;
    label: GraphMessage;
    color: string;
}

export interface FeatureSummary {
    intercepts: GraphMessage[];
    extrema: GraphMessage[];
    intersections: GraphMessage[];
    asymptotes: GraphMessage[];
    markers: FeatureMarker[];
    errors: GraphMessage[];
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
    const pushMarker = (marker: FeatureMarker): void => {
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
                const label = formatNumber(x, 2);
                summary.intercepts.push(graphMessage("graph.feature.xIntercept", { x: label }));
                pushMarker({
                    kind: "x-intercept",
                    x,
                    y: 0,
                    label: graphMessage("graph.marker.xIntercept", { x: label }),
                    color: curve.color,
                });
            }
            if (report.yIntercept !== null) {
                const label = formatNumber(report.yIntercept, 2);
                summary.intercepts.push(graphMessage("graph.feature.yIntercept", { y: label }));
                pushMarker({
                    kind: "y-intercept",
                    x: 0,
                    y: report.yIntercept,
                    label: graphMessage("graph.marker.yIntercept", { y: label }),
                    color: curve.color,
                });
            }
            for (const point of report.minima) {
                const x = formatNumber(point.x, 2);
                const y = formatNumber(point.y, 2);
                summary.extrema.push(graphMessage("graph.feature.minimum", { x, y }));
                pushMarker({
                    kind: "minimum",
                    x: point.x,
                    y: point.y,
                    label: graphMessage("graph.marker.minimum", { y }),
                    color: curve.color,
                });
            }
            for (const point of report.maxima) {
                const x = formatNumber(point.x, 2);
                const y = formatNumber(point.y, 2);
                summary.extrema.push(graphMessage("graph.feature.maximum", { x, y }));
                pushMarker({
                    kind: "maximum",
                    x: point.x,
                    y: point.y,
                    label: graphMessage("graph.marker.maximum", { y }),
                    color: curve.color,
                });
            }
            for (const x of report.verticalAsymptotes) {
                const label = formatNumber(x, 2);
                summary.asymptotes.push(
                    graphMessage("graph.feature.verticalAsymptote", { x: label }),
                );
                pushMarker({
                    kind: "vertical-asymptote",
                    x,
                    y: 0,
                    label: graphMessage("graph.marker.verticalAsymptote", { x: label }),
                    color: "#8a8a8a",
                });
            }
            for (const y of report.horizontalAsymptotes) {
                const label = formatNumber(y, 2);
                summary.asymptotes.push(
                    graphMessage("graph.feature.horizontalAsymptote", { y: label }),
                );
                pushMarker({
                    kind: "horizontal-asymptote",
                    x: max,
                    y,
                    label: graphMessage("graph.marker.horizontalAsymptote", { y: label }),
                    color: "#8a8a8a",
                });
            }
        } catch {
            summary.errors.push(
                graphMessage("graph.feature.analyzeError", { expression: curve.source }),
            );
        }

        const next = curves[index + 1];
        if (next) {
            try {
                const points = findIntersections(curve.evaluate, next.evaluate, min, max);
                for (const point of points) {
                    const x = formatNumber(point.x, 2);
                    const y = formatNumber(point.y, 2);
                    summary.intersections.push(
                        graphMessage("graph.feature.intersection", { x, y }),
                    );
                    pushMarker({
                        kind: "intersection",
                        x: point.x,
                        y: point.y,
                        label: graphMessage("graph.marker.intersection", { x }),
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
                    const labelX = formatNumber(x, 2);
                    const labelY = formatNumber(y, 2);
                    summary.intersections.push(
                        graphMessage("graph.feature.intersection", { x: labelX, y: labelY }),
                    );
                    pushMarker({
                        kind: "intersection",
                        x,
                        y,
                        label: graphMessage("graph.marker.intersection", { x: labelX }),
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
