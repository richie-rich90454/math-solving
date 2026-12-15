import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { SolverResult } from "../src/types/index.js";

interface Incoming {
    id: number;
    expression: string;
    category?: string;
}

interface Outgoing {
    id: number;
    result?: SolverResult;
    error?: string;
}

type Handler = (event: { data: Incoming }) => void;

// One sink for every worker scope: a late reply from an earlier test still lands
// here, and tests look their own message up by id instead of by position.
const posted: Outgoing[] = [];
let handler: Handler | null = null;

async function loadWorker(): Promise<void> {
    vi.resetModules();
    handler = null;
    const scope = {
        postMessage: (message: Outgoing) => posted.push(message),
        set onmessage(value: Handler) {
            handler = value;
        },
        get onmessage() {
            return handler;
        },
    };
    vi.stubGlobal("self", scope);
    await import("../src/engine/solver.worker.js");
}

function send(data: Incoming): void {
    handler!({ data });
}

async function reply(id: number): Promise<Outgoing> {
    await vi.waitFor(() => expect(posted.find((m) => m.id === id)).toBeDefined(), {
        timeout: 15000,
    });
    return posted.find((m) => m.id === id)!;
}

beforeEach(async () => {
    await loadWorker();
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("solver worker", () => {
    it("answers arithmetic without the engine", async () => {
        send({ id: 1, expression: "2+3*4" });
        const message = await reply(1);
        expect(message.result?.raw).toBe("14");
        expect(message.error).toBeUndefined();
    });

    it("answers statistics without the engine", async () => {
        send({ id: 2, expression: "mean(2, 4, 6)" });
        expect((await reply(2)).result?.raw).toBe("4");
    });

    it("honours an explicit arithmetic category", async () => {
        send({ id: 3, expression: "1+1", category: "arithmetic" });
        expect((await reply(3)).result?.raw).toBe("2");
    });

    it("routes everything else through the engine", async () => {
        send({ id: 4, expression: "x+1=2" });
        expect((await reply(4)).result?.raw).toBe("x = 1");
    });

    it("sends unusable input to the engine for a proper error", async () => {
        send({ id: 5, expression: "   ", category: "arithmetic" });
        expect((await reply(5)).result?.error).toBe("Enter an expression to solve.");
    });

    it("rejects input longer than the limit", async () => {
        send({ id: 6, expression: "1+".repeat(1001), category: "arithmetic" });
        expect((await reply(6)).result?.error).toMatch(/too long/i);
    });

    it("posts the message of a thrown Error", async () => {
        const { ArithmeticSolver } = await import("../src/engine/solvers/ArithmeticSolver.js");
        vi.spyOn(ArithmeticSolver.prototype, "solve").mockImplementation(() => {
            throw new Error("arithmetic exploded");
        });
        send({ id: 7, expression: "1+1" });
        expect(await reply(7)).toEqual({ id: 7, error: "arithmetic exploded" });
    });

    it("stringifies a thrown non-Error", async () => {
        const { ArithmeticSolver } = await import("../src/engine/solvers/ArithmeticSolver.js");
        vi.spyOn(ArithmeticSolver.prototype, "solve").mockImplementation(() => {
            throw "plain failure";
        });
        send({ id: 8, expression: "1+1" });
        expect(await reply(8)).toEqual({ id: 8, error: "plain failure" });
    });
});
