import type { SolverResult, SolutionStep } from "../../types/index.js";

const OPERATIONS = [
    "mean",
    "median",
    "mode",
    "min",
    "max",
    "sum",
    "std",
    "variance",
    "range",
] as const;

type Operation = (typeof OPERATIONS)[number];

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : parseFloat(n.toFixed(6)).toString());

export class StatisticsSolver {
    solve(expression: string): SolverResult {
        const steps: SolutionStep[] = [];
        const fail = (message: string): SolverResult => ({
            expression,
            latex: expression,
            resultLatex: "",
            steps,
            raw: "",
            error: message,
        });

        const match = expression.trim().match(/^([a-z]+)\s*[(\s]\s*([^)]*)\)?$/i);
        if (!match) return fail("Use a function such as mean(1, 2, 3).");

        const op = match[1]!.toLowerCase() as Operation;
        if (!OPERATIONS.includes(op)) return fail(`Unknown statistic: ${match[1]}`);

        const tokens = match[2]!.split(/[,\s]+/).filter((token) => token !== "");
        const values = tokens.map((token) => Number(token));
        const invalid = tokens.find((token, index) => !Number.isFinite(values[index]));
        if (invalid !== undefined) return fail(`Invalid number: ${invalid}`);
        if (values.length === 0) return fail("Enter at least one number.");

        const sorted = [...values].sort((a, b) => a - b);
        const sum = values.reduce((acc, v) => acc + v, 0);
        const mean = sum / values.length;
        const variance =
            values.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / values.length;

        steps.push({
            index: 0,
            description: "Values",
            expression: sorted.join(", "),
            latex: sorted.join(", "),
        });
        steps.push({
            index: 1,
            description: "Sum",
            expression: String(fmt(sum)),
            latex: String(fmt(sum)),
        });

        let result: string;
        switch (op) {
            case "sum":
                result = fmt(sum);
                break;
            case "mean":
                result = fmt(mean);
                steps.push({
                    index: 2,
                    description: "Mean = sum / count",
                    expression: `${fmt(sum)} / ${values.length} = ${result}`,
                    latex: `\\frac{${fmt(sum)}}{${values.length}} = ${result}`,
                });
                break;
            case "median": {
                const mid = Math.floor(sorted.length / 2);
                result =
                    sorted.length % 2 === 0
                        ? fmt((sorted[mid - 1]! + sorted[mid]!) / 2)
                        : fmt(sorted[mid]!);
                steps.push({
                    index: 2,
                    description: "Median",
                    expression: result,
                    latex: result,
                });
                break;
            }
            case "mode": {
                const counts = new Map<number, number>();
                for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
                const max = Math.max(...counts.values());
                const modes =
                    max === 1
                        ? []
                        : [...counts.entries()].filter(([, c]) => c === max).map(([v]) => v);
                result = modes.length ? modes.map(fmt).join(", ") : "no mode";
                steps.push({
                    index: 2,
                    description: "Mode",
                    expression: result,
                    latex: result,
                });
                break;
            }
            case "min":
                result = fmt(sorted[0]!);
                break;
            case "max":
                result = fmt(sorted[sorted.length - 1]!);
                break;
            case "range":
                result = fmt(sorted[sorted.length - 1]! - sorted[0]!);
                break;
            case "variance":
                result = fmt(variance);
                steps.push({
                    index: 2,
                    description: "Population variance",
                    expression: result,
                    latex: result,
                });
                break;
            case "std":
                result = fmt(Math.sqrt(variance));
                steps.push({
                    index: 2,
                    description: "Population standard deviation = sqrt(variance)",
                    expression: `${fmt(variance)} -> ${result}`,
                    latex: `\\sqrt{${fmt(variance)}} = ${result}`,
                });
                break;
        }

        return {
            expression,
            latex: expression,
            resultLatex: result,
            steps,
            raw: result,
        };
    }
}
