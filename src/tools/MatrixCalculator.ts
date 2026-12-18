import { scienceError } from "../science/errors.js";

export type Matrix = number[][];

const EPS = 1e-10;

export class MatrixCalculator {
    add(a: Matrix, b: Matrix): Matrix {
        this.#validate(a, "a");
        this.#validate(b, "b");
        if (a.length !== b.length || a[0]!.length !== b[0]!.length) {
            throw scienceError("science.matrix.addDimensions", {
                first: this.#dim(a),
                second: this.#dim(b),
            });
        }
        return a.map((row, i) => row.map((value, j) => value + b[i]![j]!));
    }

    multiply(a: Matrix, b: Matrix): Matrix {
        this.#validate(a, "a");
        this.#validate(b, "b");
        const rows = a.length;
        const shared = a[0]!.length;
        const cols = b[0]!.length;
        if (shared !== b.length) {
            throw scienceError("science.matrix.multiplyDimensions", {
                first: this.#dim(a),
                second: this.#dim(b),
                columns: String(shared),
                rows: String(b.length),
            });
        }
        const result: Matrix = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
        // i-k-j order scans each row of b once per k (cache friendly) and skips
        // a zero factor, which is common in sparse matrices.
        for (let i = 0; i < rows; i++) {
            const rowA = a[i]!;
            const outRow = result[i]!;
            for (let k = 0; k < shared; k++) {
                const factor = rowA[k]!;
                if (factor === 0) continue;
                const rowB = b[k]!;
                for (let j = 0; j < cols; j++) outRow[j]! += factor * rowB[j]!;
            }
        }
        return result;
    }

    determinant(m: Matrix): number {
        this.#validate(m, "m");
        this.#assertSquare(m, "determinant");
        const n = m.length;
        const a = m.map((row) => [...row]);
        // Scaled partial pivoting keeps the determinant exact while making the
        // singularity test relative to each row, so a badly scaled but
        // invertible matrix keeps its (tiny) nonzero determinant.
        const rowScale = a.map((row) =>
            row.reduce((max, value) => Math.max(max, Math.abs(value)), 0),
        );
        let det = 1;
        for (let col = 0; col < n; col++) {
            let pivot = col;
            for (let r = col + 1; r < n; r++) {
                const current =
                    rowScale[pivot]! > 0 ? Math.abs(a[pivot]![col]!) / rowScale[pivot]! : 0;
                const candidate = rowScale[r]! > 0 ? Math.abs(a[r]![col]!) / rowScale[r]! : 0;
                if (candidate > current) pivot = r;
            }
            if (rowScale[pivot] === 0 || Math.abs(a[pivot]![col]!) <= EPS * rowScale[pivot]!)
                return 0;
            if (pivot !== col) {
                [a[col], a[pivot]] = [a[pivot]!, a[col]!];
                det = -det;
            }
            const pv = a[col]![col]!;
            det *= pv;
            for (let r = col + 1; r < n; r++) {
                const factor = a[r]![col]! / pv;
                for (let k = col; k < n; k++) a[r]![k]! -= factor * a[col]![k]!;
            }
        }
        return det;
    }

    inverse(m: Matrix): Matrix {
        this.#validate(m, "m");
        this.#assertSquare(m, "inverse");
        const n = m.length;
        // Equilibrate rows first. With B = D A (D = diag(1/rowMax)) the solve
        // [B | D] -> [I | B^-1 D] yields A^-1 = B^-1 D directly, and every row
        // of B has max magnitude 1 so the pivot epsilon is relative.
        const rowMax = m.map((row) =>
            row.reduce((max, value) => Math.max(max, Math.abs(value)), 0),
        );
        const inverseScale = rowMax.map((scale) => (scale > 0 ? 1 / scale : 0));
        const aug: number[][] = m.map((row, i) => [
            ...row.map((value) => value * inverseScale[i]!),
            ...Array.from({ length: n }, (_, j) => (i === j ? inverseScale[i]! : 0)),
        ]);
        for (let col = 0; col < n; col++) {
            let pivot = col;
            for (let r = col + 1; r < n; r++) {
                if (Math.abs(aug[r]![col]!) > Math.abs(aug[pivot]![col]!)) pivot = r;
            }
            if (Math.abs(aug[pivot]![col]!) <= EPS) {
                throw scienceError("science.matrix.singular");
            }
            if (pivot !== col) [aug[col], aug[pivot]] = [aug[pivot]!, aug[col]!];
            const pv = aug[col]![col]!;
            for (let k = 0; k < 2 * n; k++) aug[col]![k]! /= pv;
            for (let r = 0; r < n; r++) {
                if (r === col) continue;
                const factor = aug[r]![col]!;
                if (Math.abs(factor) < EPS) continue;
                for (let k = 0; k < 2 * n; k++) aug[r]![k]! -= factor * aug[col]![k]!;
            }
        }
        return aug.map((row) => row.slice(n));
    }

    /**
     * Real eigenvalues of a square matrix.
     *
     * 1x1, 2x2 and 3x3 use closed forms (a symmetric 3x3 goes through Jacobi,
     * which is exact for clustered eigenvalues). 2x2 throws when the
     * discriminant is negative (complex pair); 3x3 returns only the real root
     * when the pair is complex. Larger sizes are supported only for symmetric
     * matrices, solved with the Jacobi rotation method.
     */
    eigenvalues(m: Matrix): number[] {
        this.#validate(m, "m");
        this.#assertSquare(m, "eigenvalues");
        const n = m.length;
        // Eigenvalues scale linearly, so normalize by the largest entry: every
        // epsilon test below becomes relative and badly scaled matrices behave
        // like well scaled ones.
        let scale = 0;
        for (const row of m) for (const value of row) scale = Math.max(scale, Math.abs(value));
        if (scale === 0) return new Array<number>(n).fill(0);
        const normalized: Matrix = m.map((row) => row.map((value) => value / scale));
        let values: number[];
        if (n === 1) values = [normalized[0]![0]!];
        else if (n === 2) values = this.#eigen2(normalized);
        else if (n === 3) {
            // A symmetric 3x3 has three real eigenvalues; Jacobi stays accurate
            // when they are nearly equal, where the closed-form cubic does not.
            values = this.#isSymmetric(normalized)
                ? this.#jacobi(normalized)
                : this.#eigen3(normalized);
        } else {
            if (!this.#isSymmetric(normalized)) {
                throw scienceError("science.matrix.eigenSymmetric", { size: String(n) });
            }
            values = this.#jacobi(normalized);
        }
        return values.map((value) => value * scale);
    }

    #isSymmetric(m: Matrix): boolean {
        for (let i = 0; i < m.length; i++) {
            for (let j = i + 1; j < m.length; j++) {
                if (Math.abs(m[i]![j]! - m[j]![i]!) > EPS) return false;
            }
        }
        return true;
    }

    #eigen2(m: Matrix): number[] {
        const a = m[0]![0]!;
        const b = m[0]![1]!;
        const c = m[1]![0]!;
        const d = m[1]![1]!;
        const trace = a + d;
        const det = a * d - b * c;
        const disc = trace * trace - 4 * det;
        if (disc < -EPS) {
            throw scienceError("science.matrix.complexEigenvalues");
        }
        const root = Math.sqrt(Math.max(0, disc));
        return [(trace - root) / 2, (trace + root) / 2];
    }

    #eigen3(m: Matrix): number[] {
        const a = m[0]![0]!;
        const b = m[0]![1]!;
        const c = m[0]![2]!;
        const d = m[1]![0]!;
        const e = m[1]![1]!;
        const f = m[1]![2]!;
        const g = m[2]![0]!;
        const h = m[2]![1]!;
        const i = m[2]![2]!;
        const p = a + e + i;
        const q = a * e - b * d + a * i - c * g + e * i - f * h;
        const r = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
        // Depressed cubic x^3 + px + q = 0 with lambda = x + p0/3.
        const p2 = q - (p * p) / 3;
        const q2 = (-2 * p * p * p) / 27 + (p * q) / 3 - r;
        const disc = (q2 * q2) / 4 + (p2 * p2 * p2) / 27;
        const shift = p / 3;
        if (disc > EPS) {
            const sqrt = Math.sqrt(disc);
            const u = Math.cbrt(-q2 / 2 + sqrt);
            const v = Math.cbrt(-q2 / 2 - sqrt);
            return [u + v + shift];
        }
        if (Math.abs(p2) < EPS) {
            const root = Math.cbrt(-q2) + shift;
            return [root, root, root];
        }
        const radius = 2 * Math.sqrt(-p2 / 3);
        const arg = Math.max(-1, Math.min(1, ((3 * q2) / (2 * p2)) * Math.sqrt(-3 / p2)));
        const theta = Math.acos(arg) / 3;
        return [0, 1, 2]
            .map((k) => radius * Math.cos(theta - (2 * Math.PI * k) / 3) + shift)
            .sort((x, y) => x - y);
    }

    #jacobi(m: Matrix): number[] {
        const n = m.length;
        const a = m.map((row) => [...row]);
        for (let sweep = 0; sweep < 100; sweep++) {
            let off = 0;
            for (let i = 0; i < n; i++) {
                for (let j = i + 1; j < n; j++) off += a[i]![j]! * a[i]![j]!;
            }
            if (off < EPS) break;
            for (let p = 0; p < n; p++) {
                for (let q = p + 1; q < n; q++) {
                    const apq = a[p]![q]!;
                    if (Math.abs(apq) < EPS) continue;
                    const app = a[p]![p]!;
                    const aqq = a[q]![q]!;
                    const angle = (aqq - app) / (2 * apq);
                    const t =
                        (angle >= 0 ? 1 : -1) / (Math.abs(angle) + Math.sqrt(angle * angle + 1));
                    const cos = 1 / Math.sqrt(t * t + 1);
                    const sin = t * cos;
                    for (let k = 0; k < n; k++) {
                        const akp = a[k]![p]!;
                        const akq = a[k]![q]!;
                        a[k]![p] = cos * akp - sin * akq;
                        a[k]![q] = sin * akp + cos * akq;
                    }
                    for (let k = 0; k < n; k++) {
                        const apk = a[p]![k]!;
                        const aqk = a[q]![k]!;
                        a[p]![k] = cos * apk - sin * aqk;
                        a[q]![k] = sin * apk + cos * aqk;
                    }
                }
            }
        }
        return a.map((row, i) => row[i]!).sort((x, y) => x - y);
    }

    #validate(m: Matrix, name: string): void {
        if (!Array.isArray(m) || m.length === 0) {
            throw scienceError("science.matrix.notEmpty", { name });
        }
        const width = m[0]!.length;
        if (width === 0) {
            throw scienceError("science.matrix.noColumns", { name });
        }
        m.forEach((row, i) => {
            if (!Array.isArray(row) || row.length !== width) {
                throw scienceError("science.matrix.ragged", {
                    name,
                    row: String(i),
                    length: String(row?.length ?? 0),
                    width: String(width),
                });
            }
            row.forEach((value, j) => {
                if (typeof value !== "number" || !Number.isFinite(value)) {
                    throw scienceError("science.matrix.nonFinite", {
                        name,
                        row: String(i),
                        column: String(j),
                    });
                }
            });
        });
    }

    #assertSquare(m: Matrix, operation: string): void {
        if (m.length !== m[0]!.length) {
            throw scienceError("science.matrix.notSquare", {
                operation,
                dimensions: this.#dim(m),
            });
        }
    }

    #dim(m: Matrix): string {
        return `${m.length}x${m[0]!.length}`;
    }
}
