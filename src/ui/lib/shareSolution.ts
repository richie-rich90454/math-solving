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

/* ------------------------------------------------------------------ */
/* Stateless solution exchange                                         */
/* ------------------------------------------------------------------ */

export interface SharedStep {
    /** Description. */
    d: string;
    /** Expression. */
    e: string;
    /** LaTeX. */
    l: string;
}

export interface SharedSolution {
    /** The problem. */
    q: string;
    c: ShareCategory;
    /** Result LaTeX. */
    r: string;
    /** Result plain text. */
    raw: string;
    /** Steps. */
    s: SharedStep[];
}

const SOLUTION_PARAM = "s";
const COMPRESSED_PREFIX = "c";
const JSON_PREFIX = "j";

function bytesToBase64(bytes: Uint8Array): string {
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64ToBytes(text: string): Uint8Array {
    const padded = text.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
}

async function deflateRaw(text: string): Promise<Uint8Array | null> {
    if (typeof CompressionStream !== "function") return null;
    try {
        const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("deflate-raw"));
        return new Uint8Array(await new Response(stream).arrayBuffer());
    } catch {
        return null;
    }
}

async function inflateRaw(bytes: Uint8Array): Promise<string | null> {
    if (typeof DecompressionStream !== "function") return null;
    try {
        const stream = new Blob([bytes as BlobPart])
            .stream()
            .pipeThrough(new DecompressionStream("deflate-raw"));
        return await new Response(stream).text();
    } catch {
        return null;
    }
}

/** Encodes a solution into a short URL-safe token, compressed when the browser allows it. */
export async function encodeSolutionToken(solution: SharedSolution): Promise<string> {
    const json = JSON.stringify(solution);
    const compressed = await deflateRaw(json);
    if (compressed) return COMPRESSED_PREFIX + bytesToBase64(compressed);
    return JSON_PREFIX + bytesToBase64(new TextEncoder().encode(json));
}

function isSharedStep(value: unknown): value is SharedStep {
    if (!value || typeof value !== "object") return false;
    const step = value as Partial<SharedStep>;
    return typeof step.d === "string" && typeof step.e === "string" && typeof step.l === "string";
}

function isSharedSolution(value: unknown): value is SharedSolution {
    if (!value || typeof value !== "object") return false;
    const candidate = value as Partial<SharedSolution>;
    return (
        typeof candidate.q === "string" &&
        typeof candidate.c === "string" &&
        isCategory(candidate.c) &&
        typeof candidate.r === "string" &&
        typeof candidate.raw === "string" &&
        Array.isArray(candidate.s) &&
        candidate.s.every(isSharedStep)
    );
}

/** Decodes a solution token produced by `encodeSolutionToken`. */
export async function decodeSolutionToken(token: string): Promise<SharedSolution | null> {
    try {
        if (token.startsWith(COMPRESSED_PREFIX)) {
            const bytes = base64ToBytes(token.slice(1));
            const json = await inflateRaw(bytes);
            if (!json) return null;
            const parsed: unknown = JSON.parse(json);
            return isSharedSolution(parsed) ? parsed : null;
        }
        if (token.startsWith(JSON_PREFIX)) {
            const json = new TextDecoder().decode(base64ToBytes(token.slice(1)));
            const parsed: unknown = JSON.parse(json);
            return isSharedSolution(parsed) ? parsed : null;
        }
        return null;
    } catch {
        return null;
    }
}

/** Reads a shared solution from a location search string. */
export async function decodeSolution(search: string): Promise<SharedSolution | null> {
    const token = new URLSearchParams(search).get(SOLUTION_PARAM);
    return token ? decodeSolutionToken(token) : null;
}

/** Builds a stateless share URL carrying the problem and the solution. */
export async function solutionShareUrl(solution: SharedSolution, base?: string): Promise<string> {
    const root = base ?? `${window.location.origin}${import.meta.env.BASE_URL}`;
    const url = new URL("solve", root.endsWith("/") ? root : `${root}/`);
    url.searchParams.set(SOLUTION_PARAM, await encodeSolutionToken(solution));
    return url.toString();
}

export interface LineCheck {
    line: string;
    ok: boolean;
    /** Human-readable reason, translated when checkWork receives a translator. */
    reason: string;
    /** Message key for a static reason, so callers can localize it themselves. */
    reasonKey?: string | undefined;
    reasonParams?: Record<string, string> | undefined;
}

/** Maps a shell message key (and placeholders) to the active locale. */
export type CheckTranslator = (key: string, params?: Record<string, string>) => string;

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

function residual(equation: string): string {
    const parts = equation.split("=");
    return `(${parts[0]!}) - (${parts[1] ?? "0"})`;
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
    if (normalize(a.raw) === normalize(b.raw)) return true;
    // Only equal single finite numbers are interchangeable. Comparing the
    // digits alone accepted "x * 2" for "x + 2": both contain only a 2.
    const numberA = Number(normalize(a.raw));
    const numberB = Number(normalize(b.raw));
    return (
        Number.isFinite(numberA) && Number.isFinite(numberB) && Math.abs(numberA - numberB) < EPS
    );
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

/**
 * Checks an assignment such as `x = 2` by substituting it into the original
 * problem. Returns null when the line cannot be judged this way (no single
 * equation, or the variable does not appear), so the caller can fall back.
 */
function checkAssignment(line: string, reference: string, engine: SolverEngine): boolean | null {
    const match = line.match(/^\s*([a-zA-Z])\s*=\s*(.+?)\s*$/);
    const sides = reference.split("=");
    if (!match || sides.length !== 2) return null;
    const variable = match[1]!;
    const value = match[2]!;
    // Word boundaries miss implicit products like 2x, so match against letters only.
    const boundary = `(?<![a-zA-Z])${variable}(?![a-zA-Z])`;
    if (!new RegExp(boundary).test(reference)) return null;
    // Implicit multiplication like 2(2) is not always parsed: make it explicit.
    const substituted = residual(reference)
        .replace(new RegExp(boundary, "g"), `(${value})`)
        .replace(/(\d|\))\s*\(/g, "$1*(");
    const check = engine.solve(substituted);
    if (check.error) return null;
    return isZero(check.raw);
}

interface Verdict {
    ok: boolean;
    reason: string;
    reasonKey?: string;
    reasonParams?: Record<string, string>;
}

function validateLine(line: string, reference: string, engine: SolverEngine): Verdict {
    if (!balanced(line)) {
        return {
            ok: false,
            reason: "Unbalanced parentheses.",
            reasonKey: "shell.work.unbalanced",
        };
    }
    if (!line.includes("=")) {
        const check = engine.solve(line);
        if (check.error) return { ok: false, reason: check.error };
        return equivalent(line, reference, engine)
            ? { ok: true, reason: "" }
            : {
                  ok: false,
                  reason: "This does not match the simplified form of the problem.",
                  reasonKey: "shell.work.mismatch",
              };
    }

    const [lhs, rhs] = line.split("=");
    if (!lhs?.trim() || !rhs?.trim()) {
        return {
            ok: false,
            reason: "Both sides of the equation need a value.",
            reasonKey: "shell.work.needsValue",
        };
    }
    const solved = engine.solve(line);
    if (solved.error) return { ok: false, reason: solved.error };

    if (ASSIGNMENT.test(line)) {
        const verdict = checkAssignment(line, reference, engine);
        if (verdict !== null) {
            return verdict
                ? { ok: true, reason: "" }
                : {
                      ok: false,
                      reason: `${line.trim()} is not a solution of the original problem.`,
                      reasonKey: "shell.work.notSolution",
                      reasonParams: { line: line.trim() },
                  };
        }
    }

    return equivalent(residual(line), residual(reference), engine)
        ? { ok: true, reason: "" }
        : {
              ok: false,
              reason: "This line is not equivalent to the problem.",
              reasonKey: "shell.work.notEquivalent",
          };
}

export function checkWork(
    expression: string,
    lines: string[],
    engine: SolverEngine = new SolverEngine(),
    translate?: CheckTranslator,
): CheckResult {
    const reference = expression.trim();
    const checks: LineCheck[] = [];
    for (const line of lines) {
        if (!line.trim()) continue;
        const { ok, reason, reasonKey, reasonParams } = validateLine(line, reference, engine);
        checks.push({
            line: line.trim(),
            ok,
            reason: reasonKey && translate ? translate(reasonKey, reasonParams) : reason,
            reasonKey,
            reasonParams,
        });
    }
    const firstWrong = checks.findIndex((check) => !check.ok);
    return { checks, firstWrong, valid: checks.length > 0 && firstWrong === -1 };
}
