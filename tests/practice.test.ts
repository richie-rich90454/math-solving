import { describe, it, expect, beforeEach, vi } from "vitest";
import { PracticeSessionManager } from "../src/practice/PracticeSession.js";
import {
    addToStudyCards,
    dueCount,
    dueCards,
    dueProblems,
    deleteSet,
    loadSets,
    loadSrs,
    loadStreak,
    recordAnswer,
    recordSessionDay,
    reviewQueue,
    saveSet,
    suggestedDifficulty,
    suggestedDifficultyFromStats,
} from "../src/practice/PracticeSrs.js";
import type { SrsCard, SrsState } from "../src/practice/PracticeSrs.js";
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

async function check(answer: string, submitted: string): Promise<boolean> {
    const m = new PracticeSessionManager(store());
    m.start([problem(answer)]);
    return m.submitAnswer(submitted);
}

describe("PracticeSessionManager - answer equivalence", () => {
    it("accepts x = 3 for 3", async () => expect(await check("3", "x = 3")).toBe(true));
    it("accepts 1/2 for 0.5", async () => expect(await check("1/2", "0.5")).toBe(true));
    it("accepts sqrt(2) for 1.414", async () => expect(await check("sqrt(2)", "1.414")).toBe(true));
    it("accepts reordered answer sets", async () =>
        expect(await check("x = 2 or x = 3", "3, 2")).toBe(true));
    it("rejects sets of different size", async () =>
        expect(await check("x = 2 or x = 3", "2")).toBe(false));
    it("matches no-solution wording", async () =>
        expect(await check("No real solutions", "no solution")).toBe(true));
    it("matches equivalent symbolic expressions", async () =>
        expect(await check("(x+1)^2", "x^2+2x+1")).toBe(true));
    it("rejects a wrong answer", async () => expect(await check("3", "4")).toBe(false));
    it("rejects an empty answer", async () => expect(await check("3", "   ")).toBe(false));
});

describe("PracticeSessionManager - CAS guard", () => {
    it("returns quickly on pathological input", async () => {
        const started = Date.now();
        expect(await check("x", "9^(9^9)")).toBe(false);
        expect(await check("x", "9^9^9")).toBe(false);
        expect(await check("x", "2^999999999")).toBe(false);
        expect(await check("x", "((((((((((x))))))))))")).toBe(false);
        expect(await check("x", "y".repeat(100))).toBe(false);
        expect(Date.now() - started).toBeLessThan(1000);
    });

    it("still matches equivalent expressions within the guard", async () =>
        expect(await check("(x+1)^2", "x^2+2x+1")).toBe(true));
});

describe("PracticeSessionManager - numeric tolerance", () => {
    it("rejects an off-by-one answer to a large number", async () =>
        expect(await check("1000", "1001")).toBe(false));
    it("rejects a slightly off answer to a three-digit number", async () =>
        expect(await check("100", "100.05")).toBe(false));
    it("still accepts a rounded irrational", async () =>
        expect(await check("sqrt(2)", "1.414")).toBe(true));
    it("accepts a rounded decimal for a fraction", async () =>
        expect(await check("1/3", "0.333")).toBe(true));
});

describe("PracticeSessionManager - session flow", () => {
    it("tracks progress, score, and mistakes", async () => {
        const m = new PracticeSessionManager(store());
        m.start([problem("2", "a"), problem("3", "b")]);
        expect(m.progress).toEqual({ current: 1, total: 2 });
        expect(await m.submitAnswer("2")).toBe(true);
        expect(m.progress).toEqual({ current: 2, total: 2 });
        expect(await m.submitAnswer("9")).toBe(false);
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
        await m.submitAnswer("1");
        const session = await m.finish();
        expect(session.score).toBe(100);
        expect(s.saved).toBe(1);
    });

    it("excludes feedback time from the next problem's time", async () => {
        vi.useFakeTimers();
        try {
            const m = new PracticeSessionManager(store());
            vi.setSystemTime(1000);
            m.start([problem("1", "a"), problem("2", "b")]);
            vi.setSystemTime(1500);
            await m.submitAnswer("1");
            vi.setSystemTime(3000);
            m.beginProblem();
            vi.setSystemTime(3400);
            await m.submitAnswer("2");
            const session = await m.finish();
            expect(session.problems.map((entry) => entry.timeMs)).toEqual([500, 400]);
        } finally {
            vi.useRealTimers();
        }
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

    it("survives a corrupt stats value in storage", () => {
        localStorage.setItem("kalveriel-srs", JSON.stringify({ stats: 5 }));
        expect(() => recordAnswer(problem("3"), true, 1000)).not.toThrow();
        expect(dueCount(1000)).toBe(0);
    });

    it("drops stored cards with missing numeric fields", () => {
        localStorage.setItem(
            "kalveriel-srs",
            JSON.stringify({
                cards: {
                    "algebra:q": {
                        id: "algebra:q",
                        problem: problem("3"),
                        intervalDays: 0,
                        dueAt: 0,
                        lapses: 1,
                        reviews: 0,
                    },
                },
            }),
        );
        expect(loadSrs().cards["algebra:q"]).toBeUndefined();
    });

    it("keeps the streak when the clock moves backwards", () => {
        const day = 86_400_000;
        const base = new Date(2026, 0, 10, 12).getTime();
        recordSessionDay(base);
        recordSessionDay(base + day);
        const backwards = recordSessionDay(base);
        expect(backwards.current).toBe(2);
        expect(backwards.lastDay).toBe("2026-1-11");
    });

    it("ignores stored sets with an invalid difficulty or count", () => {
        localStorage.setItem(
            "kalveriel-practice-sets",
            JSON.stringify([
                {
                    id: "s1",
                    name: "Bad difficulty",
                    categories: ["algebra"],
                    difficulty: 9,
                    count: 5,
                },
                { id: "s2", name: "Bad count", categories: ["algebra"], difficulty: 2, count: -5 },
                { id: "s3", name: "Good", categories: ["algebra"], difficulty: 2, count: 5 },
            ]),
        );
        expect(loadSets().map((set) => set.name)).toEqual(["Good"]);
    });

    it("adds a problem to study cards without counting an attempt", () => {
        const p = problem("3");
        const state = addToStudyCards(p, 1000);
        expect(Object.keys(state.cards)).toHaveLength(1);
        expect(state.stats.algebra).toBeUndefined();
        expect(dueCount(1000)).toBe(1);
        expect(reviewQueue(state)[0]?.problem.id).toBe("p1");
        expect(reviewQueue(state)[0]?.intervalDays).toBe(0);
    });

    it("refreshes an existing card instead of duplicating it", () => {
        const p = problem("3");
        recordAnswer(p, false, 1000);
        const state = addToStudyCards(p, 2000);
        expect(Object.keys(state.cards)).toHaveLength(1);
        expect(state.cards[Object.keys(state.cards)[0]!]!.dueAt).toBe(2000);
        expect(state.cards[Object.keys(state.cards)[0]!]!.lapses).toBe(2);
    });

    it("suggests difficulty from an already-loaded stats object", () => {
        const stats = { algebra: { attempts: 5, correct: 5 } };
        expect(suggestedDifficultyFromStats(stats, ["algebra"], 1)).toBe(2);
        expect(suggestedDifficultyFromStats(stats, ["calculus"], 1)).toBe(1);
    });

    it("keeps the current difficulty for a middling accuracy", () => {
        const stats = { algebra: { attempts: 5, correct: 3 } };
        expect(suggestedDifficultyFromStats(stats, ["algebra"], 2)).toBe(2);
    });

    it("graduates a card after enough correct reviews", () => {
        const p = problem("3");
        recordAnswer(p, false, 1000);
        for (let i = 1; i <= 5; i++) recordAnswer(p, true, 1000 * i);
        expect(reviewQueue(loadSrs())).toHaveLength(0);
    });

    it("orders due problems by due date", () => {
        recordAnswer({ ...problem("1", "late"), question: "late" }, false, 2000);
        recordAnswer({ ...problem("2", "early"), question: "early" }, false, 1000);
        expect(dueProblems(3000).map((item) => item.id)).toEqual(["early", "late"]);
    });

    it("orders due cards and the review queue by due date", () => {
        const card = (id: string, dueAt: number): SrsCard => ({
            id,
            problem: problem("1", id),
            ease: 2.5,
            intervalDays: 0,
            dueAt,
            lapses: 0,
            reviews: 0,
        });
        const state: SrsState = {
            cards: { b: card("b", 2000), a: card("a", 1000) },
            stats: {},
            updatedAt: 0,
        };
        expect(dueCards(state, 3000).map((item) => item.id)).toEqual(["a", "b"]);
        expect(dueCards(state, 500).map((item) => item.id)).toEqual([]);
        expect(reviewQueue(state).map((item) => item.id)).toEqual(["a", "b"]);
    });

    it("drops invalid stored cards and stats", () => {
        localStorage.setItem(
            "kalveriel-srs",
            JSON.stringify({
                cards: { a: null, b: 7, c: { id: "c", problem: {} } },
                stats: { algebra: { attempts: "many", correct: 1 }, calculus: null } as never,
            }),
        );
        const state = loadSrs();
        expect(state.cards).toEqual({});
        expect(state.stats.algebra).toBeUndefined();
    });

    it("falls back to defaults on malformed storage", () => {
        localStorage.setItem("kalveriel-srs", "{not json");
        expect(loadSrs().cards).toEqual({});
        localStorage.setItem("kalveriel-practice-sets", "{not json");
        expect(loadSets()).toEqual([]);
        localStorage.setItem("kalveriel-practice-streak", JSON.stringify({ current: "x" }));
        expect(loadStreak()).toEqual({ current: 0, best: 0, lastDay: "" });
    });

    it("ignores stored sets that are not objects", () => {
        localStorage.setItem(
            "kalveriel-practice-sets",
            JSON.stringify([
                null,
                5,
                "nope",
                { id: "s", name: "Ok", categories: [], difficulty: 1, count: 3 },
            ]),
        );
        expect(loadSets().map((set) => set.name)).toEqual(["Ok"]);
    });

    it("replaces a set with the same name and caps the list at twelve", () => {
        saveSet({ name: "Warm up", categories: ["algebra"], difficulty: 1, count: 5 });
        saveSet({ name: "Warm up", categories: ["calculus"], difficulty: 3, count: 10 });
        expect(loadSets()).toHaveLength(1);
        expect(loadSets()[0]!.count).toBe(10);
        for (let i = 0; i < 15; i++) {
            saveSet({ name: `Set ${i}`, categories: ["algebra"], difficulty: 2, count: 5 });
        }
        expect(loadSets()).toHaveLength(12);
    });

    it("works without local storage", () => {
        const descriptor = Object.getOwnPropertyDescriptor(window, "localStorage");
        Object.defineProperty(window, "localStorage", { configurable: true, value: undefined });
        try {
            expect(loadSrs().cards).toEqual({});
            expect(recordAnswer(problem("3"), true, 1000)).toBeNull();
            expect(saveSet({ name: "x", categories: [], difficulty: 1, count: 1 })).toHaveLength(1);
        } finally {
            if (descriptor) Object.defineProperty(window, "localStorage", descriptor);
            else delete (window as { localStorage?: Storage }).localStorage;
        }
    });

    it("survives local storage that throws", () => {
        const descriptor = Object.getOwnPropertyDescriptor(window, "localStorage");
        Object.defineProperty(window, "localStorage", {
            configurable: true,
            get() {
                throw new Error("blocked");
            },
        });
        try {
            expect(loadSrs().cards).toEqual({});
            expect(recordAnswer(problem("3"), false, 1000)?.id).toBe("algebra:q");
        } finally {
            if (descriptor) Object.defineProperty(window, "localStorage", descriptor);
            else delete (window as { localStorage?: Storage }).localStorage;
        }
    });

    it("restarts the streak when the stored day cannot be parsed", () => {
        localStorage.setItem(
            "kalveriel-practice-streak",
            JSON.stringify({ current: 4, best: 9, lastDay: "not-a-day" }),
        );
        const next = recordSessionDay(new Date(2026, 0, 10, 12).getTime());
        expect(next).toEqual({ current: 1, best: 9, lastDay: "2026-1-10" });
    });
});

describe("PracticeSessionManager - equivalence edge cases", () => {
    it("evaluates unicode square roots", async () => expect(await check("1.414", "√2")).toBe(true));
    it("treats an unparsable square root as no number", async () =>
        expect(await check("x", "sqrt(x)")).toBe(false));
    it("rejects a non-finite result", async () => expect(await check("x", "1/0")).toBe(false));
    it("stops exponent scanning at a closing parenthesis", async () =>
        expect(await check("x^2", "(x^2)")).toBe(true));
    it("rejects unbalanced parentheses before the CAS", async () =>
        expect(await check("x", "x)")).toBe(false));
    it("treats an unmeasurable exponent tower as unsafe", async () =>
        expect(await check("x", "x^(y^z)")).toBe(false));
    it("treats a dangling exponent as safe", async () =>
        expect(await check("x", "x^")).toBe(false));
    it("handles an empty expression inside a square root", async () =>
        expect(await check("x", "sqrt()")).toBe(false));
    it("reuses each answer part only once", async () =>
        expect(await check("2 or 3", "2 or 2")).toBe(false));
    it("rejects a non-finite result", async () => expect(await check("x", "0/0")).toBe(false));
    it("rejects an overflowing number", async () => expect(await check("x", "1e999")).toBe(false));
    it("reports elapsed time", () => {
        const m = new PracticeSessionManager(store());
        m.start([]);
        expect(m.elapsedMs).toBeGreaterThanOrEqual(0);
    });

    it("reports empty progress state after the last problem", async () => {
        const m = new PracticeSessionManager(store());
        m.start([problem("1")]);
        expect(m.getScore()).toBe(0);
        await m.submitAnswer("1");
        expect(m.isComplete).toBe(true);
        expect(m.currentProblem).toBeNull();
        expect(await m.submitAnswer("1")).toBe(false);
    });

    it("returns false when the CAS throws", async () => {
        const algebrite = (await import("algebrite")).default;
        const original = algebrite.run;
        algebrite.run = (() => {
            throw new Error("boom");
        }) as typeof original;
        try {
            expect(await check("(x+1)^2", "x^2+2x+1")).toBe(false);
        } finally {
            algebrite.run = original;
        }
    });
});
