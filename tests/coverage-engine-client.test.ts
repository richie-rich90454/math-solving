import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { SolverResult } from "../src/types/index.js";

interface Posted {
    id: number;
    expression: string;
    category?: string;
}

const result = (raw: string): SolverResult => ({
    expression: raw,
    latex: raw,
    resultLatex: raw,
    steps: [],
    raw,
});

class MockWorker {
    static instances: MockWorker[] = [];
    readonly url: URL;
    readonly options: { type?: string };
    onmessage: ((event: { data: unknown }) => void) | null = null;
    onerror: ((event: { message: string }) => void) | null = null;
    posted: Posted[] = [];
    terminated = false;

    constructor(url: URL, options: { type?: string }) {
        this.url = url;
        this.options = options;
        MockWorker.instances.push(this);
    }

    postMessage(message: Posted): void {
        this.posted.push(message);
    }

    terminate(): void {
        this.terminated = true;
    }

    reply(id: number, value: SolverResult): void {
        this.onmessage?.({ data: { id, result: value } });
    }

    fail(id: number, error: string): void {
        this.onmessage?.({ data: { id, error } });
    }

    crash(message: string): void {
        this.onerror?.({ message });
    }
}

type SolverClientCtor = typeof import("../src/engine/SolverClient.js").SolverClient;

let SolverClient: SolverClientCtor;

async function importClient(): Promise<SolverClientCtor> {
    vi.resetModules();
    const module = await import("../src/engine/SolverClient.js");
    return module.SolverClient;
}

beforeEach(async () => {
    MockWorker.instances = [];
    vi.stubGlobal("Worker", MockWorker);
    SolverClient = await importClient();
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe("SolverClient without a Worker", () => {
    it("answers arithmetic synchronously while the engine warms up", async () => {
        vi.stubGlobal("Worker", undefined);
        SolverClient = await importClient();
        const client = new SolverClient();
        const solved = await client.solve("2+3");
        expect(solved.raw).toBe("5");
    });

    it("uses the warmed engine once it has loaded", async () => {
        vi.stubGlobal("Worker", undefined);
        SolverClient = await importClient();
        const client = new SolverClient();
        await client.solve("x+1=2");
        const solved = await client.solve("2+3");
        expect(solved.raw).toBe("5");
    });

    it("falls back to the engine when the quick arithmetic parse fails", async () => {
        vi.stubGlobal("Worker", undefined);
        SolverClient = await importClient();
        const client = new SolverClient();
        const solved = await client.solve("2+");
        expect(solved.error).toBeDefined();
    });

    it("loads the engine directly for a non-arithmetic category", async () => {
        vi.stubGlobal("Worker", undefined);
        SolverClient = await importClient();
        const client = new SolverClient();
        const solved = await client.solve("x+1=2", "algebra", 5000);
        expect(solved.raw).toBe("x = 1");
    });

    it("caches solved expressions and evicts the oldest past the limit", async () => {
        vi.stubGlobal("Worker", undefined);
        SolverClient = await importClient();
        const client = new SolverClient();
        const first = client.solve("1+1");
        const promises = [first];
        for (let i = 0; i < 50; i++) promises.push(client.solve(`${i}+1000`));
        await Promise.all(promises);
        expect(client.solve("1+1")).not.toBe(first);
    });

    it("retries the engine import after a failed chunk load", async () => {
        vi.stubGlobal("Worker", undefined);
        vi.resetModules();
        vi.doMock("../src/engine/SolverEngine.js", () => {
            throw new Error("chunk failed");
        });
        const module = await import("../src/engine/SolverClient.js");
        const client = new module.SolverClient();
        await expect(client.solve("x+1=2")).rejects.toThrow();
        vi.doUnmock("../src/engine/SolverEngine.js");
    });
});

describe("SolverClient with a Worker", () => {
    it("creates one worker and resolves replies by id", async () => {
        const client = new SolverClient();
        const first = client.solve("1+1");
        const second = client.solve("2+2");
        const worker = MockWorker.instances[0]!;
        expect(MockWorker.instances).toHaveLength(1);
        expect(worker.options).toEqual({ type: "module" });
        expect(worker.url.pathname.endsWith("solver.worker.ts")).toBe(true);
        expect(worker.posted.map((p) => p.id)).toEqual([1, 2]);

        worker.reply(1, result("2"));
        worker.reply(2, result("4"));
        await expect(first).resolves.toMatchObject({ raw: "2" });
        await expect(second).resolves.toMatchObject({ raw: "4" });
    });

    it("serves a repeated expression from the cache", async () => {
        const client = new SolverClient();
        const first = client.solve("1+1");
        expect(client.solve("1+1")).toBe(first);
        expect(MockWorker.instances[0]!.posted).toHaveLength(1);
        MockWorker.instances[0]!.reply(1, result("2"));
        await first;
    });

    it("ignores replies for unknown ids", () => {
        const client = new SolverClient();
        void client.solve("1+1").catch(() => {});
        expect(() => MockWorker.instances[0]!.reply(99, result("0"))).not.toThrow();
    });

    it("rejects on an error reply and drops the cached promise", async () => {
        const client = new SolverClient();
        const first = client.solve("1+1");
        MockWorker.instances[0]!.fail(1, "bad input");
        await expect(first).rejects.toThrow("bad input");
        await Promise.resolve();
        void client.solve("1+1").catch(() => {});
        expect(MockWorker.instances[0]!.posted).toHaveLength(2);
    });

    it("rejects everything and restarts when the worker crashes", async () => {
        const client = new SolverClient();
        const first = client.solve("1+1");
        const second = client.solve("2+2");
        const worker = MockWorker.instances[0]!;
        worker.crash("worker exploded");
        await expect(first).rejects.toThrow("worker exploded");
        await expect(second).rejects.toThrow("worker exploded");
        expect(worker.terminated).toBe(true);

        void client.solve("3+3").catch(() => {});
        expect(MockWorker.instances).toHaveLength(2);
    });

    it("uses a generic message when a crash has no message", async () => {
        const client = new SolverClient();
        const pending = client.solve("1+1");
        MockWorker.instances[0]!.crash("");
        await expect(pending).rejects.toThrow("The solver worker failed.");
    });

    it("times out a slow request and restarts the worker", async () => {
        vi.useFakeTimers();
        const client = new SolverClient();
        const pending = client.solve("1+1", "arithmetic", 50);
        const assertion = expect(pending).rejects.toThrow("Solving took too long and was stopped.");
        await vi.advanceTimersByTimeAsync(50);
        await assertion;
        expect(MockWorker.instances[0]!.terminated).toBe(true);
    });

    it("does not delete a cache entry that was already evicted", async () => {
        const client = new SolverClient();
        const first = client.solve("1+1");
        for (let i = 0; i < 50; i++) void client.solve(`${i}+1000`).catch(() => {});
        MockWorker.instances[0]!.crash("boom");
        await expect(first).rejects.toThrow("boom");
        await Promise.resolve();
        void client.solve("1+1").catch(() => {});
        expect(MockWorker.instances[1]!.posted).toHaveLength(1);
    });

    it("dispose rejects pending work and terminates the worker", async () => {
        const client = new SolverClient();
        const pending = client.solve("1+1");
        const assertion = expect(pending).rejects.toThrow("The solver was restarted.");
        client.dispose();
        await assertion;
        expect(MockWorker.instances[0]!.terminated).toBe(true);
    });
});
