import type { Formula, FormulaCategory } from "./types.js";
import { buildFormulaIndex, memoize } from "./search.js";
import { MATH_FORMULAS } from "./math.js";
import { PHYSICS_FORMULAS } from "./physics.js";
import { CHEMISTRY_FORMULAS } from "./chemistry.js";
import { STATISTICS_FORMULAS } from "./statistics.js";
import { FINANCE_FORMULAS } from "./finance.js";
import { ENGINEERING_FORMULAS } from "./engineering.js";
import { ASTRONOMY_FORMULAS } from "./astronomy.js";

export type { Formula, FormulaCategory, FormulaVariable, FormulaVariant } from "./types.js";
export type { FormulaIndex, SearchDocument } from "./search.js";

export const FORMULAS: Formula[] = [
    ...MATH_FORMULAS,
    ...PHYSICS_FORMULAS,
    ...CHEMISTRY_FORMULAS,
    ...STATISTICS_FORMULAS,
    ...FINANCE_FORMULAS,
    ...ENGINEERING_FORMULAS,
    ...ASTRONOMY_FORMULAS,
];

const FORMULA_INDEX = buildFormulaIndex(FORMULAS);

export const FORMULA_CATEGORIES: FormulaCategory[] = [
    "Mathematics",
    "Physics",
    "Chemistry",
    "Statistics",
    "Finance",
    "Engineering",
    "Astronomy",
];

export function formulasByCategory(category: FormulaCategory): Formula[] {
    return [...(FORMULA_INDEX.byCategory.get(category) ?? [])];
}

export function formulaSubcategories(category: FormulaCategory): string[] {
    const seen = new Set<string>();
    for (const formula of FORMULA_INDEX.byCategory.get(category) ?? []) {
        seen.add(formula.subcategory);
    }
    return [...seen];
}

export function matchesFormulaQuery(formula: Formula, query: string): boolean {
    return FORMULA_INDEX.matches(formula, query);
}

export function searchFormulas(query: string): Formula[] {
    return FORMULA_INDEX.search(query);
}

export function getFormula(id: string): Formula | undefined {
    return FORMULA_INDEX.byId.get(id);
}

/** Other formulas in the same category and subcategory, in catalog order. */
export function relatedFormulas(formula: Formula, limit = 5): Formula[] {
    const group = FORMULA_INDEX.bySubcategory.get(formula.subcategory) ?? [];
    const related: Formula[] = [];
    for (const item of group) {
        if (item.id === formula.id || item.category !== formula.category) continue;
        related.push(item);
        if (related.length >= limit) break;
    }
    return related;
}

/**
 * Ids renamed after their first release. Persisted references (for example
 * favorites in localStorage) must be migrated through {@link migrateFormulaId}.
 */
export const LEGACY_FORMULA_IDS: Readonly<Record<string, string>> = {
    "phys.momentum.circular-L": "phys.momentum.circular-l",
};

export function migrateFormulaId(id: string): string {
    return LEGACY_FORMULA_IDS[id] ?? id;
}

export interface ConditionSegment {
    text: string;
    math: boolean;
}

const MATH_MARKER = /[\\^_]/;
const WHITESPACE = /^\s+$/;
const SINGLE_LETTER = /^\p{L}$/u;
const OPERATOR_RUN = /^[+\-−=<>≤≥≠±·×÷/().,|'′″°%²³⁴⁵⁶⁷⁸⁹⁰¹⁻⁺√]+$/u;

function isMathToken(token: string): boolean {
    if (MATH_MARKER.test(token)) return true;
    if (SINGLE_LETTER.test(token)) return true;
    if (/\d/.test(token)) return true;
    return OPERATOR_RUN.test(token);
}

/**
 * Splits a condition into prose and math runs. A token containing LaTeX
 * (`\`), a superscript (`^`) or a subscript (`_`) starts a math run, which
 * grows over adjacent symbol-like tokens. Hyphenated prose such as
 * "Non-relativistic" never counts as math.
 */
export function splitCondition(condition: string): ConditionSegment[] {
    return cachedSplitCondition(condition);
}

const SPLIT_CONDITION_CACHE_LIMIT = 512;
const cachedSplitCondition = memoize(splitConditionUncached, SPLIT_CONDITION_CACHE_LIMIT);

function splitConditionUncached(condition: string): ConditionSegment[] {
    const tokens = condition.match(/\s+|\S+/g) ?? [];
    const math = tokens.map((token) => !WHITESPACE.test(token) && MATH_MARKER.test(token));

    const absorb = (from: number, step: 1 | -1): void => {
        let index = from;
        for (;;) {
            let next = index + step;
            while (next >= 0 && next < tokens.length && WHITESPACE.test(tokens[next]!))
                next += step;
            if (next < 0 || next >= tokens.length || math[next] || !isMathToken(tokens[next]!)) {
                return;
            }
            for (let i = Math.min(index, next); i <= Math.max(index, next); i++) math[i] = true;
            index = next;
        }
    };

    for (let i = 0; i < tokens.length; i++) {
        if (!math[i]) continue;
        absorb(i, -1);
        absorb(i, 1);
    }

    const segments: ConditionSegment[] = [];
    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i]!;
        const isMath = math[i] === true;
        const last = segments[segments.length - 1];
        if (last && last.math === isMath) last.text += token;
        else segments.push({ text: token, math: isMath });
    }
    return segments;
}

const LATEX_SYMBOLS: Record<string, string> = {
    alpha: "α",
    beta: "β",
    gamma: "γ",
    delta: "δ",
    epsilon: "ε",
    varepsilon: "ε",
    zeta: "ζ",
    eta: "η",
    theta: "θ",
    iota: "ι",
    kappa: "κ",
    lambda: "λ",
    mu: "μ",
    nu: "ν",
    xi: "ξ",
    pi: "π",
    rho: "ρ",
    sigma: "σ",
    tau: "τ",
    upsilon: "υ",
    phi: "φ",
    varphi: "φ",
    chi: "χ",
    psi: "ψ",
    omega: "ω",
    Gamma: "Γ",
    Delta: "Δ",
    Theta: "Θ",
    Lambda: "Λ",
    Xi: "Ξ",
    Pi: "Π",
    Sigma: "Σ",
    Upsilon: "Υ",
    Phi: "Φ",
    Psi: "Ψ",
    Omega: "Ω",
    pm: "±",
    mp: "∓",
    times: "×",
    div: "÷",
    cdot: "·",
    cdots: "⋯",
    ldots: "…",
    dots: "…",
    le: "≤",
    leq: "≤",
    ge: "≥",
    geq: "≥",
    ne: "≠",
    neq: "≠",
    approx: "≈",
    equiv: "≡",
    sim: "∼",
    simeq: "≃",
    propto: "∝",
    ll: "≪",
    gg: "≫",
    infty: "∞",
    partial: "∂",
    nabla: "∇",
    sum: "Σ",
    prod: "∏",
    int: "∫",
    oint: "∮",
    rightarrow: "→",
    to: "→",
    leftarrow: "←",
    Rightarrow: "⇒",
    Leftarrow: "⇐",
    leftrightarrow: "↔",
    Leftrightarrow: "⇔",
    mapsto: "↦",
    in: "∈",
    notin: "∉",
    subset: "⊂",
    subseteq: "⊆",
    supset: "⊃",
    supseteq: "⊇",
    cup: "∪",
    cap: "∩",
    emptyset: "∅",
    forall: "∀",
    exists: "∃",
    neg: "¬",
    angle: "∠",
    perp: "⊥",
    parallel: "∥",
    circ: "∘",
    degree: "°",
    prime: "′",
    therefore: "∴",
    because: "∵",
    langle: "⟨",
    rangle: "⟩",
    lfloor: "⌊",
    rfloor: "⌋",
    lceil: "⌈",
    rceil: "⌉",
    hbar: "ℏ",
    ell: "ℓ",
    mid: "|",
    vert: "|",
    lvert: "|",
    rvert: "|",
    lVert: "‖",
    rVert: "‖",
    top: "⊤",
    bot: "⊥",
    dagger: "†",
    ddagger: "‡",
    lor: "∨",
    land: "∧",
    setminus: "∖",
    odot: "⊙",
    oplus: "⊕",
    otimes: "⊗",
    rightleftharpoons: "⇌",
    iff: "⇔",
    implies: "⇒",
    gets: "←",
    ast: "∗",
    star: "⋆",
    bullet: "•",
};

const WRAPPER_COMMANDS = new Set([
    "text",
    "textrm",
    "mathrm",
    "operatorname",
    "mathit",
    "mathbf",
    "mathsf",
    "mathcal",
    "mathbb",
    "hat",
    "bar",
    "vec",
    "dot",
    "ddot",
    "tilde",
    "overline",
    "underline",
    "widehat",
    "widetilde",
]);

const SKIP_COMMANDS = new Set([
    "displaystyle",
    "textstyle",
    "limits",
    "nolimits",
    "big",
    "Big",
    "bigg",
    "Bigg",
    "bigl",
    "bigr",
    "Bigl",
    "Bigr",
    "left",
    "right",
    "middle",
    "not",
]);

const SUPERSCRIPTS: Record<string, string> = {
    "0": "⁰",
    "1": "¹",
    "2": "²",
    "3": "³",
    "4": "⁴",
    "5": "⁵",
    "6": "⁶",
    "7": "⁷",
    "8": "⁸",
    "9": "⁹",
    "+": "⁺",
    "-": "⁻",
    "=": "⁼",
    "(": "⁽",
    ")": "⁾",
    a: "ᵃ",
    b: "ᵇ",
    c: "ᶜ",
    d: "ᵈ",
    e: "ᵉ",
    i: "ⁱ",
    j: "ʲ",
    k: "ᵏ",
    l: "ˡ",
    m: "ᵐ",
    n: "ⁿ",
    o: "ᵒ",
    p: "ᵖ",
    r: "ʳ",
    s: "ˢ",
    t: "ᵗ",
    u: "ᵘ",
    v: "ᵛ",
    w: "ʷ",
    x: "ˣ",
    y: "ʸ",
    "∞": "∞",
    "′": "′",
    "∘": "°",
};

const SUBSCRIPTS: Record<string, string> = {
    "0": "₀",
    "1": "₁",
    "2": "₂",
    "3": "₃",
    "4": "₄",
    "5": "₅",
    "6": "₆",
    "7": "₇",
    "8": "₈",
    "9": "₉",
    "+": "₊",
    "-": "₋",
    "=": "₌",
    "(": "₍",
    ")": "₎",
    a: "ₐ",
    e: "ₑ",
    h: "ₕ",
    i: "ᵢ",
    j: "ⱼ",
    k: "ₖ",
    l: "ₗ",
    m: "ₘ",
    n: "ₙ",
    o: "ₒ",
    p: "ₚ",
    r: "ᵣ",
    s: "ₛ",
    t: "ₜ",
    u: "ᵤ",
    v: "ᵥ",
    x: "ₓ",
    "∞": "∞",
};

function readGroup(src: string, start: number): { text: string; next: number } {
    let i = start;
    while (src[i] === " ") i++;
    if (src[i] !== "{") return { text: src[i] ?? "", next: i + 1 };
    let depth = 1;
    let end = i + 1;
    while (end < src.length && depth > 0) {
        if (src[end] === "{") depth++;
        else if (src[end] === "}") depth--;
        if (depth > 0) end++;
    }
    return { text: src.slice(i + 1, end), next: end + 1 };
}

/** One argument: a braced group, a whole command such as `\pi`, or a single character. */
function readToken(src: string, start: number): { text: string; next: number } {
    let i = start;
    while (src[i] === " ") i++;
    if (src[i] === "{") return readGroup(src, i);
    if (src[i] === "\\") {
        const command = /^\\([a-zA-Z]+)/.exec(src.slice(i));
        if (command) {
            const name = command[1]!;
            let end = i + name.length + 1;
            // Wrapper commands such as \mathrm{max} are one token with their group.
            if (WRAPPER_COMMANDS.has(name)) {
                let after = end;
                while (src[after] === " ") after++;
                if (src[after] === "{") end = readGroup(src, after).next;
            }
            return { text: src.slice(i, end), next: end };
        }
        return { text: src.slice(i, i + 2), next: i + 2 };
    }
    return { text: src[i] ?? "", next: i + 1 };
}

function toScript(text: string, map: Record<string, string>, marker: string): string {
    const trimmed = text.trim();
    if (!trimmed) return "";
    const mapped = [...trimmed].map((ch) => map[ch]);
    if (mapped.every((ch) => ch !== undefined)) return mapped.join("");
    return `${marker}(${trimmed})`;
}

function wrapFraction(text: string): string {
    if (text.length <= 1) return text;
    return /^[\w.²³⁴ⁿ√]+$/u.test(text) && !text.includes(" ") ? text : `(${text})`;
}

function convertLatex(src: string): string {
    let out = "";
    let i = 0;
    while (i < src.length) {
        const ch = src[i] ?? "";
        if (ch === "\\") {
            const command = /^\\([a-zA-Z]+)/.exec(src.slice(i));
            if (!command) {
                const next = src[i + 1] ?? "";
                if (next === "\\" || ",;:".includes(next)) out += " ";
                else if (next !== "!") out += next;
                i += 2;
                continue;
            }
            const name = command[1]!;
            i += name.length + 1;
            if (name === "frac" || name === "dfrac" || name === "tfrac") {
                const numerator = readToken(src, i);
                i = numerator.next;
                const denominator = readToken(src, i);
                i = denominator.next;
                out += `${wrapFraction(convertLatex(numerator.text))}/${wrapFraction(
                    convertLatex(denominator.text),
                )}`;
            } else if (name === "binom") {
                const count = readToken(src, i);
                i = count.next;
                const chosen = readToken(src, i);
                i = chosen.next;
                out += `C(${convertLatex(count.text)}, ${convertLatex(chosen.text)})`;
            } else if (name === "pmod" || name === "bmod") {
                const modulus = readToken(src, i);
                i = modulus.next;
                const text = convertLatex(modulus.text);
                out += name === "pmod" ? ` (mod ${text})` : ` mod ${text}`;
            } else if (name === "xrightarrow") {
                const label = readGroup(src, i);
                i = label.next;
                const text = convertLatex(label.text);
                out += text ? `→[${text}]` : "→";
            } else if (name === "sqrt") {
                let index = "";
                if (src[i] === "[") {
                    const end = src.indexOf("]", i);
                    index = src.slice(i + 1, end);
                    i = end + 1;
                }
                const group = readToken(src, i);
                i = group.next;
                const root = index ? toScript(convertLatex(index), SUPERSCRIPTS, "^") : "";
                out += `${root}√(${convertLatex(group.text)})`;
            } else if (WRAPPER_COMMANDS.has(name)) {
                const group = readGroup(src, i);
                i = group.next;
                out += convertLatex(group.text);
            } else if (name === "begin" || name === "end") {
                const group = readGroup(src, i);
                i = group.next;
            } else if (SKIP_COMMANDS.has(name)) {
                // Structural commands carry no visible text; \left. and \right. hide their dot.
                if (src[i] === "." && (name === "left" || name === "right")) i++;
            } else if (name === "quad" || name === "qquad") {
                out += " ";
            } else {
                out += LATEX_SYMBOLS[name] ?? name;
            }
        } else if (ch === "^" || ch === "_") {
            const group = readToken(src, i + 1);
            i = group.next;
            const text = convertLatex(group.text);
            out += ch === "^" ? toScript(text, SUPERSCRIPTS, "^") : toScript(text, SUBSCRIPTS, "_");
        } else if (ch === "{") {
            const group = readGroup(src, i);
            i = group.next;
            out += convertLatex(group.text);
        } else if (ch === "}") {
            i++;
        } else if (ch === "&") {
            out += "  ";
            i++;
        } else if (ch === "~") {
            out += " ";
            i++;
        } else {
            out += ch;
            i++;
        }
    }
    return out;
}

/** Plain-text standard notation for a LaTeX formula, e.g. "Δ = b² − 4ac". */
export function latexToPlainText(latex: string): string {
    return cachedLatexToPlainText(latex);
}

const LATEX_TEXT_CACHE_LIMIT = 512;
const cachedLatexToPlainText = memoize(latexToPlainTextUncached, LATEX_TEXT_CACHE_LIMIT);

function latexToPlainTextUncached(latex: string): string {
    return convertLatex(latex).replace(/\s+/g, " ").replace(/-/g, "−").trim();
}
