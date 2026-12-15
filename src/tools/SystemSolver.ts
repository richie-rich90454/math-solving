import type { SystemEquation, SystemSolution } from "../types/index.js";

const EPS = 1e-10;
const fmt = (n: number) => (Math.abs(n) < EPS ? "0" : parseFloat(n.toFixed(6)).toString());

export class SystemSolver {
    solve(eq: SystemEquation): SystemSolution {
        const { coefficients, constants, variables } = eq;
        const n = coefficients.length;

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

        // Row-equilibrate the augmented matrix: scaling an equation by a
        // nonzero constant leaves the solution set unchanged, and it makes the
        // pivot epsilon relative to each row so a badly scaled but invertible
        // system is not mistaken for a singular one. The determinant of the
        // original matrix is the equilibrated determinant times the product of
        // the row scales, so one elimination pass yields both.
        const scales = coefficients.map((row) =>
            row.reduce((max, value) => Math.max(max, Math.abs(value)), 0),
        );
        const m = coefficients.map((row, i) => {
            const inverse = scales[i]! > 0 ? 1 / scales[i]! : 1;
            return [...row.map((value) => value * inverse), constants[i]! * inverse];
        });

        const eliminationSteps: string[] = [];
        const pivotCols: number[] = [];
        const pivotRows: number[] = [];
        let row = 0;
        let detEquilibrated = 1;
        let swaps = 0;
        let singular = false;

        for (let col = 0; col < n && row < n; col++) {
            let pivot = row;
            for (let r = row + 1; r < n; r++) {
                if (Math.abs(m[r]![col]!) > Math.abs(m[pivot]![col]!)) pivot = r;
            }
            if (Math.abs(m[pivot]![col]!) < EPS) {
                singular = true;
                eliminationSteps.push(`No pivot in column ${col + 1}`);
                continue;
            }
            if (pivot !== row) {
                [m[row], m[pivot]] = [m[pivot]!, m[row]!];
                swaps++;
                eliminationSteps.push(`Swap row ${row + 1} with row ${pivot + 1}`);
            }
            const pv = m[row]![col]!;
            detEquilibrated *= pv;
            for (let r = 0; r < n; r++) {
                if (r === row) continue;
                const factor = m[r]![col]! / pv;
                if (Math.abs(factor) < EPS) continue;
                for (let k = col; k <= n; k++) m[r]![k]! -= factor * m[row]![k]!;
                eliminationSteps.push(
                    `Row ${r + 1} = row ${r + 1} - (${fmt(factor)}) row ${row + 1}`,
                );
            }
            pivotCols.push(col);
            pivotRows.push(row);
            row++;
        }

        const scaleProduct = scales.reduce((product, scale) => product * scale, 1);
        const det = singular ? 0 : detEquilibrated * scaleProduct * (swaps % 2 === 0 ? 1 : -1);
        const steps: string[] = [`Determinant = ${fmt(det)}`, ...eliminationSteps];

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
}
