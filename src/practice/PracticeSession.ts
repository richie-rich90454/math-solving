import Algebrite from "algebrite";
import type { PracticeProblem, PracticeSession } from "../types/index.js";
import { PracticeStore } from "../storage/PracticeStore.js";
import { ArithmeticSolver } from "../engine/solvers/ArithmeticSolver.js";

const arithmetic = new ArithmeticSolver();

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

    submitAnswer(answer: string): boolean {
        const problem = this.#problems[this.#currentIndex];
        if (!problem) return false;
        const correct = this.#equivalent(answer, problem.answer);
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

    #equivalent(user: string, answer: string): boolean {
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
                if (this.#partMatches(up, aParts[i]!)) {
                    used.add(i);
                    matched = true;
                    break;
                }
            }
            if (!matched) return false;
        }
        return true;
    }

    #partMatches(user: string, answer: string): boolean {
        if (clean(user) === clean(answer)) return true;
        const un = evaluate(user);
        const an = evaluate(answer);
        if (un !== null && an !== null) return sameNumber(un, an);
        return this.#symbolicEqual(user, answer);
    }

    #symbolicEqual(user: string, answer: string): boolean {
        if (!user || !answer) return false;
        try {
            const diff = String(Algebrite.run(`simplify((${user}) - (${answer}))`));
            return diff === "0";
        } catch {
            return false;
        }
    }
}
