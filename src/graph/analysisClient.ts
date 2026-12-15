import { LruCache } from "./lru.js";
import type { FeatureSummary } from "./features.js";
import type { GraphExpression } from "./types.js";

export interface AnalysisInput {
    expressions: GraphExpression[];
    scope: Record<string, number>;
    min: number;
    max: number;
}

export interface FeatureAnalyzer {
    request(input: AnalysisInput): void;
    dispose(): void;
}

const CACHE_LIMIT = 24;

function cacheKey(input: AnalysisInput): string {
    return JSON.stringify([
        // Color is part of the key: the markers reuse the cached geometry with
        // the curve's color, so a recolored curve must not hit the old entry.
        input.expressions.map((item) => [item.source, item.visible, item.color]),
        input.scope,
        input.min,
        input.max,
    ]);
}

/**
 * Runs feature detection off the main thread. Results are debounced, keyed by
 * expressions + parameters + range, cached, and stale replies are dropped so a
 * slider drag cannot queue up obsolete nerdamer work.
 */
export function createFeatureAnalyzer(
    onResult: (summary: FeatureSummary) => void,
    delay = 150,
): FeatureAnalyzer {
    const cache = new LruCache<string, FeatureSummary>(CACHE_LIMIT);
    let worker: Worker | null = null;
    let workerUnavailable = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let latestId = 0;
    let latestKey = "";
    let latestInput: AnalysisInput | null = null;

    const ensureWorker = (): Worker | null => {
        if (worker || workerUnavailable) return worker;
        if (typeof Worker === "undefined") {
            workerUnavailable = true;
            return null;
        }
        try {
            const created = new Worker(new URL("./analysis.worker.ts", import.meta.url), {
                type: "module",
            });
            created.onmessage = (event: MessageEvent<{ id: number; summary: FeatureSummary }>) => {
                const { id, summary } = event.data;
                if (id !== latestId) return;
                cache.set(latestKey, summary);
                onResult(summary);
            };
            created.onerror = () => {
                workerUnavailable = true;
                worker = null;
                // The worker died mid-request: finish the latest job on the main
                // thread rather than leaving the feature panel empty.
                runFallback(latestInput!, latestId, latestKey);
            };
            worker = created;
        } catch {
            workerUnavailable = true;
        }
        return worker;
    };

    // Tests and browsers without workers still get features, just on the main
    // thread through a dynamic import so nerdamer stays out of the page chunk.
    const runFallback = (input: AnalysisInput, id: number, key: string): void => {
        void import("./features.js")
            .then(({ emptyFeatureSummary, summarizeFeatures }) => {
                if (id !== latestId) return;
                let summary: FeatureSummary;
                try {
                    summary = summarizeFeatures(
                        input.expressions,
                        input.scope,
                        input.min,
                        input.max,
                    );
                } catch {
                    summary = emptyFeatureSummary();
                }
                cache.set(key, summary);
                onResult(summary);
            })
            .catch(() => {});
    };

    return {
        request(input: AnalysisInput): void {
            const key = cacheKey(input);
            const cached = cache.get(key);
            if (cached) {
                latestId += 1;
                onResult(cached);
                return;
            }
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => {
                timer = null;
                const id = (latestId += 1);
                latestKey = key;
                latestInput = input;
                const created = ensureWorker();
                if (created) {
                    try {
                        created.postMessage({ id, ...input });
                    } catch {
                        runFallback(input, id, key);
                    }
                } else {
                    runFallback(input, id, key);
                }
            }, delay);
        },
        dispose(): void {
            if (timer) clearTimeout(timer);
            timer = null;
            latestId += 1;
            worker?.terminate();
            worker = null;
        },
    };
}
