import { describe, it, expect, beforeEach } from "vitest";
import {
    getWorkspace,
    resetWorkspace,
    sendToGraph,
    sendToNotebook,
    sendToPractice,
    setSplit,
} from "../src/session/workspace.js";
import type { PracticeProblem } from "../src/types/index.js";

const problem: PracticeProblem = {
    id: "p1",
    question: "What is 1 + 1?",
    questionLatex: "1 + 1",
    answer: "2",
    answerLatex: "2",
    category: "arithmetic",
    difficulty: 1,
    hints: [],
};

describe("session workspace", () => {
    beforeEach(() => {
        sessionStorage.clear();
        resetWorkspace();
    });

    it("starts empty", () => {
        expect(getWorkspace()).toEqual({
            graph: null,
            practice: null,
            notebook: null,
            split: "none",
        });
    });

    it("bumps the graph revision on every send", () => {
        sendToGraph(["x^2"]);
        sendToGraph(["sin(x)"]);
        expect(getWorkspace().graph?.expressions).toEqual(["sin(x)"]);
        expect(getWorkspace().graph?.revision).toBe(2);
    });

    it("stores practice seeds and the split mode", () => {
        sendToPractice([problem]);
        setSplit("solve-graph");
        expect(getWorkspace().practice?.problems).toEqual([problem]);
        expect(getWorkspace().split).toBe("solve-graph");
    });

    it("hands notebook cards to the notebook", () => {
        sendToNotebook([{ kind: "expression", text: "x^2" }]);
        expect(getWorkspace().notebook?.cards).toEqual([{ kind: "expression", text: "x^2" }]);
        expect(getWorkspace().notebook?.revision).toBe(1);
    });
});
