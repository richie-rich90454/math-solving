import type { SolverCategory, SolverResult } from "../types/index.js";
import { ArithmeticSolver } from "./solvers/ArithmeticSolver.js";

const CACHE_LIMIT = 50;

type SolverEngineCtor = typeof import("./SolverEngine.js").SolverEngine;

let engineCtor: SolverEngineCtor | null = null;
let engineLoad: Promise<SolverEngineCtor> | null = null;

function loadEngine(): Promise<SolverEngineCtor> {
    return (engineLoad ??= import("./SolverEngine.js").then(
        (m) => {
            engineCtor = m.SolverEngine;
            return m.SolverEngine;
        },
        (error: unknown) => {
            // Do not cache a failed chunk load: a later attempt may succeed.
            engineLoad = null;
            throw error;
        },
    ));
}

interface Pending {
    resolve: (result: SolverResult) => void;
    reject: (error: Error) => void;
    timer: ReturnType<typeof setTimeout>;
}

interface WorkerReply {
    id: number;
    result?: SolverResult;
    error?: string;
}

export class SolverClient {
    #worker: Worker | null = null;
    #pending = new Map<number, Pending>();
    #nextId = 1;
    #cache = new Map<string, Promise<SolverResult>>();

    constructor() {
        // No worker (tests, SSR): warm the lazy engine so the fallback path stays synchronous.
        if (typeof Worker === "undefined") void loadEngine().catch(() => {});
    }

    solve(expression: string, category?: SolverCategory, timeoutMs = 10000): Promise<SolverResult> {
        const key = `${category ?? ""}|${expression}`;
        const cached = this.#cache.get(key);
        if (cached) {
            this.#cache.delete(key);
            this.#cache.set(key, cached);
            return cached;
        }

        const promise = this.#solve(expression, category, timeoutMs);
        this.#cache.set(key, promise);
        if (this.#cache.size > CACHE_LIMIT) {
            const oldest = this.#cache.keys().next().value;
            if (oldest !== undefined) this.#cache.delete(oldest);
        }
        promise.catch(() => {
            if (this.#cache.get(key) === promise) this.#cache.delete(key);
        });
        return promise;
    }

    dispose(): void {
        this.#restart();
    }

    #solve(
        expression: string,
        category?: SolverCategory,
        timeoutMs = 10000,
    ): Promise<SolverResult> {
        if (typeof Worker === "undefined") {
            if (engineCtor) return Promise.resolve(new engineCtor().solve(expression, category));
            // Arithmetic has no heavy deps: answer it now while the full engine loads.
            if (category === undefined || category === "arithmetic") {
                const quick = new ArithmeticSolver().solve(expression);
                if (!quick.error) return Promise.resolve(quick);
            }
            return loadEngine().then((Ctor) => new Ctor().solve(expression, category));
        }

        const worker = this.#ensureWorker();
        const id = this.#nextId++;
        return new Promise<SolverResult>((resolve, reject) => {
            const timer = setTimeout(() => {
                this.#pending.delete(id);
                reject(new Error("Solving took too long and was stopped."));
                this.#restart();
            }, timeoutMs);
            this.#pending.set(id, { resolve, reject, timer });
            worker.postMessage({ id, expression, category });
        });
    }

    #ensureWorker(): Worker {
        if (this.#worker) return this.#worker;
        const worker = new Worker(new URL("./solver.worker.ts", import.meta.url), {
            type: "module",
        });
        worker.onmessage = (event: MessageEvent<WorkerReply>) => {
            const pending = this.#pending.get(event.data.id);
            if (!pending) return;
            this.#pending.delete(event.data.id);
            clearTimeout(pending.timer);
            if (event.data.error) pending.reject(new Error(event.data.error));
            else pending.resolve(event.data.result!);
        };
        worker.onerror = (event) => {
            this.#failAll(new Error(event.message || "The solver worker failed."));
            this.#restart();
        };
        this.#worker = worker;
        return worker;
    }

    #failAll(error: Error): void {
        for (const pending of this.#pending.values()) {
            clearTimeout(pending.timer);
            pending.reject(error);
        }
        this.#pending.clear();
    }

    #restart(): void {
        this.#worker?.terminate();
        this.#worker = null;
        this.#failAll(new Error("The solver was restarted."));
    }
}
