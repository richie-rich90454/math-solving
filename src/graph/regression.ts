import type { DataPoint } from "./types.js";
import { formatNumber } from "./format.js";

export type RegressionKind = "linear" | "quadratic" | "exponential";

export interface RegressionResult {
    kind: RegressionKind;
    expression: string;
    predict: (x: number) => number;
    r2: number;
    error: string;
}

const failure = (kind: RegressionKind, error: string): RegressionResult => ({
    kind,
    expression: "",
    predict: () => NaN,
    r2: 0,
    error,
});

function coefficientOfDetermination(points: DataPoint[], predict: (x: number) => number): number {
    const mean = points.reduce((total, point) => total + point.y, 0) / points.length;
    const total = points.reduce((sum, point) => sum + (point.y - mean) ** 2, 0);
    const residual = points.reduce((sum, point) => sum + (point.y - predict(point.x)) ** 2, 0);
    if (total === 0) return residual === 0 ? 1 : 0;
    const r2 = 1 - residual / total;
    // Extreme inputs can overflow to Infinity/NaN; report that as "no fit".
    return Number.isFinite(r2) ? r2 : 0;
}

/** Solves a small dense linear system with partial-pivot Gaussian elimination. */
function solve(matrix: number[][], vector: number[]): number[] | null {
    const size = vector.length;
    if (
        vector.some((value) => !Number.isFinite(value)) ||
        matrix.some((row) => row.some((value) => !Number.isFinite(value)))
    ) {
        return null;
    }
    const a = matrix.map((row, index) => [...row, vector[index] ?? 0]);
    for (let column = 0; column < size; column += 1) {
        let pivot = column;
        for (let row = column + 1; row < size; row += 1) {
            const candidate = Math.abs(a[row]?.[column] ?? 0);
            if (candidate > Math.abs(a[pivot]?.[column] ?? 0)) pivot = row;
        }
        const pivotRow = a[pivot];
        const currentRow = a[column];
        if (!pivotRow || !currentRow) return null;
        if (Math.abs(pivotRow[column] ?? 0) < 1e-12) return null;
        a[pivot] = currentRow;
        a[column] = pivotRow;
        for (let row = column + 1; row < size; row += 1) {
            const target = a[row];
            if (!target) continue;
            const factor = (target[column] ?? 0) / (pivotRow[column] ?? 1);
            for (let k = column; k <= size; k += 1) {
                target[k] = (target[k] ?? 0) - factor * (pivotRow[k] ?? 0);
            }
        }
    }
    const solution = new Array<number>(size).fill(0);
    for (let row = size - 1; row >= 0; row -= 1) {
        const current = a[row];
        if (!current) return null;
        let value = current[size] ?? 0;
        for (let column = row + 1; column < size; column += 1) {
            value -= (current[column] ?? 0) * (solution[column] ?? 0);
        }
        solution[row] = value / (current[row] ?? 1);
        if (!Number.isFinite(solution[row])) return null;
    }
    return solution;
}

function signed(coefficient: number, term: string): string {
    return coefficient < 0
        ? ` - ${formatNumber(-coefficient)}${term}`
        : ` + ${formatNumber(coefficient)}${term}`;
}

export function regress(points: DataPoint[], kind: RegressionKind): RegressionResult {
    const n = points.length;
    if (kind === "linear") {
        if (n < 2) return failure(kind, "Need at least 2 points.");
        const sx = points.reduce((s, p) => s + p.x, 0);
        const sy = points.reduce((s, p) => s + p.y, 0);
        const sxx = points.reduce((s, p) => s + p.x * p.x, 0);
        const sxy = points.reduce((s, p) => s + p.x * p.y, 0);
        const denominator = n * sxx - sx * sx;
        if (!Number.isFinite(denominator)) return failure(kind, "Points are too large to fit.");
        if (Math.abs(denominator) < 1e-12) return failure(kind, "All points share the same x.");
        const slope = (n * sxy - sx * sy) / denominator;
        const intercept = (sy - slope * sx) / n;
        if (!Number.isFinite(slope) || !Number.isFinite(intercept)) {
            return failure(kind, "Points are too large to fit.");
        }
        const predict = (x: number): number => slope * x + intercept;
        return {
            kind,
            expression: `y = ${formatNumber(slope)}*x${intercept >= 0 ? " + " : " - "}${formatNumber(Math.abs(intercept))}`,
            predict,
            r2: coefficientOfDetermination(points, predict),
            error: "",
        };
    }

    if (kind === "quadratic") {
        if (n < 3) return failure(kind, "Need at least 3 points.");
        const sums = [0, 0, 0, 0, 0].map((_, power) =>
            points.reduce((s, p) => s + p.x ** power, 0),
        );
        const rhs = [0, 1, 2].map((power) => points.reduce((s, p) => s + p.y * p.x ** power, 0));
        const matrix = [
            [sums[4] ?? 0, sums[3] ?? 0, sums[2] ?? 0],
            [sums[3] ?? 0, sums[2] ?? 0, sums[1] ?? 0],
            [sums[2] ?? 0, sums[1] ?? 0, sums[0] ?? 0],
        ];
        const solution = solve(matrix, rhs);
        if (!solution) return failure(kind, "Points are degenerate (singular system).");
        const [a = 0, b = 0, c = 0] = solution;
        const predict = (x: number): number => a * x * x + b * x + c;
        const expression = `y = ${formatNumber(a)}*x^2${signed(b, "*x")}${signed(c, "")}`;
        return {
            kind,
            expression,
            predict,
            r2: coefficientOfDetermination(points, predict),
            error: "",
        };
    }

    if (n < 2) return failure(kind, "Need at least 2 points.");
    if (points.some((point) => point.y <= 0)) {
        return failure(kind, "Exponential regression needs positive y values.");
    }
    const sx = points.reduce((s, p) => s + p.x, 0);
    const sy = points.reduce((s, p) => s + Math.log(p.y), 0);
    const sxx = points.reduce((s, p) => s + p.x * p.x, 0);
    const sxy = points.reduce((s, p) => s + p.x * Math.log(p.y), 0);
    const denominator = n * sxx - sx * sx;
    if (!Number.isFinite(denominator)) return failure(kind, "Points are too large to fit.");
    if (Math.abs(denominator) < 1e-12) return failure(kind, "All points share the same x.");
    const rate = (n * sxy - sx * sy) / denominator;
    const scale = Math.exp((sy - rate * sx) / n);
    if (!Number.isFinite(rate) || !Number.isFinite(scale)) {
        return failure(kind, "Points are too large to fit.");
    }
    const predict = (x: number): number => scale * Math.exp(rate * x);
    return {
        kind,
        expression: `y = ${formatNumber(scale)}*E^(${formatNumber(rate)}*x)`,
        predict,
        r2: coefficientOfDetermination(points, predict),
        error: "",
    };
}
