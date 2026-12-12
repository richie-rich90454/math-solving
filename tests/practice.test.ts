import { describe, it, expect } from "vitest";
import { PracticeSessionManager } from "../src/practice/PracticeSession.js";
import type { PracticeStore } from "../src/storage/PracticeStore.js";
import type { PracticeProblem } from "../src/types/index.js";

function store(): PracticeStore & { saved: number } {
    const s = {
        saved: 0,
        async save() {
            s.saved++;
        },
        async getAll() {
            return [];
        },
    };
    return s as unknown as PracticeStore & { saved: number };
}

function problem(answer: string, id = "p1"): PracticeProblem {
    return {
        id,
        question: "q",
        questionLatex: "q",
        answer,
        answerLatex: answer,
        category: "algebra",
        difficulty: 1,
        hints: [],
    };
}

function check(answer: string, submitted: string): boolean {
    const m = new PracticeSessionManager(store());
    m.start([problem(answer)]);
    return m.submitAnswer(submitted);
}

describe("PracticeSessionManager - answer equivalence", () => {
    it("accepts x = 3 for 3", () => expect(check("3", "x = 3")).toBe(true));
    it("accepts 1/2 for 0.5", () => expect(check("1/2", "0.5")).toBe(true));
    it("accepts sqrt(2) for 1.414", () => expect(check("sqrt(2)", "1.414")).toBe(true));
    it("accepts reordered answer sets", () =>
        expect(check("x = 2 or x = 3", "3, 2")).toBe(true));
    it("rejects sets of different size", () =>
        expect(check("x = 2 or x = 3", "2")).toBe(false));
    it("matches no-solution wording", () =>
        expect(check("No real solutions", "no solution")).toBe(true));
    it("matches equivalent symbolic expressions", () =>
        expect(check("(x+1)^2", "x^2+2x+1")).toBe(true));
    it("rejects a wrong answer", () => expect(check("3", "4")).toBe(false));
    it("rejects an empty answer", () => expect(check("3", "   ")).toBe(false));
});

describe("PracticeSessionManager - session flow", () => {
    it("tracks progress, score, and mistakes", () => {
        const m = new PracticeSessionManager(store());
        m.start([problem("2", "a"), problem("3", "b")]);
        expect(m.progress).toEqual({ current: 1, total: 2 });
        expect(m.submitAnswer("2")).toBe(true);
        expect(m.progress).toEqual({ current: 2, total: 2 });
        expect(m.submitAnswer("9")).toBe(false);
        expect(m.isComplete).toBe(true);
        expect(m.getScore()).toBe(50);
        const mistakes = m.getMistakes();
        expect(mistakes).toHaveLength(1);
        expect(mistakes[0]!.problem.id).toBe("b");
    });

    it("saves the finished session", async () => {
        const s = store();
        const m = new PracticeSessionManager(s);
        m.start([problem("1")]);
        m.submitAnswer("1");
        const session = await m.finish();
        expect(session.score).toBe(100);
        expect(s.saved).toBe(1);
    });
});
