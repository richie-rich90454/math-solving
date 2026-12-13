import nerdamer from "nerdamer";

export interface RearrangeResult {
    result: string;
    steps: string[];
    error?: string;
}

function splitRoots(inner: string): string[] {
    const out: string[] = [];
    let depth = 0;
    let current = "";
    for (const ch of inner) {
        if (ch === "(" || ch === "[" || ch === "{") depth++;
        if (ch === ")" || ch === "]" || ch === "}") depth--;
        if (ch === "," && depth === 0) {
            if (current.trim()) out.push(current.trim());
            current = "";
        } else {
            current += ch;
        }
    }
    if (current.trim()) out.push(current.trim());
    return out;
}

export class EquationRearranger {
    rearrange(equation: string, variable: string): RearrangeResult {
        const steps: string[] = [];
        const fail = (message: string): RearrangeResult => ({ result: "", steps, error: message });

        const input = equation?.trim() ?? "";
        const target = variable?.trim() ?? "";
        if (!input) return fail("Equation is empty.");
        if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(target)) {
            return fail(`Invalid variable name: "${variable}".`);
        }
        if ((input.match(/=/g) ?? []).length > 1) {
            return fail("Equation must contain at most one '='.");
        }

        try {
            const [lhs, rhs] = input.includes("=")
                ? input.split("=").map((s) => s.trim())
                : [input, "0"];
            if (!lhs) return fail("Left side of the equation is empty.");

            const moved = rhs ? `(${lhs}) - (${rhs})` : lhs;
            steps.push(`Start: ${input}`);
            if (rhs !== "0") steps.push(`Move all terms to one side: ${moved} = 0`);
            else steps.push(`Set the expression equal to zero: ${moved} = 0`);

            const raw = String(nerdamer.solve(moved, target)).trim();
            if (/^\{(all|every)\}$/i.test(raw)) {
                steps.push(`The equation is true for every value of ${target}.`);
                const result = `${target} can be any value`;
                steps.push(`Result: ${result}`);
                return { result, steps };
            }
            const roots = splitRoots(raw.replace(/^[\[{]/, "").replace(/[\]}]$/, ""));
            if (roots.length === 0) return fail(`No solution for ${target} found.`);

            steps.push(`Solve for ${target}: ${roots.join(" or ")}`);
            const result =
                roots.length === 1
                    ? `${target} = ${roots[0]}`
                    : `${target} = ${roots.join(" or ")}`;
            steps.push(`Result: ${result}`);
            return { result, steps };
        } catch (err) {
            return fail(err instanceof Error ? err.message : "Could not rearrange the equation.");
        }
    }
}
