import { emptyFeatureSummary, summarizeFeatures } from "./features.js";
import type { FeatureSummary } from "./features.js";
import type { GraphExpression } from "./types.js";

export interface AnalysisRequest {
    id: number;
    expressions: GraphExpression[];
    scope: Record<string, number>;
    min: number;
    max: number;
}

export interface AnalysisResponse {
    id: number;
    summary: FeatureSummary;
}

const workerScope = self as unknown as {
    onmessage: ((event: MessageEvent<AnalysisRequest>) => void) | null;
    postMessage: (message: AnalysisResponse) => void;
};

workerScope.onmessage = (event: MessageEvent<AnalysisRequest>): void => {
    const { id, expressions, scope, min, max } = event.data;
    let summary: FeatureSummary;
    try {
        summary = summarizeFeatures(expressions, scope, min, max);
    } catch {
        summary = emptyFeatureSummary();
    }
    workerScope.postMessage({ id, summary });
};
