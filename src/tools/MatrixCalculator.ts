export type Matrix = number[][];

const EPS = 1e-10;

export class MatrixCalculator {
    add(a: Matrix, b: Matrix): Matrix {
        this.#validate(a, "a");
        this.#validate(b, "b");
        if (a.length !== b.length || a[0]!.length !== b[0]!.length) {
            throw new Error(
                `Cannot add matrices of different dimensions: ${this.#dim(a)} and ${this.#dim(b)}.`,
            );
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
            throw new Error(
                `Cannot multiply ${this.#dim(a)} by ${this.#dim(b)}: columns of a (${shared}) must match rows of b (${b.length}).`,
            );
        }
        const result: Matrix = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                let sum = 0;
                for (let k = 0; k < shared; k++) sum += a[i]![k]! * b[k]![j]!;
                result[i]![j] = sum;
            }
        }
        return result;
    }

    determinant(m: Matrix): number {
        this.#validate(m, "m");
        this.#assertSquare(m, "determinant");
        const n = m.length;
        const a = m.map((row) => [...row]);
        let det = 1;
        for (let col = 0; col < n; col++) {
            let pivot = col;
            for (let r = col + 1; r < n; r++) {
                if (Math.abs(a[r]![col]!) > Math.abs(a[pivot]![col]!)) pivot = r;
            }
            if (Math.abs(a[pivot]![col]!) < EPS) return 0;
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
        if (Math.abs(this.determinant(m)) < EPS) {
            throw new Error("Cannot invert a singular matrix (determinant is zero).");
        }
        const aug: number[][] = m.map((row, i) => [
            ...row,
            ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
        ]);
        for (let col = 0; col < n; col++) {
            let pivot = col;
            for (let r = col + 1; r < n; r++) {
                if (Math.abs(aug[r]![col]!) > Math.abs(aug[pivot]![col]!)) pivot = r;
            }
            if (Math.abs(aug[pivot]![col]!) < EPS) {
                throw new Error("Cannot invert a singular matrix (determinant is zero).");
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

    #validate(m: Matrix, name: string): void {
        if (!Array.isArray(m) || m.length === 0) {
            throw new Error(`Matrix ${name} must be a non-empty array of rows.`);
        }
        const width = m[0]!.length;
        if (width === 0) {
            throw new Error(`Matrix ${name} must have at least one column.`);
        }
        m.forEach((row, i) => {
            if (!Array.isArray(row) || row.length !== width) {
                throw new Error(
                    `Matrix ${name} is ragged: row ${i} has length ${row?.length ?? 0}, expected ${width}.`,
                );
            }
            row.forEach((value, j) => {
                if (typeof value !== "number" || !Number.isFinite(value)) {
                    throw new Error(`Matrix ${name} contains a non-finite value at [${i}][${j}].`);
                }
            });
        });
    }

    #assertSquare(m: Matrix, operation: string): void {
        if (m.length !== m[0]!.length) {
            throw new Error(`Cannot compute ${operation} of a non-square matrix ${this.#dim(m)}.`);
        }
    }

    #dim(m: Matrix): string {
        return `${m.length}x${m[0]!.length}`;
    }
}
