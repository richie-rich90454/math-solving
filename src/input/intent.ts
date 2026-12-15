import type { SolverCategory, SolverResult } from "../types/index.js";
import {
    UNIT_CATEGORIES,
    findUnit,
    fromBase,
    toBase,
    type Unit,
    type UnitCategory,
} from "../tools/UnitConverter.js";

export type IntentKind =
    | "solve"
    | "simplify"
    | "derivative"
    | "integral"
    | "limit"
    | "statistics"
    | "convert"
    | "graph"
    | "latex";

export interface Intent {
    kind: IntentKind;
    /** The math that is routed to the solver (or the raw text for LaTeX). */
    expression: string;
    category?: SolverCategory;
    /** A short human note shown next to the intent chip. */
    detail?: string;
    /** A fully computed answer, when the phrase can be evaluated locally. */
    result?: SolverResult;
    /** Prefill for the visual equation editor. */
    editorLatex?: string;
    /** Expressions to hand to the graph page. */
    graph?: string[];
}

const LATEX_HINT = /\\[a-zA-Z]+|[{}]/;

function looksLikeLatex(text: string): boolean {
    return LATEX_HINT.test(text);
}

function splitList(text: string): string[] {
    return text
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean);
}

function formatValue(value: number): string {
    if (!Number.isFinite(value)) return String(value);
    if (Math.abs(value) < 1e-10) return "0";
    return parseFloat(value.toPrecision(10)).toString();
}

function escapeLatex(text: string): string {
    return text.replace(/[\\{}$%&#_^~]/g, (char) => `\\${char}`);
}

function makeResult(
    expression: string,
    raw: string,
    resultLatex: string,
    steps: { description: string; expression: string; latex: string }[] = [],
): SolverResult {
    return {
        expression,
        latex: escapeLatex(expression),
        resultLatex,
        raw,
        steps: steps.map((step, index) => ({
            index,
            description: step.description,
            expression: step.expression,
            latex: step.latex,
        })),
    };
}

/* ------------------------------------------------------------------ */
/* A small, safe expression evaluator used for limits and integrals.  */
/* ------------------------------------------------------------------ */

type Token =
    | { type: "number"; value: number }
    | { type: "ident"; value: string }
    | { type: "op"; value: string };

function tokenize(source: string): Token[] {
    const tokens: Token[] = [];
    let i = 0;
    while (i < source.length) {
        const char = source[i]!;
        if (/\s/.test(char)) {
            i++;
            continue;
        }
        if (/[0-9.]/.test(char)) {
            let text = "";
            while (i < source.length && /[0-9.eE]/.test(source[i]!)) {
                // Stop at an exponent letter unless it is followed by digits.
                if (/[eE]/.test(source[i]!) && !/[0-9]/.test(source[i + 1] ?? "")) break;
                text += source[i];
                i++;
            }
            tokens.push({ type: "number", value: Number(text) });
            continue;
        }
        if (/[a-zA-Z]/.test(char)) {
            let text = "";
            while (i < source.length && /[a-zA-Z]/.test(source[i]!)) {
                text += source[i];
                i++;
            }
            tokens.push({ type: "ident", value: text });
            continue;
        }
        if ("+-*/^(),".includes(char)) {
            tokens.push({ type: "op", value: char });
            i++;
            continue;
        }
        // Unknown glyphs (LaTeX leftovers, unicode operators) are skipped.
        i++;
    }
    return tokens;
}

const FUNCTIONS: Record<string, (value: number) => number> = {
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    sec: (x) => 1 / Math.cos(x),
    csc: (x) => 1 / Math.sin(x),
    cot: (x) => 1 / Math.tan(x),
    asin: Math.asin,
    acos: Math.acos,
    atan: Math.atan,
    arcsin: Math.asin,
    arccos: Math.acos,
    arctan: Math.atan,
    sinh: Math.sinh,
    cosh: Math.cosh,
    tanh: Math.tanh,
    ln: Math.log,
    log: Math.log10,
    exp: Math.exp,
    sqrt: Math.sqrt,
    abs: Math.abs,
    floor: Math.floor,
    ceil: Math.ceil,
};

const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E };

/** Evaluates a plain math expression with `x` bound to a value. Returns NaN on failure. */
export function evaluateAt(expression: string, x: number): number {
    return evaluateWith(expression, { x });
}

/** Evaluates a plain math expression with named variables. Returns NaN on failure. */
export function evaluateWith(expression: string, variables: Record<string, number>): number {
    const tokens = tokenize(expression);
    let index = 0;

    const peek = (): Token | undefined => tokens[index];
    const take = (): Token | undefined => tokens[index++];
    const isOp = (value: string): boolean => {
        const token = peek();
        return token?.type === "op" && token.value === value;
    };

    const parseExpr = (): number => {
        let value = parseTerm();
        for (;;) {
            const token = peek();
            if (token?.type === "op" && (token.value === "+" || token.value === "-")) {
                take();
                const right = parseTerm();
                value = token.value === "+" ? value + right : value - right;
                continue;
            }
            return value;
        }
    };
    const parseTerm = (): number => {
        let value = parseUnary();
        for (;;) {
            const token = peek();
            if (token?.type === "op" && (token.value === "*" || token.value === "/")) {
                take();
                const right = parseUnary();
                value = token.value === "*" ? value * right : value / right;
                continue;
            }
            // Implicit multiplication: 2x, 2(3), x sin(x).
            if (
                token &&
                (token.type === "number" ||
                    token.type === "ident" ||
                    (token.type === "op" && token.value === "("))
            ) {
                value *= parseUnary();
                continue;
            }
            return value;
        }
    };
    const parseUnary = (): number => {
        if (isOp("-")) {
            take();
            return -parseUnary();
        }
        if (isOp("+")) {
            take();
            return parseUnary();
        }
        return parsePower();
    };
    const parsePower = (): number => {
        const base = parsePrimary();
        if (isOp("^")) {
            take();
            return base ** parseUnary();
        }
        return base;
    };
    const parsePrimary = (): number => {
        const token = take();
        if (!token) return NaN;
        if (token.type === "number") return token.value;
        if (token.type === "op" && token.value === "(") {
            const value = parseExpr();
            if (isOp(")")) take();
            return value;
        }
        if (token.type === "ident") {
            if (isOp("(")) {
                take();
                const argument = parseExpr();
                if (isOp(")")) take();
                const fn = FUNCTIONS[token.value.toLowerCase()];
                return fn ? fn(argument) : NaN;
            }
            const name = token.value.toLowerCase();
            if (name in variables) return variables[name]!;
            if (name in CONSTANTS) return CONSTANTS[name]!;
            if (FUNCTIONS[name]) return FUNCTIONS[name]!(variables.x ?? 0);
            return NaN;
        }
        return NaN;
    };

    const value = parseExpr();
    return index === tokens.length ? value : Number.isFinite(value) ? value : NaN;
}

function simpson(expression: string, from: number, to: number): number | null {
    if (!Number.isFinite(from) || !Number.isFinite(to)) return null;
    const n = 1000;
    const h = (to - from) / n;
    let total = evaluateAt(expression, from) + evaluateAt(expression, to);
    if (!Number.isFinite(total)) return null;
    for (let i = 1; i < n; i++) {
        const value = evaluateAt(expression, from + i * h);
        if (!Number.isFinite(value)) return null;
        total += value * (i % 2 === 0 ? 2 : 4);
    }
    return (total * h) / 3;
}

function numericLimit(
    expression: string,
    target: number | "infinity",
): { value: number; detail: string } | null {
    if (target === "infinity") {
        let previous = NaN;
        let last = NaN;
        let converged = false;
        for (const magnitude of [1e2, 1e3, 1e4, 1e5, 1e6]) {
            const value = evaluateAt(expression, magnitude);
            if (!Number.isFinite(value)) return null;
            if (
                Number.isFinite(previous) &&
                Math.abs(value - previous) < 1e-3 * Math.max(1, Math.abs(value))
            ) {
                converged = true;
            }
            previous = value;
            last = value;
        }
        // Keep the value at the largest magnitude: it is the closest estimate.
        return converged ? { value: last, detail: "x \u2192 \u221E" } : null;
    }
    for (const eps of [1e-2, 1e-3, 1e-4, 1e-5]) {
        const left = evaluateAt(expression, target - eps);
        const right = evaluateAt(expression, target + eps);
        if (!Number.isFinite(left) || !Number.isFinite(right)) continue;
        if (Math.abs(left - right) < 1e-2 * Math.max(1, Math.abs(right))) {
            return { value: (left + right) / 2, detail: `x \u2192 ${formatValue(target)}` };
        }
        return null;
    }
    return null;
}

/* ------------------------------------------------------------------ */
/* Units                                                               */
/* ------------------------------------------------------------------ */

function findUnitLoose(category: UnitCategory, text: string): Unit | undefined {
    const needle = text.trim().toLowerCase();
    const direct = findUnit(category, needle);
    if (direct) return direct;
    return category.units.find(
        (unit) =>
            unit.name.toLowerCase() === needle ||
            unit.aliases.some((alias) => alias.toLowerCase() === needle),
    );
}

interface UnitConversion {
    value: number;
    unit: Unit;
    category: UnitCategory;
}

/**
 * Parses "5 km + 300 m in miles": quantities of one category summed in base
 * units, then converted to the requested unit.
 */
export function parseUnitExpression(text: string): UnitConversion | null {
    const match = /^(.*?)\s+(?:in|to)\s+([a-zA-Z\u00B0\u2032\u2033]+)\s*$/.exec(text.trim());
    if (!match) return null;
    const quantities = match[1]!;
    const targetText = match[2]!;

    let category: UnitCategory | undefined;
    let target: Unit | undefined;
    for (const candidate of UNIT_CATEGORIES) {
        const unit = findUnitLoose(candidate, targetText);
        if (unit) {
            category = candidate;
            target = unit;
            break;
        }
    }
    if (!category || !target) return null;

    let total = 0;
    const parts = quantities.match(/([+-]?)\s*(\d+(?:\.\d+)?)\s*([a-zA-Z\u00B0\u2032\u2033]+)/g);
    if (!parts) return null;
    for (const part of parts) {
        const piece = /^([+-]?)\s*(\d+(?:\.\d+)?)\s*([a-zA-Z\u00B0\u2032\u2033]+)$/.exec(part)!;
        const sign = piece[1]!;
        const amount = piece[2]!;
        const unit = findUnitLoose(category, piece[3]!);
        if (!unit) return null;
        const value = Number(amount) * (sign === "-" ? -1 : 1);
        total += toBase(unit, value);
    }
    return { value: fromBase(target, total), unit: target, category };
}

/* ------------------------------------------------------------------ */
/* Main classifier                                                     */
/* ------------------------------------------------------------------ */

export function classifyIntent(raw: string): Intent {
    const text = raw.trim();
    if (!text) return { kind: "solve", expression: "" };

    if (looksLikeLatex(text)) {
        return { kind: "latex", expression: text, editorLatex: text };
    }

    const graph = /^graph\s+(.+)$/i.exec(text);
    if (graph?.[1]) {
        const expressions = splitList(graph[1]);
        return { kind: "graph", expression: graph[1].trim(), graph: expressions };
    }

    const percent = /^(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)$/i.exec(text);
    if (percent?.[1] && percent[2]) {
        const part = Number(percent[1]) / 100;
        const whole = Number(percent[2]);
        return {
            kind: "solve",
            expression: `${part}*${whole}`,
            category: "arithmetic",
            detail: `${percent[1]}% of ${percent[2]}`,
        };
    }

    if (
        /\d\s*[a-zA-Z\u00B0\u2032\u2033]+\s*(?:[+-]\s*\d|\s+(?:in|to)\s)/.test(text) &&
        /\b(?:in|to)\b/i.test(text)
    ) {
        const conversion = parseUnitExpression(text);
        if (conversion) {
            const value = formatValue(conversion.value);
            const symbol = conversion.unit.symbol;
            return {
                kind: "convert",
                expression: text,
                detail: `${value} ${symbol}`,
                result: makeResult(
                    text,
                    `${value} ${symbol}`,
                    `${value}\\;\\text{${escapeLatex(symbol)}}`,
                    [
                        {
                            description: text,
                            expression: `${value} ${symbol}`,
                            latex: `${value}\\;\\text{${escapeLatex(symbol)}}`,
                        },
                    ],
                ),
            };
        }
    }

    const series =
        /^(sum|product)\s+from\s+([a-z])\s*=\s*(-?\d+)\s+to\s+(-?\d+)\s+of\s+(.+)$/i.exec(text);
    if (series?.[1] && series[2] && series[3] && series[4] && series[5]) {
        const [, operation, variable, fromText, toText, body] = series;
        const from = Number(fromText);
        const to = Number(toText);
        if (Math.abs(to - from) <= 10000) {
            let value = operation.toLowerCase() === "sum" ? 0 : 1;
            let failed = false;
            for (let k = from; k <= to; k++) {
                const term = evaluateWith(body, { [variable]: k });
                if (!Number.isFinite(term)) {
                    failed = true;
                    break;
                }
                value = operation.toLowerCase() === "sum" ? value + term : value * term;
            }
            if (!failed && Number.isFinite(value)) {
                const raw = formatValue(value);
                const symbol = operation.toLowerCase() === "sum" ? "\\sum" : "\\prod";
                return {
                    kind: "statistics",
                    expression: text,
                    category: "statistics",
                    result: makeResult(
                        text,
                        raw,
                        `${symbol}_{${variable}=${from}}^{${to}} ${escapeLatex(body)} = ${raw}`,
                        [
                            {
                                description: text,
                                expression: raw,
                                latex: `${symbol}_{${variable}=${from}}^{${to}} ${escapeLatex(body)} = ${raw}`,
                            },
                        ],
                    ),
                };
            }
        }
        return { kind: "statistics", expression: text, category: "statistics" };
    }

    const stats = /^(mean|median|mode|min|max|sum|std|variance|range)\s+of\s+(.+)$/i.exec(text);
    if (stats?.[1] && stats[2]) {
        return {
            kind: "statistics",
            expression: `${stats[1].toLowerCase()}(${splitList(stats[2]).join(", ")})`,
            category: "statistics",
        };
    }

    const derivative = /^(?:derivative|differentiate)\s+(?:of\s+)?(.+)$/i.exec(text);
    if (derivative?.[1]) {
        return {
            kind: "derivative",
            expression: `d/dx (${derivative[1]})`,
            category: "calculus",
        };
    }

    const integral =
        /^integral\s+(?:from\s+(-?\d+(?:\.\d+)?)\s+to\s+(-?\d+(?:\.\d+)?)\s+of\s+)?(.+)$/i.exec(
            text,
        );
    if (integral?.[3]) {
        const from = integral[1] !== undefined ? Number(integral[1]) : null;
        const to = integral[2] !== undefined ? Number(integral[2]) : null;
        const fn = integral[3];
        if (from !== null && to !== null) {
            const value = simpson(fn, from, to);
            if (value !== null) {
                const raw = formatValue(value);
                return {
                    kind: "integral",
                    expression: `integral (${fn})`,
                    category: "calculus",
                    detail: `\u222B from ${formatValue(from)} to ${formatValue(to)} \u2248 ${raw}`,
                    result: makeResult(
                        text,
                        raw,
                        `\\int_{${formatValue(from)}}^{${formatValue(to)}} ${escapeLatex(fn)}\\,dx \\approx ${raw}`,
                        [
                            {
                                description: text,
                                expression: raw,
                                latex: `\\int_{${formatValue(from)}}^{${formatValue(to)}} ${escapeLatex(fn)}\\,dx \\approx ${raw}`,
                            },
                        ],
                    ),
                };
            }
        }
        return {
            kind: "integral",
            expression: `integral (${fn})`,
            category: "calculus",
        };
    }

    const limit = /^limit\s+of\s+(.+?)\s+as\s+x\s+(?:goes\s+to|approaches|\u2192)\s+(.+)$/i.exec(
        text,
    );
    if (limit?.[1] && limit[2]) {
        const targetText = limit[2].trim().toLowerCase();
        const target = /^(infinity|\u221e|inf|oo)$/.test(targetText)
            ? ("infinity" as const)
            : Number(targetText);
        if (target === "infinity" || Number.isFinite(target)) {
            const found = numericLimit(limit[1], target);
            if (found) {
                return {
                    kind: "limit",
                    expression: text,
                    category: "calculus",
                    detail: found.detail,
                    result: makeResult(
                        text,
                        formatValue(found.value),
                        `${escapeLatex(limit[1])} \\to ${formatValue(found.value)}\\quad (${found.detail})`,
                        [
                            {
                                description: found.detail,
                                expression: formatValue(found.value),
                                latex: `${escapeLatex(limit[1])} \\to ${formatValue(found.value)}`,
                            },
                        ],
                    ),
                };
            }
        }
        return { kind: "limit", expression: text, category: "calculus" };
    }

    const simplify = /^simplif(?:y|ies)\s+(.+)$/i.exec(text);
    if (simplify?.[1]) return { kind: "simplify", expression: simplify[1] };

    const solveFor = /^solve\s+(.+?)\s+for\s+[a-zA-Z]\s*$/i.exec(text);
    if (solveFor?.[1]) return { kind: "solve", expression: solveFor[1] };

    return { kind: "solve", expression: text };
}
