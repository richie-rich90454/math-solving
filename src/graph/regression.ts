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
    const a = matrix.map((row, index) => [...row, vector[index]!]);
    for (let column = 0; column < size; column += 1) {
        let pivot = column;
        for (let row = column + 1; row < size; row += 1) {
            if (Math.abs(a[row]![column]!) > Math.abs(a[pivot]![column]!)) pivot = row;
        }
        const pivotRow = a[pivot]!;
        const currentRow = a[column]!;
        if (Math.abs(pivotRow[column]!) < 1e-12) return null;
        a[pivot] = currentRow;
        a[column] = pivotRow;
        for (let row = column + 1; row < size; row += 1) {
            const target = a[row]!;
            const factor = target[column]! / pivotRow[column]!;
            for (let k = column; k <= size; k += 1) {
                target[k] = target[k]! - factor * pivotRow[k]!;
            }
        }
    }
    const solution = new Array<number>(size).fill(0);
    for (let row = size - 1; row >= 0; row -= 1) {
        const current = a[row]!;
        let value = current[size]!;
        for (let column = row + 1; column < size; column += 1) {
            value -= current[column]! * solution[column]!;
        }
        solution[row] = value / current[row]!;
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
        if (n < 2) return failure(kind, "graph.regression.needTwo");
        const sx = points.reduce((s, p) => s + p.x, 0);
        const sy = points.reduce((s, p) => s + p.y, 0);
        const sxx = points.reduce((s, p) => s + p.x * p.x, 0);
        const sxy = points.reduce((s, p) => s + p.x * p.y, 0);
        const denominator = n * sxx - sx * sx;
        if (!Number.isFinite(denominator)) return failure(kind, "graph.regression.tooLarge");
        if (Math.abs(denominator) <= 1e-12 * Math.max(n * sxx, sx * sx))
            return failure(kind, "graph.regression.sameX");
        const slope = (n * sxy - sx * sy) / denominator;
        const intercept = (sy - slope * sx) / n;
        if (!Number.isFinite(slope) || !Number.isFinite(intercept)) {
            return failure(kind, "graph.regression.tooLarge");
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
        if (n < 3) return failure(kind, "graph.regression.needThree");
        const sums = [0, 0, 0, 0, 0].map((_, power) =>
            points.reduce((s, p) => s + p.x ** power, 0),
        );
        // rhs rows match the matrix rows: [sum x^2*y, sum x*y, sum y].
        const rhs = [2, 1, 0].map((power) => points.reduce((s, p) => s + p.y * p.x ** power, 0));
        const matrix = [
            [sums[4]!, sums[3]!, sums[2]!],
            [sums[3]!, sums[2]!, sums[1]!],
            [sums[2]!, sums[1]!, sums[0]!],
        ];
        const solution = solve(matrix, rhs);
        if (!solution) return failure(kind, "graph.regression.singular");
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

    if (n < 2) return failure(kind, "graph.regression.needTwo");
    if (points.some((point) => point.y <= 0)) {
        return failure(kind, "graph.regression.positiveY");
    }
    const sx = points.reduce((s, p) => s + p.x, 0);
    const sy = points.reduce((s, p) => s + Math.log(p.y), 0);
    const sxx = points.reduce((s, p) => s + p.x * p.x, 0);
    const sxy = points.reduce((s, p) => s + p.x * Math.log(p.y), 0);
    const denominator = n * sxx - sx * sx;
    if (!Number.isFinite(denominator)) return failure(kind, "graph.regression.tooLarge");
    if (Math.abs(denominator) <= 1e-12 * Math.max(n * sxx, sx * sx))
        return failure(kind, "graph.regression.sameX");
    const rate = (n * sxy - sx * sy) / denominator;
    const scale = Math.exp((sy - rate * sx) / n);
    if (!Number.isFinite(rate) || !Number.isFinite(scale)) {
        return failure(kind, "graph.regression.tooLarge");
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
