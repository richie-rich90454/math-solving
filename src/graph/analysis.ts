import nerdamer from "nerdamer";
import { findRoots } from "../engine/numeric.js";
import type { Evaluator } from "./evaluate.js";

export interface AnalysisOptions {
    /** Normalized expression for the symbolic limit attempt (explicit curves only). */
    expression?: string;
}

export interface PointFeature {
    x: number;
    y: number;
}

export interface FeatureReport {
    xIntercepts: number[];
    yIntercept: number | null;
    minima: PointFeature[];
    maxima: PointFeature[];
    intersections: PointFeature[];
    verticalAsymptotes: number[];
    horizontalAsymptotes: number[];
}

export function emptyReport(): FeatureReport {
    return {
        xIntercepts: [],
        yIntercept: null,
        minima: [],
        maxima: [],
        intersections: [],
        verticalAsymptotes: [],
        horizontalAsymptotes: [],
    };
}

function safeEvaluate(evaluate: Evaluator, x: number): number | null {
    const y = evaluate(x);
    return Number.isFinite(y) ? y : null;
}

function unique(values: number[], tolerance = 1e-4): number[] {
    const result: number[] = [];
    for (const value of values) {
        if (!result.some((existing) => Math.abs(existing - value) < tolerance)) {
            result.push(value);
        }
    }
    return result;
}

function dedupePoints(points: PointFeature[]): PointFeature[] {
    const result: PointFeature[] = [];
    for (const point of points) {
        if (
            !result.some(
                (existing) =>
                    Math.abs(existing.x - point.x) < 1e-3 && Math.abs(existing.y - point.y) < 1e-3,
            )
        ) {
            result.push(point);
        }
    }
    return result;
}

/** Golden-section search for the minimum of a unimodal function on [left, right]. */
function goldenMinimize(
    fn: (x: number) => number,
    left: number,
    right: number,
): { x: number; value: number } | null {
    if (!(right > left)) return null;
    const ratio = (Math.sqrt(5) - 1) / 2;
    let a = left;
    let b = right;
    let c = b - ratio * (b - a);
    let d = a + ratio * (b - a);
    let fc = fn(c);
    let fd = fn(d);
    if (!Number.isFinite(fc) || !Number.isFinite(fd)) return null;
    for (
        let iteration = 0;
        iteration < 80 && b - a > 1e-12 * (1 + Math.abs(a) + Math.abs(b));
        iteration += 1
    ) {
        if (fc < fd) {
            b = d;
            d = c;
            fd = fc;
            c = b - ratio * (b - a);
            fc = fn(c);
            if (!Number.isFinite(fc)) return null;
        } else {
            a = c;
            c = d;
            fc = fd;
            d = a + ratio * (b - a);
            fd = fn(d);
            if (!Number.isFinite(fd)) return null;
        }
    }
    const x = (a + b) / 2;
    return { x, value: fn(x) };
}

/**
 * Finds roots where the curve only touches the axis (x^2 at 0) or two curves
 * touch without crossing. findRoots only sees sign changes, so this scan looks
 * for local minima of |fn| and refines them; a candidate counts as a root when
 * the refined |fn| is below a tolerance scaled by the sampled magnitude.
 */
function touchingRoots(
    fn: (x: number) => number,
    min: number,
    max: number,
    samples = 400,
): number[] {
    const step = (max - min) / samples;
    const magnitudes: number[] = [];
    let scale = 0;
    for (let index = 0; index <= samples; index += 1) {
        const value = fn(min + index * step);
        const magnitude = Number.isFinite(value) ? Math.abs(value) : Number.POSITIVE_INFINITY;
        magnitudes.push(magnitude);
        if (Number.isFinite(magnitude) && magnitude > scale) scale = magnitude;
    }
    const tolerance = 1e-9 * Math.max(1, scale);
    const roots: number[] = [];
    for (let index = 1; index < samples; index += 1) {
        const value = magnitudes[index]!;
        if (!(value <= magnitudes[index - 1]! && value <= magnitudes[index + 1]!)) continue;
        if (!Number.isFinite(value)) continue;
        // Skip candidates that are nowhere near zero: a touching root has a
        // sampled magnitude of O(step^2 * curvature), not a visible offset.
        if (value > 1e-2 * Math.max(1, scale)) continue;
        const refined = goldenMinimize(
            (x: number): number => Math.abs(fn(x)),
            min + (index - 1) * step,
            min + (index + 1) * step,
        );
        if (!refined || !Number.isFinite(refined.value)) continue;
        if (refined.value <= tolerance) roots.push(refined.x);
    }
    return roots;
}

const nerdamerLimit = (
    nerdamer as unknown as {
        limit?: (expression: string, variable: string, value: number) => unknown;
    }
).limit;

function symbolicLimit(expression: string, infinity: number): number | null {
    if (!nerdamerLimit) return null;
    try {
        const result = Number(String(nerdamerLimit(expression, "x", infinity)));
        return Number.isFinite(result) ? result : null;
    } catch {
        return null;
    }
}

/**
 * Guards the symbolic limit against a wrong closed form: the distance to the
 * claimed limit must shrink as x moves further out on that side. Slow
 * convergence (1/x) still passes because it only asks for a shrinking error,
 * while an oscillating function (tan, sin) fails.
 */
function approaches(
    evaluate: Evaluator,
    edge: number,
    direction: 1 | -1,
    limit: number,
    span: number,
): boolean {
    const deviations = [0.1, 0.01, 0.001].map((fraction) => {
        const value = safeEvaluate(evaluate, edge + direction * fraction * span);
        return value === null ? null : Math.abs(value - limit);
    });
    const [near, middle, far] = deviations;
    if (near == null || middle == null || far == null) return false;
    if (far > middle || middle > near) return false;
    return far <= middle * 0.99 || far <= 1e-12;
}

/**
 * Numerically inspects y = f(x) on [min, max]: roots, y-intercept, local
 * extrema (via sign of the numeric second derivative), poles (roots of 1/f that
 * blow up nearby) and end behavior. Everything is best-effort and bounded.
 */
export function analyzeFunction(
    evaluate: Evaluator,
    min: number,
    max: number,
    options: AnalysisOptions = {},
): FeatureReport {
    const report = emptyReport();
    if (!(max > min)) return report;

    const span = max - min;
    const safe = (x: number): number => safeEvaluate(evaluate, x) ?? NaN;

    const roots = [...findRoots(safe, min, max, 800), ...touchingRoots(safe, min, max)];
    report.xIntercepts = unique(
        roots.filter((root) => {
            const y = safeEvaluate(evaluate, root);
            return y !== null && Math.abs(y) < 1e-3;
        }),
    ).slice(0, 10);

    if (min <= 0 && max >= 0) {
        report.yIntercept = safeEvaluate(evaluate, 0);
    }

    const h = Math.max(span / 1000, 1e-7);
    const derivative = (x: number): number => {
        const left = safeEvaluate(evaluate, x - h);
        const right = safeEvaluate(evaluate, x + h);
        if (left === null || right === null) return NaN;
        return (right - left) / (2 * h);
    };
    const critical = findRoots(derivative, min + h, max - h, 500);

    for (const x of critical) {
        const y = safeEvaluate(evaluate, x);
        const left = safeEvaluate(evaluate, x - h);
        const right = safeEvaluate(evaluate, x + h);
        if (y === null || left === null || right === null) continue;
        if (Math.abs(y) > 1e6) continue;
        const second = (right - 2 * y + left) / (h * h);
        if (!Number.isFinite(second) || Math.abs(second) > 1e12) continue;
        if (second > 1e-6) report.minima.push({ x, y });
        else if (second < -1e-6) report.maxima.push({ x, y });
    }
    report.minima = dedupePoints(report.minima).slice(0, 8);
    report.maxima = dedupePoints(report.maxima).slice(0, 8);

    const reciprocal = (x: number): number => {
        const y = safeEvaluate(evaluate, x);
        if (y === null || Math.abs(y) < 1e-9) return NaN;
        return 1 / y;
    };
    const poleCandidates = findRoots(reciprocal, min, max, 800);
    const baseEpsilon = Math.max(span / 1000, 1e-6);
    // A pole makes |f| grow as the sample gets closer; a steep-but-continuous
    // function only looks large at one scale and then shrinks.
    const explosion = (x: number, side: 1 | -1): number => {
        let previous = 0;
        let seen = 0;
        for (const factor of [1, 0.1, 0.01]) {
            const value = safeEvaluate(evaluate, x + side * baseEpsilon * factor);
            if (value === null) return seen > 0 ? Number.POSITIVE_INFINITY : 0;
            const magnitude = Math.abs(value);
            if (seen > 0 && magnitude <= previous) return 0;
            previous = magnitude;
            seen += 1;
        }
        return seen > 0 ? previous : 0;
    };
    report.verticalAsymptotes = unique(
        poleCandidates.filter((x) => Math.max(explosion(x, -1), explosion(x, 1)) > 5),
    ).slice(0, 12);

    const endLimit = (edge: number, direction: 1 | -1): number | null => {
        // Exact limit first when the expression is available and symbolic: slow
        // tails like 1/x or x/(x+1) never look flat enough to the numeric test.
        if (options.expression) {
            const infinity = edge === min ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;
            const exact = symbolicLimit(options.expression, infinity);
            if (exact !== null && approaches(evaluate, edge, direction, exact, span)) return exact;
        }
        const offsets = [0.1, 0.01, 0.001].map((fraction) => fraction * span);
        const [d1, d2, d3] = offsets as [number, number, number];
        const values = offsets.map((offset) => safeEvaluate(evaluate, edge + direction * offset));
        const [near, middle, far] = values as [number | null, number | null, number | null];
        if (near === null || middle === null || far === null) return null;
        if (Math.abs(far) > 1e6) return null;
        const outerSlope = Math.abs(middle - near) / (d1 - d2);
        const innerSlope = Math.abs(far - middle) / (d2 - d3);
        // The tail must be flat to begin with, not just flatter than the middle.
        if (Math.abs(far - middle) > Math.max(1e-3, Math.abs(far) * 0.01)) return null;
        // True end behavior flattens: the slope keeps shrinking. A straight or
        // diverging curve keeps (or grows) its slope and is not an asymptote.
        if (outerSlope > 1e-9 && !(innerSlope < outerSlope * 0.5)) return null;
        return far;
    };
    const leftLimit = endLimit(min, 1);
    const rightLimit = endLimit(max, -1);
    report.horizontalAsymptotes = unique(
        [leftLimit, rightLimit].filter((value): value is number => value !== null),
    ).slice(0, 4);

    return report;
}

export function findIntersections(
    first: Evaluator,
    second: Evaluator,
    min: number,
    max: number,
): PointFeature[] {
    if (!(max > min)) return [];
    const difference = (x: number): number => {
        const a = safeEvaluate(first, x);
        const b = safeEvaluate(second, x);
        if (a === null || b === null) return NaN;
        return a - b;
    };
    const roots = [...findRoots(difference, min, max, 800), ...touchingRoots(difference, min, max)];
    return dedupePoints(roots.map((x) => ({ x, y: safeEvaluate(first, x) ?? 0 }))).slice(0, 10);
}
