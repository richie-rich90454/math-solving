import type { PracticeProblem, PracticeSession } from "../types/index.js";
import { PracticeStore } from "../storage/PracticeStore.js";

export class PracticeSessionManager {
    #problems: PracticeProblem[] = [];
    #answers: { problemId: string; correct: boolean; timeMs: number }[] = [];
    #startTime = 0;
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
    }

    get currentProblem(): PracticeProblem | null {
        return this.#problems[this.#currentIndex] ?? null;
    }

    get progress(): { current: number; total: number } {
        return { current: this.#currentIndex + 1, total: this.#problems.length };
    }

    get isComplete(): boolean {
        return this.#currentIndex >= this.#problems.length;
    }

    submitAnswer(answer: string): boolean {
        const problem = this.#problems[this.#currentIndex];
        if (!problem) return false;
        const correct = this.#normalize(answer) === this.#normalize(problem.answer);
        this.#answers.push({
            problemId: problem.id,
            correct,
            timeMs: Date.now() - this.#startTime,
        });
        this.#currentIndex++;
        return correct;
    }

    getScore(): number {
        if (this.#answers.length === 0) return 0;
        return (this.#answers.filter((a) => a.correct).length / this.#answers.length) * 100;
    }

    async finish(): Promise<PracticeSession> {
        const session: PracticeSession = {
            id: `session-${Date.now()}`,
            date: Date.now(),
            problems: this.#answers,
            score: this.getScore(),
        };
        await this.#store.save(session);
        return session;
    }

    #normalize(s: string): string {
        return s
            .replace(/\s+/g, "")
            .toLowerCase()
            .replace(/×/g, "*")
            .replace(/÷/g, "/")
            .replace(/x/g, "x");
    }
}
