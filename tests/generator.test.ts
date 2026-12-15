import { describe, it, expect, vi } from "vitest";
import {
    PracticeGenerator,
    localizedProblem,
    type PracticeProblemText,
} from "../src/practice/PracticeGenerator.js";
import { PracticeSessionManager } from "../src/practice/PracticeSession.js";
import { explainProblem } from "../src/practice/PracticeExplain.js";
import type { PracticeStore } from "../src/storage/PracticeStore.js";
import type { PracticeProblem, SolverCategory } from "../src/types/index.js";

const store = { async save() {} } as unknown as PracticeStore;
const categories: SolverCategory[] = ["arithmetic", "algebra", "trigonometry", "calculus"];
const difficulties = [1, 2, 3] as const;

async function accepts(problem: PracticeProblem): Promise<boolean> {
    const manager = new PracticeSessionManager(store);
    manager.start([problem]);
    return manager.submitAnswer(problem.answer);
}

describe("PracticeGenerator", () => {
    for (const category of categories) {
        for (const difficulty of difficulties) {
            it(`generates valid ${category} problems at difficulty ${difficulty}`, async () => {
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
                    expect(await accepts(problem)).toBe(true);
                }
                expect(ids.size).toBeGreaterThan(20);
            });
        }
    }

    it("generateBatch returns exactly count problems from the requested categories", async () => {
        const generator = new PracticeGenerator();
        const batch = generator.generateBatch(["algebra", "calculus"], 2, 12);

        expect(batch).toHaveLength(12);
        for (const problem of batch) {
            expect(["algebra", "calculus"]).toContain(problem.category);
            expect(problem.difficulty).toBe(2);
            expect(await accepts(problem)).toBe(true);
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

describe("PracticeGenerator - variants", () => {
    it("includes the original and keeps the same category", async () => {
        const generator = new PracticeGenerator();
        const original = generator.generate("algebra", 1);
        const variants = generator.variantsOf(original, 5);
        expect(variants).toHaveLength(5);
        expect(variants[0]).toBe(original);
        for (const variant of variants) {
            expect(variant.category).toBe("algebra");
            expect(await accepts(variant)).toBe(true);
        }
    });

    it("raises difficulty progressively and avoids duplicate questions", () => {
        const generator = new PracticeGenerator();
        const original = generator.generate("calculus", 1);
        const variants = generator.variantsOf(original, 5);
        const levels = variants.map((variant) => variant.difficulty);
        expect(levels).toEqual([...levels].sort((a, b) => a - b));
        expect(levels[levels.length - 1]).toBeGreaterThan(levels[0]!);
        expect(new Set(variants.map((variant) => variant.question)).size).toBe(variants.length);
    });

    it("clamps to a single problem when count is zero", () => {
        const generator = new PracticeGenerator();
        const original = generator.generate("arithmetic", 1);
        expect(generator.variantsOf(original, 0)).toEqual([original]);
    });
});

describe("PracticeGenerator - localization", () => {
    it("stores English text plus keys the page can translate", () => {
        const generator = new PracticeGenerator();
        const problem = generator.generate("arithmetic", 1);
        const meta = problem as PracticeProblemText;

        expect(problem.question).not.toMatch(/^practice\./);
        expect(meta.questionText?.key).toMatch(/^practice\.q\./);
        expect(meta.hintTexts).toHaveLength(problem.hints.length);
        expect(meta.hintTexts?.every((hint) => hint.key.startsWith("practice.h."))).toBe(true);

        const translated = localizedProblem(problem, (key) => `t:${key}`);
        expect(translated.question).toBe(`t:${meta.questionText!.key}`);
        expect(translated.hints[0]).toBe(`t:${meta.hintTexts![0]!.key}`);
    });

    it("keeps stored strings for problems written before the metadata existed", () => {
        const generator = new PracticeGenerator();
        const legacy = { ...generator.generate("algebra", 1) } as PracticeProblemText;
        delete legacy.questionText;
        delete legacy.hintTexts;

        expect(localizedProblem(legacy, (key) => `t:${key}`)).toEqual({
            question: legacy.question,
            hints: legacy.hints,
        });
    });
});

describe("PracticeGenerator - deterministic guards", () => {
    function withRandom<T>(values: number[], run: () => T): T {
        const spy = vi.spyOn(Math, "random");
        let index = 0;
        spy.mockImplementation(() => values[index++] ?? 0.5);
        try {
            return run();
        } finally {
            spy.mockRestore();
        }
    }

    it("avoids a zero difference for subtraction", () => {
        const problem = withRandom([0.5, 0.4, 0.1, 0.1], () =>
            new PracticeGenerator().generate("arithmetic", 2),
        );
        expect(problem.answer).toBe("1");
    });

    it("avoids a zero difference when the second operand is one", () => {
        const problem = withRandom([0.5, 0.4, 0, 0], () =>
            new PracticeGenerator().generate("arithmetic", 2),
        );
        expect(problem.answer).toBe("-1");
    });

    it("avoids a unit factor in multiplication", () => {
        const problem = withRandom([0.5, 0.9, 0, 0, 0.9, 0.9], () =>
            new PracticeGenerator().generate("arithmetic", 2),
        );
        expect(problem.answer).toBe("2116");
    });

    it("uses a single root when random roots keep colliding", () => {
        const spy = vi.spyOn(Math, "random").mockReturnValue(0.9);
        try {
            const problem = new PracticeGenerator().generate("algebra", 2);
            expect(problem.answer).toBe("x = 6");
        } finally {
            spy.mockRestore();
        }
    });
});

describe("PracticeGenerator - variant skill tags", () => {
    const generator = new PracticeGenerator();

    it("keeps variants on the metadata skill of a triangle problem", () => {
        const triangle = {
            ...generator.generate("trigonometry", 1),
            questionText: { key: "practice.q.trig.triangle.custom", params: {} },
        } as PracticeProblemText;
        expect(generator.variantsOf(triangle, 2)).toHaveLength(2);
    });

    it("recognizes the expand and definite-integral metadata tags", () => {
        for (const key of [
            "practice.q.algebra.expand.custom",
            "practice.q.calculus.definite.custom",
        ]) {
            const problem = {
                ...generator.generate("arithmetic", 1),
                questionText: { key, params: {} },
            } as PracticeProblemText;
            expect(generator.variantsOf(problem, 2), key).toHaveLength(2);
        }
    });

    it("recognizes legacy problems from their English wording", () => {
        const questions = [
            "Expand: (x + 1)(x - 1)",
            "Solve for x: 2x = 4",
            "Find the derivative of x^2",
            "Find the integral of 2x",
            "Evaluate the definite integral of x^2 from 0 to 1",
            "In this right triangle, find the hypotenuse",
            "What is 2 + 2?",
            "A problem with no recognizable shape",
        ];
        for (const question of questions) {
            const problem = { ...generator.generate("arithmetic", 1), question };
            delete (problem as PracticeProblemText).questionText;
            delete (problem as PracticeProblemText).hintTexts;
            expect(generator.variantsOf(problem, 2), question).toHaveLength(2);
        }
    });

    it("falls through a metadata key it does not know", () => {
        const problem = {
            ...generator.generate("arithmetic", 1),
            question: "What is 1 + 1?",
            questionText: { key: "practice.q.other.custom", params: {} },
        } as PracticeProblemText;
        expect(generator.variantsOf(problem, 2)).toHaveLength(2);
    });

    it("generates thousands of valid problems across categories and levels", () => {
        const generator = new PracticeGenerator();
        const levels = [1, 2, 3] as const;
        for (let i = 0; i < 1500; i++) {
            for (const category of categories) {
                const level = levels[i % 3]!;
                const problem = generator.generate(category, level);
                expect(problem.answer, `${category} ${level}`).not.toMatch(
                    /NaN|Infinity|undefined/,
                );
                expect(problem.question.trim()).not.toBe("");
                expect(problem.hints.length).toBeGreaterThanOrEqual(1);
            }
        }
    });
});

describe("PracticeExplain", () => {
    const base: PracticeProblem = {
        id: "explain-1",
        question: "",
        questionLatex: "",
        answer: "4",
        answerLatex: "4",
        category: "calculus",
        difficulty: 1,
        hints: ["A hint"],
    };

    it("falls back to hints when no expression can be extracted", () => {
        const explanation = explainProblem({ ...base, question: "Simplify this expression" });
        expect(explanation.source).toBe("hints");
        expect(explanation.steps.at(-1)?.description).toContain("4");
    });

    it("translates hints and the answer when a translator is given", () => {
        const explanation = explainProblem(
            { ...base, question: "Simplify this" },
            (key) => `t:${key}`,
        );
        expect(explanation.steps[0]!.description).toBe("A hint");
        expect(explanation.steps.at(-1)!.description).toBe("t:practice.explain.correctAnswer");
    });

    it("skips a definite integral", () => {
        const explanation = explainProblem({
            ...base,
            question: "Evaluate the definite integral of x^2 from 0 to 1",
        });
        expect(explanation.source).toBe("hints");
    });

    it("skips an integral with no expression after it", () => {
        const explanation = explainProblem({ ...base, question: "Find the integral of " });
        expect(explanation.source).toBe("hints");
    });

    it("explains an indefinite integral with the solver", () => {
        const explanation = explainProblem({ ...base, question: "Find the integral of 2x" });
        expect(explanation.steps.length).toBeGreaterThan(0);
    });

    it("falls back to hints when the solver reports an error", () => {
        const explanation = explainProblem({ ...base, question: "What is 2+?" });
        expect(explanation.source).toBe("hints");
        expect(explanation.steps.at(-1)?.description).toContain("4");
    });
});
