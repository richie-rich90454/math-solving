import type { SystemEquation, SystemSolution } from "../types/index.js";

export class SystemSolver {
    solve(eq: SystemEquation): SystemSolution {
        const { coefficients, constants, variables } = eq;
        const n = coefficients.length;
        const steps: string[] = [];
        const solutions: number[] = [];

        if (n === 2) {
            const [[a11, a12], [a21, a22]] = coefficients as [[number, number], [number, number]];
            const [b1, b2] = constants as [number, number];
            const det = a11! * a22! - a12! * a21!;
            steps.push(`Determinant = ${a11}·${a22} - ${a12}·${a21} = ${det}`);

            if (Math.abs(det) < 1e-10) {
                steps.push("System has no unique solution (determinant = 0)");
            } else {
                const x = (b1! * a22! - a12! * b2!) / det;
                const y = (a11! * b2! - b1! * a21!) / det;
                solutions.push(x, y);
                steps.push(
                    `${variables[0]} = (${b1}·${a22} - ${a12}·${b2}) / ${det} = ${x.toFixed(4)}`,
                );
                steps.push(
                    `${variables[1]} = (${a11}·${b2} - ${b1}·${a21}) / ${det} = ${y.toFixed(4)}`,
                );
            }
        } else if (n === 3) {
            const det = this.#det3(coefficients as number[][]);
            steps.push(`Determinant = ${det.toFixed(4)}`);

            if (Math.abs(det) < 1e-10) {
                steps.push("System has no unique solution (determinant = 0)");
            } else {
                for (let i = 0; i < 3; i++) {
                    const di = this.#det3(this.#replaceCol(coefficients, constants, i));
                    const val = di / det;
                    solutions.push(val);
                    steps.push(
                        `${variables[i]} = D${i + 1} / D = ${di.toFixed(4)} / ${det.toFixed(4)} = ${val.toFixed(4)}`,
                    );
                }
            }
        }

        const values: Record<string, number> = {};
        for (let i = 0; i < variables.length && i < solutions.length; i++) {
            values[variables[i]!] = solutions[i]!;
        }

        return { values, steps, ...(n <= 3 ? { determinant: this.#detN(coefficients) } : {}) };
    }

    #detN(m: number[][]): number {
        if (m.length === 2) return m[0]![0]! * m[1]![1]! - m[0]![1]! * m[1]![0]!;
        return this.#det3(m);
    }

    #det3(m: number[][]): number {
        return (
            m[0]![0]! * (m[1]![1]! * m[2]![2]! - m[1]![2]! * m[2]![1]!) -
            m[0]![1]! * (m[1]![0]! * m[2]![2]! - m[1]![2]! * m[2]![0]!) +
            m[0]![2]! * (m[1]![0]! * m[2]![1]! - m[1]![1]! * m[2]![0]!)
        );
    }

    #replaceCol(m: number[][], col: number[], idx: number): number[][] {
        return m.map((row, i) => row.map((_, j) => (j === idx ? col[i]! : row[j]!)));
    }
}
