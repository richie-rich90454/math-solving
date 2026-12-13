import { describe, it, expect, beforeEach } from "vitest";
import { PracticeSessionManager } from "../src/practice/PracticeSession.js";
import {
    dueCount,
    dueProblems,
    deleteSet,
    loadSets,
    loadStreak,
    recordAnswer,
    recordSessionDay,
    saveSet,
    suggestedDifficulty,
} from "../src/practice/PracticeSrs.js";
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
    it("accepts reordered answer sets", () => expect(check("x = 2 or x = 3", "3, 2")).toBe(true));
    it("rejects sets of different size", () => expect(check("x = 2 or x = 3", "2")).toBe(false));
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
        expect(mistakes[0]!.answer).toBe("9");
        expect(m.getResults()).toHaveLength(2);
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

describe("PracticeSrs", () => {
    beforeEach(() => localStorage.clear());

    it("queues a mistaken problem for review", () => {
        recordAnswer(problem("3"), false, 1000);
        expect(dueCount(2000)).toBe(1);
        expect(dueProblems(2000)[0]?.id).toBe("p1");
    });

    it("schedules a correct review into the future", () => {
        const p = problem("3");
        recordAnswer(p, false, 1000);
        recordAnswer(p, true, 2000);
        expect(dueCount(2000)).toBe(0);
        expect(dueCount(2000 + 86_400_000 * 2)).toBe(1);
    });

    it("raises difficulty after a strong run", () => {
        for (let i = 0; i < 5; i++) recordAnswer(problem("3"), true);
        expect(suggestedDifficulty(["algebra"], 1)).toBe(2);
    });

    it("lowers difficulty after a rough run", () => {
        for (let i = 0; i < 5; i++) recordAnswer(problem("3"), false);
        expect(suggestedDifficulty(["algebra"], 2)).toBe(1);
    });

    it("extends the streak on consecutive days and resets after a gap", () => {
        const day = 86_400_000;
        const base = new Date(2026, 0, 10, 12).getTime();
        expect(recordSessionDay(base).current).toBe(1);
        expect(recordSessionDay(base + day).current).toBe(2);
        expect(recordSessionDay(base + day * 2).current).toBe(3);
        expect(recordSessionDay(base + day * 2).current).toBe(3);
        expect(recordSessionDay(base + day * 5).current).toBe(1);
        expect(loadStreak().best).toBe(3);
    });

    it("persists and deletes custom sets", () => {
        saveSet({ name: "Warm up", categories: ["algebra"], difficulty: 2, count: 5 });
        const sets = loadSets();
        expect(sets).toHaveLength(1);
        expect(sets[0]!.name).toBe("Warm up");
        deleteSet(sets[0]!.id);
        expect(loadSets()).toHaveLength(0);
    });
});
