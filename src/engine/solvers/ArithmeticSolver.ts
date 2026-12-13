import type { SolverResult, SolutionStep } from "../../types/index.js";
import { toLatex } from "../latex.js";

interface Token {
    type: "number" | "constant" | "op" | "uop" | "lparen" | "rparen";
    value: string;
    prec: number;
}

const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E };
const NUMBER_RE = /^(\d+\.?\d*|\.\d+)$/;

export class ArithmeticSolver {
    solve(expression: string): SolverResult {
        const steps: SolutionStep[] = [];
        const { tokens, error } = this.#tokenize(expression);
        if (error) return this.#errorResult(expression, error);
        if (tokens.length === 0) return this.#errorResult(expression, "Enter an expression.");

        const { value, error: evalError } = this.#evalTokens(tokens, steps);
        if (evalError) return this.#errorResult(expression, evalError, steps);

        return {
            expression,
            latex: toLatex(expression),
            resultLatex: toLatex(String(value)),
            steps,
            raw: String(value),
        };
    }

    #errorResult(expression: string, message: string, steps: SolutionStep[] = []): SolverResult {
        return {
            expression,
            latex: toLatex(expression),
            resultLatex: "",
            steps,
            raw: "",
            error: message,
        };
    }

    #tokenize(expr: string): { tokens: Token[]; error?: string } {
        const tokens: Token[] = [];
        let i = 0;
        let prevType: string | null = null;
        let depth = 0;

        const endsOperand = (t: string | null) =>
            t === "number" || t === "constant" || t === "rparen";

        while (i < expr.length) {
            const ch = expr[i]!;
            if (/\s/.test(ch)) {
                i++;
                continue;
            }

            if (/\d|\./.test(ch)) {
                if (endsOperand(prevType)) tokens.push({ type: "op", value: "*", prec: 2 });
                let num = "";
                while (i < expr.length && /[\d.]/.test(expr[i]!)) num += expr[i++];
                if ((num.match(/\./g) ?? []).length > 1 || !NUMBER_RE.test(num)) {
                    return { tokens, error: `Invalid number: ${num}` };
                }
                if ((expr[i] === "e" || expr[i] === "E") && /^[+-]?\d/.test(expr.slice(i + 1))) {
                    num += expr[i++];
                    if (expr[i] === "+" || expr[i] === "-") num += expr[i++];
                    while (i < expr.length && /\d/.test(expr[i]!)) num += expr[i++];
                }
                tokens.push({ type: "number", value: num, prec: 0 });
                prevType = "number";
                continue;
            }

            if (/[a-z]/i.test(ch)) {
                let id = "";
                while (i < expr.length && /[a-z]/i.test(expr[i]!)) id += expr[i++];
                const lower = id.toLowerCase();
                if (!(lower in CONSTANTS)) return { tokens, error: `Unsupported term: ${id}` };
                if (endsOperand(prevType)) tokens.push({ type: "op", value: "*", prec: 2 });
                tokens.push({ type: "constant", value: lower, prec: 0 });
                prevType = "constant";
                continue;
            }

            if (ch === "π") {
                if (endsOperand(prevType)) tokens.push({ type: "op", value: "*", prec: 2 });
                tokens.push({ type: "constant", value: "pi", prec: 0 });
                prevType = "constant";
                i++;
                continue;
            }

            if (ch === "(") {
                if (endsOperand(prevType)) tokens.push({ type: "op", value: "*", prec: 2 });
                tokens.push({ type: "lparen", value: "(", prec: 0 });
                depth++;
                prevType = "lparen";
                i++;
                continue;
            }
            if (ch === ")") {
                if (depth === 0 || prevType === "op" || prevType === "lparen") {
                    return { tokens, error: "Mismatched parentheses." };
                }
                tokens.push({ type: "rparen", value: ")", prec: 0 });
                depth--;
                prevType = "rparen";
                i++;
                continue;
            }

            if (
                ch === "-" &&
                (!prevType || prevType === "op" || prevType === "uop" || prevType === "lparen")
            ) {
                tokens.push({ type: "uop", value: "u-", prec: 2 });
                prevType = "uop";
                i++;
                continue;
            }
            if (
                ch === "+" &&
                (!prevType || prevType === "op" || prevType === "uop" || prevType === "lparen")
            ) {
                i++;
                continue;
            }
            if ("+-*/^".includes(ch)) {
                if (prevType === "op" || prevType === "uop" || prevType === "lparen" || !prevType) {
                    return { tokens, error: `Unexpected operator: ${ch}` };
                }
                const prec = ch === "^" ? 3 : ch === "*" || ch === "/" ? 2 : 1;
                tokens.push({ type: "op", value: ch, prec });
                prevType = "op";
                i++;
                continue;
            }

            return { tokens, error: `Unsupported character: ${ch}` };
        }

        if (depth !== 0) return { tokens, error: "Mismatched parentheses." };
        if (prevType === "op" || prevType === "uop")
            return { tokens, error: "Incomplete expression." };
        return { tokens };
    }

    #evalTokens(tokens: Token[], steps: SolutionStep[]): { value: number; error?: string } {
        let stepNum = 0;

        const toRPN = (t: Token[]): Token[] => {
            const out: Token[] = [];
            const ops: Token[] = [];
            for (const tok of t) {
                if (tok.type === "number" || tok.type === "constant") {
                    out.push(tok);
                } else if (tok.type === "lparen") {
                    ops.push(tok);
                } else if (tok.type === "rparen") {
                    while (ops.length && ops[ops.length - 1]!.type !== "lparen")
                        out.push(ops.pop()!);
                    ops.pop();
                } else if (tok.type === "uop") {
                    ops.push(tok);
                } else {
                    while (ops.length && ops[ops.length - 1]!.type !== "lparen") {
                        const top = ops[ops.length - 1]!;
                        if (top.prec > tok.prec || (top.prec === tok.prec && tok.value !== "^")) {
                            out.push(ops.pop()!);
                        } else {
                            break;
                        }
                    }
                    ops.push(tok);
                }
            }
            while (ops.length) out.push(ops.pop()!);
            return out;
        };

        const evalRPN = (rpn: Token[]): { value: number; error?: string } => {
            const stack: number[] = [];
            for (const tok of rpn) {
                if (tok.type === "number") {
                    stack.push(parseFloat(tok.value));
                } else if (tok.type === "constant") {
                    stack.push(CONSTANTS[tok.value]!);
                } else if (tok.type === "uop") {
                    const v = stack.pop();
                    const result = -(v ?? 0);
                    if (v !== undefined) {
                        steps.push({
                            index: ++stepNum,
                            description: `Negate ${this.#format(v)}`,
                            expression: `-${this.#format(v)} = ${this.#format(result)}`,
                            latex: `-${this.#format(v)} = ${this.#format(result)}`,
                        });
                    }
                    stack.push(result);
                } else {
                    const b = stack.pop();
                    const a = stack.pop();
                    if (a === undefined || b === undefined)
                        return { value: NaN, error: "Incomplete expression." };
                    if (tok.value === "/" && b === 0)
                        return { value: NaN, error: "Division by zero." };
                    let result: number;
                    switch (tok.value) {
                        case "+":
                            result = a + b;
                            break;
                        case "-":
                            result = a - b;
                            break;
                        case "*":
                            result = a * b;
                            break;
                        case "/":
                            result = a / b;
                            break;
                        case "^":
                            result = Math.pow(a, b);
                            break;
                        default:
                            return { value: NaN, error: `Unknown operator: ${tok.value}` };
                    }
                    const desc = `${this.#format(a)} ${this.#opSymbol(tok.value)} ${this.#format(b)} = ${this.#format(result)}`;
                    steps.push({
                        index: ++stepNum,
                        description: `Compute step ${stepNum}`,
                        expression: desc,
                        latex: toLatex(desc),
                    });
                    stack.push(result);
                }
            }
            if (stack.length !== 1) return { value: NaN, error: "Incomplete expression." };
            const value = stack[0]!;
            if (!Number.isFinite(value)) return { value, error: "Result is not a finite number." };
            return { value };
        };

        return evalRPN(toRPN(tokens));
    }

    #format(n: number): string {
        if (!Number.isFinite(n)) return "undefined";
        return Number.isInteger(n) ? String(n) : parseFloat(n.toFixed(10)).toString();
    }

    #opSymbol(op: string): string {
        return { "+": "+", "-": "−", "*": "×", "/": "÷", "^": "^" }[op] ?? op;
    }
}
