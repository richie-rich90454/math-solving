import { describe, expect, it, vi } from "vitest";

// The lazy fallback import fails, so the analyzer must swallow it and report nothing.
vi.mock("../src/graph/features.js", () => {
    throw new Error("features unavailable");
});

import { createFeatureAnalyzer } from "../src/graph/analysisClient.js";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe("analysis client import failure", () => {
    it("swallows a failed fallback import", async () => {
        vi.stubGlobal("Worker", undefined);
        const onResult = vi.fn();
        const analyzer = createFeatureAnalyzer(onResult, 1);
        analyzer.request({
            expressions: [{ id: "x", source: "x", color: "#000", visible: true }],
            scope: {},
            min: -1,
            max: 1,
        });
        await wait(30);
        expect(onResult).not.toHaveBeenCalled();
        analyzer.dispose();
    });
});
