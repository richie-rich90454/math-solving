import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import type { FeatureSummary } from "../src/graph/features.js";
import type { GraphExpression } from "../src/graph/types.js";

const fakeCharts = vi.hoisted(() => ({
    instances: [] as {
        config: unknown;
        destroy: ReturnType<typeof vi.fn>;
    }[],
}));

vi.mock("chart.js", () => {
    class FakeChart {
        static register(): void {}
        config: unknown;
        destroy = vi.fn();
        constructor(_canvas: unknown, config: unknown) {
            this.config = config;
            fakeCharts.instances.push(this);
        }
    }
    return { Chart: FakeChart, registerables: [] };
});

import { ChartRenderer } from "../src/graph/ChartRenderer.js";
import { useChart } from "../src/ui/hooks/useChart.js";
import { createFeatureAnalyzer } from "../src/graph/analysisClient.js";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const expression = (source: string, visible = true): GraphExpression => ({
    id: source,
    source,
    color: "#00A6A6",
    visible,
});

const emptySummary = (): FeatureSummary => ({
    intercepts: [],
    extrema: [],
    intersections: [],
    asymptotes: [],
    markers: [],
    errors: [],
});

describe("chart renderer", () => {
    beforeEach(() => {
        fakeCharts.instances.length = 0;
    });

    it("creates a canvas per chart and cleans up", () => {
        const container = document.createElement("div");
        const renderer = new ChartRenderer();

        renderer.renderBar(container, ["a", "b"], [1, 2], "Answers");
        expect(container.querySelectorAll("canvas")).toHaveLength(1);

        renderer.renderLine(container, ["a"], [{ label: "line", data: [1] }]);
        expect(container.querySelectorAll("canvas")).toHaveLength(1);
        expect(fakeCharts.instances[0]!.destroy).toHaveBeenCalled();

        renderer.renderPie(container, ["a"], [1]);
        expect(container.querySelectorAll("canvas")).toHaveLength(1);

        renderer.destroy();
        expect(container.querySelectorAll("canvas")).toHaveLength(0);
        expect(fakeCharts.instances[2]!.destroy).toHaveBeenCalled();
    });

    it("cycles through the line palette", () => {
        const container = document.createElement("div");
        const renderer = new ChartRenderer();
        renderer.renderLine(
            container,
            ["a"],
            Array.from({ length: 7 }, (_, index) => ({ label: `s${index}`, data: [index] })),
        );
        const config = fakeCharts.instances[0]!.config as {
            data: { datasets: { borderColor: string }[] };
        };
        expect(config.data.datasets[5]!.borderColor).toBe("#00A6A6");
    });
});

describe("useChart", () => {
    beforeEach(() => {
        fakeCharts.instances.length = 0;
    });

    it("does nothing without a container or data", () => {
        const { rerender } = renderHook(
            ({ data }: { data: { labels: string[]; values: number[] } | null }) =>
                useChart({ current: null }, data),
            { initialProps: { data: { labels: ["a"], values: [1] } } },
        );
        rerender({ data: null });
        expect(fakeCharts.instances).toHaveLength(0);
    });

    it("renders a bar chart and destroys it on cleanup", () => {
        const container = document.createElement("div");
        const { unmount } = renderHook(() =>
            useChart({ current: container }, { labels: ["a"], values: [1] }),
        );
        expect(container.querySelector("canvas")).toBeTruthy();
        expect(fakeCharts.instances).toHaveLength(1);
        unmount();
        expect(fakeCharts.instances[0]!.destroy).toHaveBeenCalled();
    });
});

describe("analysis worker", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.resetModules();
    });

    const loadWorker = async (postMessage: ReturnType<typeof vi.fn>) => {
        vi.stubGlobal("self", { onmessage: null, postMessage });
        vi.resetModules();
        await import("../src/graph/analysis.worker.js");
        return (globalThis as unknown as { self: { onmessage: (event: unknown) => void } }).self
            .onmessage;
    };

    it("answers a request with a feature summary", async () => {
        const postMessage = vi.fn();
        const onmessage = await loadWorker(postMessage);
        onmessage({
            data: {
                id: 7,
                expressions: [expression("x^2-4")],
                scope: {},
                min: -10,
                max: 10,
            },
        });
        expect(postMessage).toHaveBeenCalledWith(
            expect.objectContaining({
                id: 7,
                summary: expect.objectContaining({ markers: expect.any(Array) }),
            }),
        );
    });

    it("answers with an empty summary when the analysis throws", async () => {
        const postMessage = vi.fn();
        const onmessage = await loadWorker(postMessage);
        onmessage({
            data: { id: 8, expressions: null, scope: {}, min: -10, max: 10 },
        });
        expect(postMessage).toHaveBeenCalledWith({
            id: 8,
            summary: emptySummary(),
        });
    });
});

describe("analysis client", () => {
    class FakeWorker {
        static instances: FakeWorker[] = [];
        onmessage: ((event: { data: unknown }) => void) | null = null;
        onerror: (() => void) | null = null;
        posted: unknown[] = [];
        terminated = false;
        constructor() {
            FakeWorker.instances.push(this);
        }
        postMessage(message: unknown): void {
            this.posted.push(message);
        }
        terminate(): void {
            this.terminated = true;
        }
    }

    beforeEach(() => {
        FakeWorker.instances = [];
        vi.stubGlobal("Worker", FakeWorker);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("posts to a worker and forwards the matching reply", async () => {
        const onResult = vi.fn();
        const analyzer = createFeatureAnalyzer(onResult, 1);
        analyzer.request({
            expressions: [expression("x")],
            scope: {},
            min: -1,
            max: 1,
        });
        await wait(20);

        expect(FakeWorker.instances).toHaveLength(1);
        const worker = FakeWorker.instances[0]!;
        expect(worker.posted).toHaveLength(1);
        const posted = worker.posted[0] as { id: number };

        const summary = emptySummary();
        worker.onmessage?.({ data: { id: posted.id + 1, summary } });
        expect(onResult).not.toHaveBeenCalled();

        worker.onmessage?.({ data: { id: posted.id, summary } });
        expect(onResult).toHaveBeenCalledWith(summary);

        // A second request with the same input is served from the cache.
        analyzer.request({
            expressions: [expression("x")],
            scope: {},
            min: -1,
            max: 1,
        });
        expect(onResult).toHaveBeenCalledTimes(2);
        expect(FakeWorker.instances).toHaveLength(1);
        analyzer.dispose();
    });

    it("debounces rapid requests", async () => {
        const onResult = vi.fn();
        const analyzer = createFeatureAnalyzer(onResult, 5);
        analyzer.request({ expressions: [expression("x")], scope: {}, min: -1, max: 1 });
        analyzer.request({ expressions: [expression("x^2")], scope: {}, min: -1, max: 1 });
        await wait(30);
        expect(FakeWorker.instances[0]!.posted).toHaveLength(1);
        analyzer.dispose();
    });

    it("falls back to the main thread when the worker fails", async () => {
        const onResult = vi.fn();
        const analyzer = createFeatureAnalyzer(onResult, 1);
        analyzer.request({ expressions: [expression("x^2-4")], scope: {}, min: -10, max: 10 });
        await wait(20);
        FakeWorker.instances[0]!.onerror?.();
        await wait(30);
        expect(onResult).toHaveBeenCalledWith(
            expect.objectContaining({ markers: expect.any(Array) }),
        );

        // The worker is now marked unavailable: no new instance is created.
        analyzer.request({ expressions: [expression("x^3")], scope: {}, min: -10, max: 10 });
        await wait(30);
        expect(FakeWorker.instances).toHaveLength(1);
        analyzer.dispose();
    });

    it("falls back when the worker constructor throws", async () => {
        vi.stubGlobal(
            "Worker",
            class {
                constructor() {
                    throw new Error("workers unavailable");
                }
            },
        );
        const onResult = vi.fn();
        const analyzer = createFeatureAnalyzer(onResult, 1);
        analyzer.request({ expressions: [expression("x^2-4")], scope: {}, min: -10, max: 10 });
        await wait(40);
        expect(onResult).toHaveBeenCalled();
        analyzer.dispose();
    });

    it("falls back when posting fails", async () => {
        const onResult = vi.fn();
        const analyzer = createFeatureAnalyzer(onResult, 1);
        vi.stubGlobal(
            "Worker",
            class extends FakeWorker {
                postMessage(): void {
                    throw new Error("post failed");
                }
            },
        );
        analyzer.request({ expressions: [expression("x")], scope: {}, min: -10, max: 10 });
        await wait(30);
        expect(onResult).toHaveBeenCalled();
        analyzer.dispose();
    });

    it("falls back when no worker exists", async () => {
        vi.stubGlobal("Worker", undefined);
        const onResult = vi.fn();
        const analyzer = createFeatureAnalyzer(onResult, 1);
        analyzer.request({ expressions: [expression("x^2-4")], scope: {}, min: -10, max: 10 });
        await wait(30);
        expect(onResult).toHaveBeenCalledWith(
            expect.objectContaining({ markers: expect.any(Array) }),
        );
        analyzer.dispose();
    });

    it("reports an empty summary when the fallback analysis throws", async () => {
        vi.stubGlobal("Worker", undefined);
        const onResult = vi.fn();
        const analyzer = createFeatureAnalyzer(onResult, 1);
        analyzer.request({
            // A malformed source makes the analyzer throw once it runs.
            expressions: [{ id: "bad", source: {} as unknown as string, color: "", visible: true }],
            scope: {},
            min: -10,
            max: 10,
        });
        await wait(30);
        expect(onResult).toHaveBeenCalledWith(emptySummary());
        analyzer.dispose();
    });

    it("drops a stale fallback result", async () => {
        vi.stubGlobal("Worker", undefined);
        const onResult = vi.fn();
        const analyzer = createFeatureAnalyzer(onResult, 1);
        analyzer.request({ expressions: [expression("x^2-4")], scope: {}, min: -10, max: 10 });
        analyzer.request({ expressions: [expression("x^3-8")], scope: {}, min: -10, max: 10 });
        await wait(40);
        // Only the latest request produces a result.
        expect(onResult).toHaveBeenCalledTimes(1);
        analyzer.dispose();
    });

    it("cancels pending work on dispose", async () => {
        const onResult = vi.fn();
        const analyzer = createFeatureAnalyzer(onResult, 20);
        analyzer.request({ expressions: [expression("x")], scope: {}, min: -1, max: 1 });
        analyzer.dispose();
        await wait(40);
        expect(onResult).not.toHaveBeenCalled();
        expect(FakeWorker.instances).toHaveLength(0);
    });
});
