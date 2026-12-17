import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import {
    getWorkspace,
    resetWorkspace,
    sendToGraph,
    sendToNotebook,
    sendToPractice,
    setSplit,
    useWorkspace,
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

const EMPTY = { graph: null, practice: null, notebook: null, split: "none" } as const;
const STORAGE_KEY = "kalveriel-workspace";

async function loadWithStored(raw: string | null) {
    sessionStorage.clear();
    if (raw !== null) sessionStorage.setItem(STORAGE_KEY, raw);
    vi.resetModules();
    return import("../src/session/workspace.js");
}

afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
    sessionStorage.clear();
});

describe("session workspace", () => {
    it("starts empty", () => {
        expect(getWorkspace()).toEqual(EMPTY);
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

    it("re-renders subscribers and unsubscribes on unmount", () => {
        resetWorkspace();
        const { result, unmount } = renderHook(() => useWorkspace());
        expect(result.current.split).toBe("none");
        act(() => setSplit("solve-graph"));
        expect(result.current.split).toBe("solve-graph");
        unmount();
    });

    it("keeps the in-memory workspace when storage cannot be written", async () => {
        const workspace = await loadWithStored(null);
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("denied");
        });
        expect(() => workspace.sendToGraph(["x"])).not.toThrow();
        expect(workspace.getWorkspace().graph?.expressions).toEqual(["x"]);
    });

    it("starts empty when storage cannot be read", async () => {
        vi.resetModules();
        vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
            throw new Error("denied");
        });
        const workspace = await import("../src/session/workspace.js");
        expect(workspace.getWorkspace()).toEqual(EMPTY);
    });

    const payloads: [string, string | null, boolean][] = [
        ["nothing stored", null, true],
        ["a null root", "null", false],
        ["a non-object root", "42", false],
        ["corrupted JSON", "{not json", false],
        [
            "a missing graph",
            JSON.stringify({ practice: null, notebook: null, split: "none" }),
            false,
        ],
        [
            "a non-array graph",
            JSON.stringify({
                graph: { expressions: "x" },
                practice: null,
                notebook: null,
                split: "none",
            }),
            false,
        ],
        [
            "a missing practice",
            JSON.stringify({ graph: null, notebook: null, split: "none" }),
            false,
        ],
        [
            "a non-array practice",
            JSON.stringify({
                graph: null,
                practice: { problems: 1 },
                notebook: null,
                split: "none",
            }),
            false,
        ],
        [
            "a non-array notebook",
            JSON.stringify({
                graph: null,
                practice: null,
                notebook: { cards: 1 },
                split: "none",
            }),
            false,
        ],
        [
            "an unknown split",
            JSON.stringify({ graph: null, practice: null, notebook: null, split: "weird" }),
            false,
        ],
        [
            "a full workspace",
            JSON.stringify({
                graph: { expressions: ["x"], revision: 2 },
                practice: { problems: [], revision: 1 },
                notebook: { cards: [], revision: 1 },
                split: "solve-graph",
            }),
            true,
        ],
        [
            "a legacy workspace without notebook",
            JSON.stringify({ graph: null, practice: null, split: "none" }),
            true,
        ],
        [
            "a null notebook",
            JSON.stringify({ graph: null, practice: null, notebook: null, split: "none" }),
            true,
        ],
    ];

    it.each(payloads)("reads %s from storage", async (_label, raw, valid) => {
        const workspace = await loadWithStored(raw);
        const state = workspace.getWorkspace();
        if (!valid) {
            expect(state).toEqual(EMPTY);
            return;
        }
        if (raw === null) {
            expect(state).toEqual(EMPTY);
            return;
        }
        expect(state.split).toBe(JSON.parse(raw).split);
        expect(state.notebook).not.toBeUndefined();
    });

    it("validates each field independently instead of dropping the whole workspace", async () => {
        const workspace = await loadWithStored(
            JSON.stringify({
                graph: { expressions: ["x^2"], revision: "two" },
                practice: { problems: 1, revision: 3 },
                notebook: { cards: [{ kind: "note", text: "keep" }], revision: 1 },
                split: "weird",
            }),
        );
        expect(workspace.getWorkspace()).toEqual({
            graph: { expressions: ["x^2"], revision: 0 },
            practice: null,
            notebook: { cards: [{ kind: "note", text: "keep" }], revision: 1 },
            split: "none",
        });
    });

    it("defaults a missing revision to 0", async () => {
        const workspace = await loadWithStored(
            JSON.stringify({ graph: { expressions: ["x"] }, split: "solve-graph" }),
        );
        expect(workspace.getWorkspace()).toEqual({
            graph: { expressions: ["x"], revision: 0 },
            practice: null,
            notebook: null,
            split: "solve-graph",
        });
    });

    it("merges a legacy workspace over the defaults", async () => {
        const workspace = await loadWithStored(
            JSON.stringify({
                graph: { expressions: ["x"], revision: 2 },
                practice: null,
                split: "solve-graph",
            }),
        );
        expect(workspace.getWorkspace()).toEqual({
            graph: { expressions: ["x"], revision: 2 },
            practice: null,
            notebook: null,
            split: "solve-graph",
        });
    });
});

describe("workspace reset", () => {
    it("restores the empty state", () => {
        sendToGraph(["x"]);
        resetWorkspace();
        expect(getWorkspace()).toEqual(EMPTY);
    });
});
