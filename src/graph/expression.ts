import { LruCache } from "./lru.js";

export type ExpressionKind =
    | "explicit"
    | "implicit"
    | "polar"
    | "parametric"
    | "inequality"
    | "xOfY"
    | "empty";

export interface ParsedExpression {
    kind: ExpressionKind;
    primary: string;
    secondary: string;
    closed: boolean;
    orientation: "above" | "below" | "none";
    /** For a general inequality `L < R` (or `L > R`): true when the region is `L - R < 0`. */
    less: boolean;
    parameters: string[];
    error: string;
    /** Translation key for `error`; the UI renders this instead of the English text. */
    errorKey?: string;
}

const FUNCTION_NAMES = new Set([
    "sin",
    "cos",
    "tan",
    "asin",
    "acos",
    "atan",
    "atan2",
    "sinh",
    "cosh",
    "tanh",
    "sqrt",
    "abs",
    "exp",
    "log",
    "log10",
    "log2",
    "floor",
    "ceil",
    "round",
    "min",
    "max",
    "mod",
    "pow",
    "sign",
]);

/**
 * Rewrites absolute-value bars into abs(), pairing them by nesting depth so
 * ||x|-1| becomes abs(abs(x)-1).
 */
function convertAbs(source: string): string {
    let out = "";
    let open = 0;
    let inner = "";
    for (const char of source) {
        if (char !== "|") {
            out += char;
            inner += char;
            continue;
        }
        // "||x|" opens a nested abs instead of closing an empty one, so the
        // pairing is by content: a bar with nothing inside it opens.
        if (open > 0 && inner.trim() !== "") {
            out += ")";
            open -= 1;
        } else {
            out += "abs(";
            open += 1;
        }
        inner = "";
    }
    return out;
}

/**
 * Rewrites a user-typed expression into the dialect understood by
 * function-plot's built-in evaluator: unicode operators, PI/E constants,
 * |x| -> abs(x), ln -> log and implicit multiplication such as 2x or x(x+1).
 */
function normalizeUncached(raw: string): string {
    let value = raw.trim();
    if (!value) return "";

    value = value
        .replace(/[−–—]/g, "-")
        .replace(/[×·]/g, "*")
        .replace(/÷/g, "/")
        .replace(/≤/g, "<=")
        .replace(/≥/g, ">=")
        .replace(/≠/g, "!=")
        .replace(/π/g, "PI")
        .replace(/τ/g, "(2*PI)")
        .replace(/θ/g, "theta")
        // Digits are allowed next to pi (2pi), letters are not (pixel).
        .replace(/(?<![A-Za-z_])pi(?![A-Za-z0-9_])/gi, "PI")
        .replace(/\bln\s*\(/gi, "log(");

    value = convertAbs(value);

    // Scientific notation (1e-3) must survive both the Euler rewrite and the
    // implicit-multiplication pass, so park it behind a placeholder.
    const exponentLiterals: string[] = [];
    value = value.replace(
        /(?<![A-Za-z0-9_.])\d+(?:\.\d+)?[eE][+-]?\d+/g,
        (match: string): string => {
            exponentLiterals.push(match);
            return `\uE000${exponentLiterals.length - 1}\uE000`;
        },
    );

    // Euler's number, but only as a standalone lowercase token.
    value = value.replace(/(?<![A-Za-z_$])e(?![A-Za-z0-9_$])/g, "E");

    // 2x, 3(x+1), )(, ]( (and .5x)
    value = value.replace(/(?<![\w.])(\.\d+|\d+(?:\.\d+)?|\)|\])\s*(?=[A-Za-z([])/g, "$1*");

    // x(x+1) -> x*(x+1), but leave sin(x) and friends alone.
    value = value.replace(/([A-Za-z_][A-Za-z0-9_]*)\s*\(/g, (match: string, name: string): string =>
        FUNCTION_NAMES.has(name.toLowerCase()) ? match : `${name}*(`,
    );

    return value.replace(/\uE000(\d+)\uE000/g, (_, index: string): string => {
        return exponentLiterals[Number(index)]!;
    });
}

const normalizeCache = new LruCache<string, string>(400);

/** Cached: the same expression is normalized on every plot, table and slider tick. */
export function normalizeExpression(raw: string): string {
    const cached = normalizeCache.get(raw);
    if (cached !== undefined) return cached;
    const result = normalizeUncached(raw);
    normalizeCache.set(raw, result);
    return result;
}

function findParametersUncached(source: string): string[] {
    const found = new Set<string>();
    const matches = source.matchAll(/(?<![A-Za-z_])[abc](?![A-Za-z0-9_])/g);
    for (const match of matches) {
        found.add(match[0]!);
    }
    return ["a", "b", "c"].filter((letter) => found.has(letter));
}

const parameterCache = new LruCache<string, string[]>(400);

/** Parameter letters (a, b, c) that appear as standalone tokens. */
export function findParameters(source: string): string[] {
    const cached = parameterCache.get(source);
    if (cached !== undefined) return cached;
    const result = findParametersUncached(source);
    parameterCache.set(source, result);
    return result;
}

/** Splits on a separator, ignoring separators nested inside brackets. */
export function splitTopLevel(source: string, separator: string): string[] {
    const parts: string[] = [];
    let depth = 0;
    let current = "";
    for (const char of source) {
        if (char === "(" || char === "[" || char === "{") depth += 1;
        else if (char === ")" || char === "]" || char === "}") depth = Math.max(0, depth - 1);
        if (char === separator && depth === 0) {
            parts.push(current);
            current = "";
        } else {
            current += char;
        }
    }
    parts.push(current);
    return parts;
}

function topLevelEquals(source: string): number {
    let depth = 0;
    for (let i = 0; i < source.length; i += 1) {
        const char = source[i];
        if (char === "(" || char === "[" || char === "{") depth += 1;
        else if (char === ")" || char === "]" || char === "}") depth = Math.max(0, depth - 1);
        else if (char === "=" && depth === 0) {
            const previous = source[i - 1];
            const next = source[i + 1];
            if (previous === "<" || previous === ">" || previous === "!" || previous === "=")
                continue;
            if (next === "=") continue;
            return i;
        }
    }
    return -1;
}

function base(parameters: string[]): Omit<ParsedExpression, "kind"> {
    return {
        primary: "",
        secondary: "",
        closed: false,
        orientation: "none",
        less: false,
        parameters,
        error: "",
    };
}

function parseEquation(left: string, right: string, parameters: string[]): ParsedExpression {
    const lhs = left.trim().toLowerCase();
    if (lhs === "y" || /^[a-z]\s*\(\s*x\s*\)$/.test(lhs)) {
        return { ...base(parameters), kind: "explicit", primary: normalizeExpression(right) };
    }
    if (lhs === "x" || /^[a-z]\s*\(\s*y\s*\)$/.test(lhs)) {
        return {
            ...base(parameters),
            kind: "xOfY",
            primary: normalizeExpression(right).replace(/\by\b/g, "t"),
        };
    }
    if (lhs === "r" || /^r\s*\(\s*theta\s*\)$/.test(lhs)) {
        return { ...base(parameters), kind: "polar", primary: normalizeExpression(right) };
    }
    return {
        ...base(parameters),
        kind: "implicit",
        primary: `(${normalizeExpression(left)})-(${normalizeExpression(right)})`,
    };
}

function parseInequality(
    left: string,
    operator: string,
    right: string,
    parameters: string[],
): ParsedExpression {
    const below = operator.startsWith("<");
    const leftSide = left.trim().toLowerCase();
    const rightSide = right.trim().toLowerCase();

    if (leftSide === "y") {
        return {
            ...base(parameters),
            kind: "inequality",
            primary: normalizeExpression(right),
            closed: true,
            orientation: below ? "below" : "above",
        };
    }
    if (rightSide === "y") {
        return {
            ...base(parameters),
            kind: "inequality",
            primary: normalizeExpression(left),
            closed: true,
            orientation: below ? "above" : "below",
        };
    }
    // Any other form (x < 2, x^2 < 4, 2y < x, ...) is a general region:
    // shade where L - R is negative (or positive for >) instead of a half-plane.
    return {
        ...base(parameters),
        kind: "inequality",
        primary: `(${normalizeExpression(left)})-(${normalizeExpression(right)})`,
        closed: true,
        orientation: "none",
        less: below,
    };
}

function bracketsBalanced(source: string): boolean {
    let depth = 0;
    for (const char of source) {
        if (char === "(" || char === "[") depth += 1;
        else if (char === ")" || char === "]") {
            depth -= 1;
            if (depth < 0) return false;
        }
    }
    return depth === 0;
}

function parseUncached(raw: string): ParsedExpression {
    const source = raw.trim();
    const parameters = findParameters(source);
    if (!source) {
        return { ...base(parameters), kind: "empty" };
    }
    if (!bracketsBalanced(source)) {
        return {
            ...base(parameters),
            kind: "explicit",
            error: "Unbalanced parentheses.",
            errorKey: "graph.error.unbalanced",
        };
    }

    const normalized = source
        .replace(/[−–—]/g, "-")
        .replace(/≤/g, "<=")
        .replace(/≥/g, ">=")
        .replace(/π/g, "PI")
        .replace(/θ/g, "theta");

    const chain = normalized.match(/^([^<>]+)(<=|>=|<|>)([^<>]+)(<=|>=|<|>)([^<>]+)$/);
    if (chain) {
        const [, first, firstOp, middle, secondOp, second] = chain;
        // A chain is the conjunction of both comparisons: min(f1, f2) > 0 holds
        // exactly when both do. min is written with abs so function-plot's own
        // parser (which shades the region) understands it.
        const required = (left: string, operator: string, right: string): string =>
            operator.startsWith("<")
                ? `((${right.trim()})-(${left.trim()}))`
                : `((${left.trim()})-(${right.trim()}))`;
        const f1 = required(first!, firstOp!, middle!);
        const f2 = required(middle!, secondOp!, second!);
        return {
            ...base(parameters),
            kind: "inequality",
            primary: `((${f1})+(${f2})-abs((${f1})-(${f2})))/2`,
            closed: true,
            orientation: "none",
            less: false,
        };
    }

    const inequality = normalized.match(/^([^<>]+)(<=|>=|<|>)([^<>]+)$/);
    if (inequality) {
        const left = inequality[1]!;
        const operator = inequality[2]!;
        const right = inequality[3]!;
        return parseInequality(left, operator, right, parameters);
    }

    const equals = topLevelEquals(normalized);
    if (equals >= 0) {
        return parseEquation(normalized.slice(0, equals), normalized.slice(equals + 1), parameters);
    }

    const grouped = normalized.match(/^\(\s*(.+)\s*\)$/);
    if (grouped) {
        const inner = grouped[1]!;
        const parts = splitTopLevel(inner, ",");
        if (parts.length === 2 && /\bt\b/.test(inner)) {
            return {
                ...base(parameters),
                kind: "parametric",
                primary: normalizeExpression(parts[0]!),
                secondary: normalizeExpression(parts[1]!),
            };
        }
    }

    // Polar only for `r = ...` (handled above) or an expression that starts
    // with the radius token `r`, e.g. `r*cos(theta)`. Otherwise `theta` is just
    // another variable name and is plotted as x (sin(theta) is a sine wave).
    if (/\btheta\b/.test(normalized)) {
        if (/^\s*r\b/i.test(normalized)) {
            // r is the radius being defined, so it cannot appear on its own
            // right-hand side: r*cos(theta) is the curve r = cos(theta).
            const radius = normalized.replace(/^\s*r\s*\*?\s*/, "");
            return { ...base(parameters), kind: "polar", primary: normalizeExpression(radius) };
        }
        return {
            ...base(parameters),
            kind: "explicit",
            primary: normalizeExpression(normalized).replace(/\btheta\b/g, "x"),
        };
    }

    return { ...base(parameters), kind: "explicit", primary: normalizeExpression(normalized) };
}

const parseCache = new LruCache<string, ParsedExpression>(400);

export function parseExpression(raw: string): ParsedExpression {
    const cached = parseCache.get(raw);
    if (cached !== undefined) return cached;
    const result = parseUncached(raw);
    parseCache.set(raw, result);
    return result;
}
