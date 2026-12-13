import { findRoots } from "../engine/numeric.js";
import type { Evaluator } from "./evaluate.js";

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

/**
 * Numerically inspects y = f(x) on [min, max]: roots, y-intercept, local
 * extrema (via sign of the numeric second derivative), poles (roots of 1/f that
 * blow up nearby) and end behavior. Everything is best-effort and bounded.
 */
export function analyzeFunction(evaluate: Evaluator, min: number, max: number): FeatureReport {
    const report = emptyReport();
    if (!(max > min)) return report;

    const span = max - min;

    const roots = findRoots((x: number): number => safeEvaluate(evaluate, x) ?? NaN, min, max, 800);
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
    const epsilon = Math.max(span / 1000, 1e-6);
    report.verticalAsymptotes = unique(
        poleCandidates.filter((x) => {
            const left = safeEvaluate(evaluate, x - epsilon);
            const right = safeEvaluate(evaluate, x + epsilon);
            const explodes = (value: number | null): boolean =>
                value === null || Math.abs(value) > 100;
            return explodes(left) || explodes(right);
        }),
    ).slice(0, 12);

    const endLimit = (edge: number, direction: 1 | -1): number | null => {
        const near = safeEvaluate(evaluate, edge + direction * span * 0.1);
        const far = safeEvaluate(evaluate, edge + direction * span * 0.01);
        if (near === null || far === null) return null;
        if (Math.abs(far) > 1e6) return null;
        return Math.abs(far - near) < Math.max(0.01, Math.abs(far) * 0.02) ? far : null;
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
    const roots = findRoots(difference, min, max, 800);
    return dedupePoints(roots.map((x) => ({ x, y: safeEvaluate(first, x) ?? 0 }))).slice(0, 10);
}
