import { SolverEngine } from "./SolverEngine.js";
import type { SolverCategory } from "../types/index.js";

interface SolveRequest {
    id: number;
    expression: string;
    category?: SolverCategory;
}

const engine = new SolverEngine();

self.onmessage = (event: MessageEvent<SolveRequest>) => {
    const { id, expression, category } = event.data;
    try {
        const result = engine.solve(expression, category);
        self.postMessage({ id, result });
    } catch (error) {
        self.postMessage({ id, error: error instanceof Error ? error.message : String(error) });
    }
};
