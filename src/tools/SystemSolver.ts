import type { SystemEquation, SystemSolution } from "../types/index.js";

const EPS = 1e-10;
const fmt = (n: number) => (Math.abs(n) < EPS ? "0" : parseFloat(n.toFixed(6)).toString());

export class SystemSolver {
    solve(eq: SystemEquation): SystemSolution {
        const { coefficients, constants, variables } = eq;
        const n = coefficients.length;
        const steps: string[] = [];

        if (
            n === 0 ||
            constants.length !== n ||
            coefficients.some((row) => row.length !== n) ||
            variables.length < n
        ) {
            return {
                values: {},
                steps: [
                    "Invalid system: the coefficient matrix must be square and match the constants.",
                ],
            };
        }

        const det = this.#determinant(coefficients);
        steps.push(`Determinant = ${fmt(det)}`);

        const m = coefficients.map((row, i) => [...row, constants[i]!]);
        const pivotCols: number[] = [];
        const pivotRows: number[] = [];
        let row = 0;

        for (let col = 0; col < n && row < n; col++) {
            let pivot = row;
            for (let r = row + 1; r < n; r++) {
                if (Math.abs(m[r]![col]!) > Math.abs(m[pivot]![col]!)) pivot = r;
            }
            if (Math.abs(m[pivot]![col]!) < EPS) {
                steps.push(`No pivot in column ${col + 1}`);
                continue;
            }
            if (pivot !== row) {
                [m[row], m[pivot]] = [m[pivot]!, m[row]!];
                steps.push(`Swap row ${row + 1} with row ${pivot + 1}`);
            }
            const pv = m[row]![col]!;
            for (let r = 0; r < n; r++) {
                if (r === row) continue;
                const factor = m[r]![col]! / pv;
                if (Math.abs(factor) < EPS) continue;
                for (let k = col; k <= n; k++) m[r]![k]! -= factor * m[row]![k]!;
                steps.push(`Row ${r + 1} = row ${r + 1} - (${fmt(factor)}) row ${row + 1}`);
            }
            pivotCols.push(col);
            pivotRows.push(row);
            row++;
        }

        let inconsistent = false;
        for (let r = 0; r < n; r++) {
            const allZero = m[r]!.slice(0, n).every((v) => Math.abs(v) < EPS);
            if (allZero && Math.abs(m[r]![n]!) > EPS) inconsistent = true;
        }

        const values: Record<string, number> = {};
        if (inconsistent) {
            steps.push("The system has no solution.");
            return { values, steps, determinant: det };
        }
        if (pivotCols.length < n) {
            steps.push("The system has infinitely many solutions.");
            return { values, steps, determinant: det };
        }

        for (let i = 0; i < pivotCols.length; i++) {
            const r = pivotRows[i]!;
            const col = pivotCols[i]!;
            const value = m[r]![n]! / m[r]![col]!;
            values[variables[col]!] = value;
            steps.push(`${variables[col]} = ${fmt(value)}`);
        }

        return { values, steps, determinant: det };
    }

    #determinant(m: number[][]): number {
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
}
