import { describe, it, expect } from "vitest";
import { PracticeGenerator } from "../src/practice/PracticeGenerator.js";
import { PracticeSessionManager } from "../src/practice/PracticeSession.js";
import { explainProblem } from "../src/practice/PracticeExplain.js";
import type { PracticeStore } from "../src/storage/PracticeStore.js";
import type { PracticeProblem, SolverCategory } from "../src/types/index.js";

const store = { async save() {} } as unknown as PracticeStore;
const categories: SolverCategory[] = ["arithmetic", "algebra", "trigonometry", "calculus"];
const difficulties = [1, 2, 3] as const;

function accepts(problem: PracticeProblem): boolean {
    const manager = new PracticeSessionManager(store);
    manager.start([problem]);
    return manager.submitAnswer(problem.answer);
}

describe("PracticeGenerator", () => {
    for (const category of categories) {
        for (const difficulty of difficulties) {
            it(`generates valid ${category} problems at difficulty ${difficulty}`, () => {
                const generator = new PracticeGenerator();
                const ids = new Set<string>();
                for (let i = 0; i < 25; i++) {
                    const problem = generator.generate(category, difficulty);
                    ids.add(problem.id);

                    expect(problem.id).toMatch(/^practice-/);
                    expect(problem.question.trim()).not.toBe("");
                    expect(problem.answer.trim()).not.toBe("");
                    expect(problem.answer).not.toMatch(/NaN|Infinity|undefined/);
                    expect(problem.hints.length).toBeGreaterThanOrEqual(1);
                    expect(problem.hints.length).toBeLessThanOrEqual(3);
                    expect(problem.hints.every((hint) => hint.trim().length > 0)).toBe(true);
                    expect(problem.category).toBe(category);
                    expect(problem.difficulty).toBe(difficulty);
                    expect(accepts(problem)).toBe(true);
                }
                expect(ids.size).toBeGreaterThan(20);
            });
        }
    }

    it("generateBatch returns exactly count problems from the requested categories", () => {
        const generator = new PracticeGenerator();
        const batch = generator.generateBatch(["algebra", "calculus"], 2, 12);

        expect(batch).toHaveLength(12);
        for (const problem of batch) {
            expect(["algebra", "calculus"]).toContain(problem.category);
            expect(problem.difficulty).toBe(2);
            expect(accepts(problem)).toBe(true);
        }
    });

    it("generateBatch returns no problems for an empty category list", () => {
        const generator = new PracticeGenerator();
        expect(generator.generateBatch([], 1, 5)).toEqual([]);
    });

    it("never generates a degenerate factor like (x + 0)", () => {
        const generator = new PracticeGenerator();
        for (let i = 0; i < 300; i++) {
            const problem = generator.generate("algebra", 3);
            if (problem.question.startsWith("Expand:")) {
                expect(problem.question).not.toMatch(/[+-] 0\)/);
            }
        }
    });

    it("labels a fallback problem with the category it actually generated", () => {
        const generator = new PracticeGenerator();
        const problem = generator.generate("statistics", 1);
        expect(problem.category).not.toBe("statistics");
    });

    it("explains every generated problem", () => {
        const generator = new PracticeGenerator();
        for (const category of categories) {
            for (const difficulty of difficulties) {
                const explanation = explainProblem(generator.generate(category, difficulty));
                expect(explanation.steps.length).toBeGreaterThan(0);
                expect(explanation.steps.every((step) => step.description.length > 0)).toBe(true);
            }
        }
    });
});
