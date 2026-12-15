import { describe, expect, it, vi } from "vitest";

// A slow module load keeps the first fallback in flight while a second request
// is queued, so the first result arrives stale.
vi.mock("../src/graph/features.js", async (importOriginal) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return importOriginal();
});

import { createFeatureAnalyzer } from "../src/graph/analysisClient.js";
import type { GraphExpression } from "../src/graph/types.js";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const expression = (source: string): GraphExpression => ({
    id: source,
    source,
    color: "#00A6A6",
    visible: true,
});

describe("analysis client staleness", () => {
    it("drops a fallback result that a newer request superseded", async () => {
        vi.stubGlobal("Worker", undefined);
        const onResult = vi.fn();
        const analyzer = createFeatureAnalyzer(onResult, 5);

        analyzer.request({ expressions: [expression("x^2-4")], scope: {}, min: -10, max: 10 });
        await wait(20);
        analyzer.request({ expressions: [expression("x^3-8")], scope: {}, min: -10, max: 10 });
        await wait(20);
        // Both imports resolve together; only the latest may report.
        await vi.waitFor(() => expect(onResult).toHaveBeenCalledTimes(1), { timeout: 5000 });
        analyzer.dispose();
    });
});
