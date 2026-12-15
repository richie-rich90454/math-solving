import type { PracticeProblem, PracticeSession } from "../types/index.js";
import { PracticeStore } from "../storage/PracticeStore.js";
import { ArithmeticSolver } from "../engine/solvers/ArithmeticSolver.js";

const arithmetic = new ArithmeticSolver();

type Algebrite = typeof import("algebrite").default;

let algebritePromise: Promise<Algebrite> | null = null;

/** The CAS is heavy, so it loads only when a symbolic comparison actually needs it. */
function loadAlgebrite(): Promise<Algebrite> {
    return (algebritePromise ??= import("algebrite").then((module) => module.default));
}

const NO_SOLUTION = /no (real )?solutions?|does not exist|undefined|impossible/;

function clean(s: string): string {
    return s
        .replace(/\s+/g, "")
        .toLowerCase()
        .replace(/[−–]/g, "-")
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/\+c$/, "");
}

function evaluate(expr: string): number | null {
    let e = clean(expr);
    if (!e) return null;
    e = e.replace(/√\s*(\d+(?:\.\d+)?)/g, "sqrt($1)");
    for (let i = 0; i < 8 && /sqrt\(/i.test(e); i++) {
        const next = e.replace(/sqrt\(([^()]*)\)/gi, (_, inner: string) => {
            const v = evaluate(inner);
            return v === null ? "NaN" : String(Math.sqrt(v));
        });
        if (next === e) break;
        e = next;
    }
    const r = arithmetic.solve(e);
    if (r.error) return null;
    const n = parseFloat(r.raw);
    return Number.isFinite(n) ? n : null;
}

function splitAnswers(s: string): string[] {
    return s
        .replace(/\band\b/gi, " or ")
        .split(/\s+or\s+|;|,/)
        .map((p) => p.replace(/^[a-z]\s*=\s*/i, "").trim())
        .filter(Boolean);
}

function sameNumber(a: number, b: number): boolean {
    const diff = Math.abs(a - b);
    // Absolute tolerance for hand-rounded input (1.414 for sqrt 2), plus a tiny
    // relative window for float noise on huge values. Scaling the whole tolerance
    // by magnitude would accept 1001 for 1000.
    return diff <= 1e-3 || diff <= 1e-9 * Math.max(Math.abs(a), Math.abs(b));
}

// The CAS can blow up on inputs like 9^(9^9), so it only sees small expressions.
const CAS_MAX_LENGTH = 60;
const CAS_MAX_NESTING = 4;
const CAS_MAX_LITERAL = 10_000;
const CAS_MAX_EXPONENT = 12;

/** Text of the exponent operand starting at `from`, up to the next low-precedence operator. */
function exponentTerm(expr: string, from: number): string {
    let depth = 0;
    let end = from;
    for (; end < expr.length; end++) {
        const ch = expr[end]!;
        if (ch === "(") {
            depth++;
        } else if (ch === ")") {
            if (depth === 0) break;
            depth--;
        } else if (depth === 0 && "+-*/,=".includes(ch)) {
            break;
        }
    }
    return expr.slice(from, end);
}

function isSafeForCas(expr: string): boolean {
    if (expr.length > CAS_MAX_LENGTH) return false;
    let depth = 0;
    for (const ch of expr) {
        if (ch === "(" && ++depth > CAS_MAX_NESTING) return false;
        if (ch === ")" && --depth < 0) return false;
    }
    for (const match of expr.matchAll(/\d+(?:\.\d+)?/g)) {
        if (Number(match[0]) > CAS_MAX_LITERAL) return false;
    }
    for (let i = 0; i < expr.length; i++) {
        if (expr[i] !== "^") continue;
        const term = exponentTerm(expr, i + 1).trim();
        const value = term ? evaluate(term) : null;
        if (value === null) {
            // An exponent we cannot measure (e.g. another tower) is treated as unsafe.
            if (term.includes("^")) return false;
        } else if (Math.abs(value) > CAS_MAX_EXPONENT) {
            return false;
        }
    }
    return true;
}

export class PracticeSessionManager {
    #problems: PracticeProblem[] = [];
    #answers: {
        problemId: string;
        correct: boolean;
        timeMs: number;
        index: number;
        answer: string;
    }[] = [];
    #startTime = 0;
    #problemStart = 0;
    #currentIndex = 0;
    #store: PracticeStore;

    constructor(store: PracticeStore) {
        this.#store = store;
    }

    start(problems: PracticeProblem[]): void {
        this.#problems = problems;
        this.#answers = [];
        this.#currentIndex = 0;
        this.#startTime = Date.now();
        this.#problemStart = this.#startTime;
    }

    get currentProblem(): PracticeProblem | null {
        return this.#problems[this.#currentIndex] ?? null;
    }

    get progress(): { current: number; total: number } {
        return { current: this.#currentIndex + 1, total: this.#problems.length };
    }

    get elapsedMs(): number {
        return Date.now() - this.#startTime;
    }

    /** Marks when the current problem became visible, so feedback time is not counted. */
    beginProblem(): void {
        this.#problemStart = Date.now();
    }

    get isComplete(): boolean {
        return this.#currentIndex >= this.#problems.length;
    }

    async submitAnswer(answer: string): Promise<boolean> {
        const problem = this.#problems[this.#currentIndex];
        if (!problem) return false;
        const correct = await this.#equivalent(answer, problem.answer);
        this.#answers.push({
            problemId: problem.id,
            correct,
            timeMs: Date.now() - this.#problemStart,
            index: this.#currentIndex,
            answer,
        });
        this.#problemStart = Date.now();
        this.#currentIndex++;
        return correct;
    }

    getScore(): number {
        if (this.#answers.length === 0) return 0;
        return (this.#answers.filter((a) => a.correct).length / this.#answers.length) * 100;
    }

    getMistakes(): { problem: PracticeProblem; index: number; answer: string }[] {
        return this.#answers.flatMap((answer) => {
            if (answer.correct) return [];
            const problem = this.#problems[answer.index];
            return problem ? [{ problem, index: answer.index + 1, answer: answer.answer }] : [];
        });
    }

    getResults(): { problem: PracticeProblem; correct: boolean; answer: string }[] {
        return this.#answers.flatMap((entry) => {
            const problem = this.#problems[entry.index];
            return problem ? [{ problem, correct: entry.correct, answer: entry.answer }] : [];
        });
    }

    async finish(): Promise<PracticeSession> {
        const session: PracticeSession = {
            id: `session-${Date.now()}`,
            date: Date.now(),
            problems: this.#answers.map(({ problemId, correct, timeMs }) => ({
                problemId,
                correct,
                timeMs,
            })),
            score: this.getScore(),
        };
        await this.#store.save(session);
        return session;
    }

    async #equivalent(user: string, answer: string): Promise<boolean> {
        if (!user.trim()) return false;
        if (NO_SOLUTION.test(user.toLowerCase()) && NO_SOLUTION.test(answer.toLowerCase())) {
            return true;
        }

        const uParts = splitAnswers(user);
        const aParts = splitAnswers(answer);
        if (uParts.length !== aParts.length) return false;

        const used = new Set<number>();
        for (const up of uParts) {
            let matched = false;
            for (let i = 0; i < aParts.length; i++) {
                if (used.has(i)) continue;
                if (await this.#partMatches(up, aParts[i]!)) {
                    used.add(i);
                    matched = true;
                    break;
                }
            }
            if (!matched) return false;
        }
        return true;
    }

    async #partMatches(user: string, answer: string): Promise<boolean> {
        // Fast paths first: exact text and plain numbers never touch the CAS.
        if (clean(user) === clean(answer)) return true;
        const un = evaluate(user);
        const an = evaluate(answer);
        if (un !== null && an !== null) return sameNumber(un, an);
        // Pathological input can hang the CAS; the string/number comparison above is the fallback.
        if (!isSafeForCas(user) || !isSafeForCas(answer)) return false;
        return this.#symbolicEqual(user, answer);
    }

    async #symbolicEqual(user: string, answer: string): Promise<boolean> {
        if (!user || !answer) return false;
        try {
            const Algebrite = await loadAlgebrite();
            const diff = String(Algebrite.run(`simplify((${user}) - (${answer}))`));
            return diff === "0";
        } catch {
            return false;
        }
    }
}
