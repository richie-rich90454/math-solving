import type { SolverResult, SolutionStep } from "../../types/index.js";

interface Token {
    type: "number" | "op" | "uop" | "lparen" | "rparen";
    value: string;
    prec: number;
}

export class ArithmeticSolver {
    solve(expression: string): SolverResult {
        const steps: SolutionStep[] = [];
        const tokens = this.#tokenize(expression);
        const result = this.#evalTokens(tokens, steps);
        return {
            expression,
            latex: this.#toLatex(expression),
            resultLatex: this.#toLatex(String(result)),
            steps,
            raw: String(result),
        };
    }

    #tokenize(expr: string): Token[] {
        const tokens: Token[] = [];
        let i = 0;
        let prevType: string | null = null;
        while (i < expr.length) {
            const ch = expr[i]!;
            if (/\s/.test(ch)) {
                i++;
                continue;
            }
            if (/\d|\./.test(ch)) {
                let num = "";
                while (i < expr.length && /[\d.]/.test(expr[i]!)) num += expr[i++];
                tokens.push({ type: "number", value: num, prec: 0 });
                prevType = "number";
            } else if (ch === "(") {
                tokens.push({ type: "lparen", value: "(", prec: 0 });
                i++;
                prevType = "lparen";
            } else if (ch === ")") {
                tokens.push({ type: "rparen", value: ")", prec: 0 });
                i++;
                prevType = "rparen";
            } else if (ch === "-" && (!prevType || prevType === "op" || prevType === "lparen")) {
                tokens.push({ type: "uop", value: "u-", prec: 4 });
                i++;
                prevType = "uop";
            } else if ("+-*/^".includes(ch)) {
                const prec = ch === "^" ? 3 : ch === "*" || ch === "/" ? 2 : 1;
                tokens.push({ type: "op", value: ch!, prec });
                i++;
                prevType = "op";
            } else {
                i++;
            }
        }
        return tokens;
    }

    #evalTokens(tokens: Token[], steps: SolutionStep[]): number {
        let stepNum = 0;

        const toRPN = (t: Token[]): Token[] => {
            const out: Token[] = [];
            const ops: Token[] = [];
            for (const tok of t) {
                if (tok.type === "number") {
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

        const evalRPN = (rpn: Token[]): number => {
            const stack: number[] = [];
            for (const tok of rpn) {
                if (tok.type === "number") {
                    stack.push(parseFloat(tok.value));
                } else if (tok.type === "uop" && tok.value === "u-") {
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
                    const b = stack.pop() ?? 0;
                    const a = stack.pop() ?? 0;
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
                            result = 0;
                    }
                    const desc = `${this.#format(a)} ${this.#opSymbol(tok.value)} ${this.#format(b)} = ${this.#format(result)}`;
                    steps.push({
                        index: ++stepNum,
                        description: `Compute step ${stepNum}`,
                        expression: desc,
                        latex: this.#toLatex(desc),
                    });
                    stack.push(result);
                }
            }
            return stack[0] ?? 0;
        };

        const rpn = toRPN(tokens);
        return evalRPN(rpn);
    }

    #format(n: number): string {
        if (isNaN(n) || !isFinite(n)) return "0";
        return Number.isInteger(n) ? String(n) : parseFloat(n.toFixed(10)).toString();
    }

    #opSymbol(op: string): string {
        return { "+": "+", "-": "−", "*": "×", "/": "÷", "^": "^" }[op] ?? op;
    }

    #toLatex(expr: string): string {
        return expr.replace(/\*/g, " \\times ").replace(/\^(\S+)/g, "^{$1}");
    }
}
