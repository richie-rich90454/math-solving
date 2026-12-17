import { describe, expect, it, vi } from "vitest";
import type { Evaluator } from "../src/graph/evaluate.js";
import type { AnalysisOptions, FeatureReport, PointFeature } from "../src/graph/analysis.js";

vi.mock("../src/graph/analysis.js", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../src/graph/analysis.js")>();
    return {
        ...actual,
        analyzeFunction: (
            evaluate: Evaluator,
            min: number,
            max: number,
            options?: AnalysisOptions,
        ): FeatureReport => {
            // A curve whose parsed primary is "x+1000" makes the analyzer fail.
            if (options?.expression === "x+1000") throw new Error("analyzer failed");
            return actual.analyzeFunction(evaluate, min, max, options);
        },
        findIntersections: (): PointFeature[] => {
            throw new Error("intersections failed");
        },
    };
});

import { summarizeFeatures } from "../src/graph/features.js";
import type { GraphExpression } from "../src/graph/types.js";

const expressionList = (...sources: string[]): GraphExpression[] =>
    sources.map((source) => ({ id: source, source, color: "#000000", visible: true }));

describe("feature summary failures", () => {
    it("records an analysis error and ignores intersection failures", () => {
        const summary = summarizeFeatures(expressionList("x+1000", "x"), {}, -10, 10);
        expect(summary.errors).toHaveLength(1);
        expect(summary.errors[0]!.key).toBe("graph.feature.analyzeError");
        expect(summary.intersections).toEqual([]);
    });
});
