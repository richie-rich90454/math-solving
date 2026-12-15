import { EvalBuiltIn } from "function-plot";
import { LruCache } from "./lru.js";

export type Evaluator = (value: number) => number;
export type RegionEvaluator = (x: number, y: number) => number;

interface EvalMeta {
    fn: string;
    scope: Record<string, number>;
}

type Compiled = (value: number) => number;

const FUNCTIONS: Record<string, (...args: number[]) => number> = {
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    asin: Math.asin,
    acos: Math.acos,
    atan: Math.atan,
    atan2: Math.atan2,
    sinh: Math.sinh,
    cosh: Math.cosh,
    tanh: Math.tanh,
    sqrt: Math.sqrt,
    abs: Math.abs,
    exp: Math.exp,
    log: Math.log,
    log10: Math.log10,
    log2: Math.log2,
    floor: Math.floor,
    ceil: Math.ceil,
    round: Math.round,
    sign: Math.sign,
    pow: Math.pow,
    min: Math.min,
    max: Math.max,
};

const CONSTANTS: Record<string, number> = { PI: Math.PI, E: Math.E };

type Token =
    | { kind: "number"; value: number }
    | { kind: "name"; value: string }
    | { kind: "op"; value: string };

function tokenize(source: string): Token[] | null {
    const tokens: Token[] = [];
    let index = 0;
    while (index < source.length) {
        const rest = source.slice(index);
        const char = source[index]!;
        if (/\s/.test(char)) {
            index += 1;
            continue;
        }
        const number = /^(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(rest);
        if (number) {
            tokens.push({ kind: "number", value: Number(number[0]) });
            index += number[0].length;
            continue;
        }
        const name = /^[A-Za-z_][A-Za-z0-9_]*/.exec(rest);
        if (name) {
            tokens.push({ kind: "name", value: name[0] });
            index += name[0].length;
            continue;
        }
        if ("+-*/^(),".includes(char)) {
            tokens.push({ kind: "op", value: char });
            index += 1;
            continue;
        }
        return null;
    }
    return tokens;
}

/**
 * Compiles a normalized expression into a plain JS closure when it only uses
 * arithmetic and the Math-backed function set. Anything else returns null and
 * the caller keeps function-plot's own parser, so behavior never regresses.
 */
function compileExpression(
    source: string,
    variable: string,
    scope: Record<string, number>,
): Compiled | null {
    const tokens = tokenize(source);
    if (!tokens || tokens.length === 0) return null;
    let index = 0;

    const peek = (): Token | undefined => tokens[index];
    const startsPrimary = (token: Token | undefined): boolean =>
        token !== undefined &&
        (token.kind === "number" ||
            token.kind === "name" ||
            (token.kind === "op" && token.value === "("));

    function parseExpression(): Compiled | null {
        return parseSum();
    }

    function parseSum(): Compiled | null {
        let left = parseProduct();
        if (!left) return null;
        for (;;) {
            const token = peek();
            if (!token || token.kind !== "op" || (token.value !== "+" && token.value !== "-"))
                break;
            index += 1;
            const right = parseProduct();
            if (!right) return null;
            const previous = left;
            left =
                token.value === "+"
                    ? (value: number): number => previous(value) + right(value)
                    : (value: number): number => previous(value) - right(value);
        }
        return left;
    }

    function parseProduct(): Compiled | null {
        let left = parseUnary();
        if (!left) return null;
        for (;;) {
            const token = peek();
            const operator =
                token && token.kind === "op" && (token.value === "*" || token.value === "/")
                    ? token.value
                    : null;
            if (operator) index += 1;
            else if (!startsPrimary(token)) break;
            const right = parseUnary();
            if (!right) return null;
            const previous = left;
            left =
                operator === "/"
                    ? (value: number): number => previous(value) / right(value)
                    : (value: number): number => previous(value) * right(value);
        }
        return left;
    }

    function parseUnary(): Compiled | null {
        const token = peek();
        if (token && token.kind === "op" && (token.value === "-" || token.value === "+")) {
            index += 1;
            const operand = parseUnary();
            if (!operand) return null;
            return token.value === "-" ? (value: number): number => -operand(value) : operand;
        }
        return parsePower();
    }

    function parsePower(): Compiled | null {
        const base = parsePrimary();
        if (!base) return null;
        const token = peek();
        if (token && token.kind === "op" && token.value === "^") {
            index += 1;
            const exponent = parseUnary();
            if (!exponent) return null;
            return (value: number): number => Math.pow(base(value), exponent(value));
        }
        return base;
    }

    function parseCall(name: string): Compiled | null {
        const fn = FUNCTIONS[name];
        if (!fn) return null;
        index += 1;
        const args: Compiled[] = [];
        const close = peek();
        if (close && close.kind === "op" && close.value === ")") {
            index += 1;
        } else {
            for (;;) {
                const arg = parseExpression();
                if (!arg) return null;
                args.push(arg);
                const separator = peek();
                if (separator && separator.kind === "op" && separator.value === ",") {
                    index += 1;
                    continue;
                }
                if (separator && separator.kind === "op" && separator.value === ")") {
                    index += 1;
                    break;
                }
                return null;
            }
        }
        return (value: number): number => fn(...args.map((arg) => arg(value)));
    }

    function parsePrimary(): Compiled | null {
        const token = peek();
        if (!token) return null;
        if (token.kind === "number") {
            index += 1;
            const constant = token.value;
            return (): number => constant;
        }
        if (token.kind === "op" && token.value === "(") {
            index += 1;
            const inner = parseExpression();
            const close = peek();
            if (!inner || !close || close.kind !== "op" || close.value !== ")") return null;
            index += 1;
            return inner;
        }
        if (token.kind !== "name") return null;
        index += 1;
        const name = token.value;
        const next = peek();
        if (next && next.kind === "op" && next.value === "(") return parseCall(name);
        if (name === variable) return (value: number): number => value;
        if (Object.prototype.hasOwnProperty.call(scope, name)) {
            const constant = scope[name]!;
            return (): number => constant;
        }
        if (Object.prototype.hasOwnProperty.call(CONSTANTS, name)) {
            const constant = CONSTANTS[name]!;
            return (): number => constant;
        }
        return null;
    }

    const compiled = parseExpression();
    if (!compiled || index !== tokens.length) return null;
    return compiled;
}

const evaluatorCache = new LruCache<string, Compiled | null>(200);

function cacheKey(expression: string, variable: string, scope: Record<string, number>): string {
    return `${variable}\u0000${expression}\u0000${JSON.stringify(scope)}`;
}

/**
 * Numeric evaluator that reuses function-plot's own expression parser, so the
 * analysis (roots, extrema, tables) agrees with what is drawn. The meta object
 * is stable per evaluator, which lets the parser cache its compiled form.
 */
export function createEvaluator(
    expression: string,
    variable: "x" | "theta" | "t",
    scope: Record<string, number> = {},
): Evaluator {
    const key = cacheKey(expression, variable, scope);
    let compiled = evaluatorCache.get(key);
    if (compiled === undefined) {
        compiled = compileExpression(expression, variable, scope);
        evaluatorCache.set(key, compiled);
    }
    if (compiled) {
        const fast = compiled;
        return (value: number): number => {
            const result = fast(value);
            return Number.isFinite(result) ? result : NaN;
        };
    }

    const meta: EvalMeta = { fn: expression, scope };
    // Expressions the fast path cannot compile keep the exact original behavior.
    return (value: number): number => {
        try {
            const result: unknown = EvalBuiltIn(meta, "fn", { [variable]: value });
            return typeof result === "number" && Number.isFinite(result) ? result : NaN;
        } catch {
            return NaN;
        }
    };
}

/**
 * Two-variable evaluator for shading regions such as `x^2 < 4` or `2y < x`.
 * Uses the same function-plot parser as the single-variable evaluator.
 */
export function createRegionEvaluator(
    expression: string,
    scope: Record<string, number> = {},
): RegionEvaluator {
    const meta: EvalMeta = { fn: expression, scope };
    return (x: number, y: number): number => {
        try {
            const result: unknown = EvalBuiltIn(meta, "fn", { x, y });
            return typeof result === "number" && Number.isFinite(result) ? result : NaN;
        } catch {
            return NaN;
        }
    };
}
