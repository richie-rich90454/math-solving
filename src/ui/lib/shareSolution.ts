import { SolverEngine } from "../../engine/SolverEngine.js";
import type { SolverCategory } from "../../types/index.js";

export type ShareCategory = "auto" | SolverCategory;

export interface SharedQuery {
    q: string;
    category: ShareCategory;
}

const CATEGORIES: ShareCategory[] = [
    "auto",
    "algebra",
    "arithmetic",
    "calculus",
    "trigonometry",
    "statistics",
];

function isCategory(value: string | null): value is ShareCategory {
    return value !== null && (CATEGORIES as string[]).includes(value);
}

export function encodeShare(expression: string, category: ShareCategory = "auto"): string {
    const params = new URLSearchParams();
    params.set("q", expression);
    if (category !== "auto") params.set("category", category);
    return params.toString();
}

export function decodeShare(search: string): SharedQuery | null {
    const params = new URLSearchParams(search);
    const q = params.get("q");
    if (!q || !q.trim()) return null;
    const raw = params.get("category");
    return { q, category: isCategory(raw) ? raw : "auto" };
}

export function shareUrl(
    expression: string,
    category: ShareCategory = "auto",
    base?: string,
): string {
    const root = base ?? `${window.location.origin}${import.meta.env.BASE_URL}`;
    const url = new URL("solve", root.endsWith("/") ? root : `${root}/`);
    url.search = encodeShare(expression, category);
    return url.toString();
}

export interface LineCheck {
    line: string;
    ok: boolean;
    reason: string;
}

export interface CheckResult {
    checks: LineCheck[];
    firstWrong: number;
    valid: boolean;
}

const EPS = 1e-6;
const ASSIGNMENT = /^\s*[a-zA-Z]\s*=\s*[-+]?\d*\.?\d+\s*$/;

function normalize(raw: string): string {
    return raw.replace(/\s+/g, "").toLowerCase();
}

function numbersIn(raw: string): number[] {
    const found = raw.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi) ?? [];
    const values = found.map(Number).filter((value) => Number.isFinite(value));
    return [...new Set(values)].sort((a, b) => a - b);
}

function sameNumbers(a: number[], b: number[]): boolean {
    if (a.length === 0 || a.length !== b.length) return false;
    return a.every((value, i) => Math.abs(value - b[i]!) < EPS);
}

function residual(equation: string): string {
    const [left, right] = equation.split("=");
    return `(${left ?? "0"}) - (${right ?? "0"})`;
}

function isZero(raw: string): boolean {
    const text = normalize(raw);
    if (text === "0") return true;
    const value = Number(text);
    return Number.isFinite(value) && Math.abs(value) < EPS;
}

function equivalent(left: string, right: string, engine: SolverEngine): boolean {
    const diff = engine.solve(`(${left}) - (${right})`);
    if (!diff.error && isZero(diff.raw)) return true;
    const a = engine.solve(left);
    const b = engine.solve(right);
    if (a.error || b.error) return false;
    return normalize(a.raw) === normalize(b.raw) || sameNumbers(numbersIn(a.raw), numbersIn(b.raw));
}

function balanced(text: string): boolean {
    let depth = 0;
    for (const ch of text) {
        if (ch === "(") depth++;
        if (ch === ")") {
            depth--;
            if (depth < 0) return false;
        }
    }
    return depth === 0;
}

function validateLine(
    line: string,
    reference: string,
    engine: SolverEngine,
): { ok: boolean; reason: string } {
    if (!balanced(line)) return { ok: false, reason: "Unbalanced parentheses." };
    if (!line.includes("=")) {
        const check = engine.solve(line);
        if (check.error) return { ok: false, reason: check.error };
        return equivalent(line, reference, engine)
            ? { ok: true, reason: "" }
            : { ok: false, reason: "This does not match the simplified form of the problem." };
    }

    const [lhs, rhs] = line.split("=");
    if (!lhs?.trim() || !rhs?.trim()) {
        return { ok: false, reason: "Both sides of the equation need a value." };
    }
    const solved = engine.solve(line);
    if (solved.error) return { ok: false, reason: solved.error };

    if (ASSIGNMENT.test(line)) {
        const value = Number(line.split("=")[1]);
        const roots = numbersIn(engine.solve(reference).raw);
        if (roots.length === 0 || roots.some((root) => Math.abs(root - value) < EPS)) {
            return { ok: true, reason: "" };
        }
        return { ok: false, reason: `${line.trim()} is not a solution of the original problem.` };
    }

    return equivalent(residual(line), residual(reference), engine)
        ? { ok: true, reason: "" }
        : { ok: false, reason: "This line is not equivalent to the problem." };
}

export function checkWork(
    expression: string,
    lines: string[],
    engine: SolverEngine = new SolverEngine(),
): CheckResult {
    const reference = expression.trim();
    const checks: LineCheck[] = [];
    for (const line of lines) {
        if (!line.trim()) continue;
        const verdict = validateLine(line, reference, engine);
        checks.push({ line: line.trim(), ...verdict });
    }
    const firstWrong = checks.findIndex((check) => !check.ok);
    return { checks, firstWrong, valid: checks.length > 0 && firstWrong === -1 };
}
