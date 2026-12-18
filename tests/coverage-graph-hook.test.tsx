import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { Chart } from "function-plot";
import type { PlotConfig } from "../src/graph/types.js";
import { traceStore } from "../src/graph/traceStore.js";
import { useFunctionPlot } from "../src/ui/hooks/useFunctionPlot.js";

const makeConfig = (overrides: Partial<PlotConfig> = {}): PlotConfig => ({
    expressions: [{ id: "one", source: "x^2", color: "#00A6A6", visible: true }],
    xRange: [-10, 10],
    yRange: [-10, 10],
    showGrid: true,
    showLabels: true,
    parameters: {},
    markers: [],
    points: [],
    regression: null,
    viewRevision: 0,
    ...overrides,
});

interface ChartLike {
    emit: (event: string, payload?: unknown) => void;
    listeners: (event: string) => Array<(...args: unknown[]) => void>;
    meta: Record<string, unknown>;
    listenerCount: (event: string) => number;
}

const cachedChart = (): ChartLike => Object.values(Chart.cache)[0] as unknown as ChartLike;

const clearChartCache = (): void => {
    for (const key of Object.keys(Chart.cache)) delete Chart.cache[key];
};

const mountContainer = (width = 250, height = 300): HTMLDivElement => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    Object.defineProperty(container, "clientWidth", { value: width, configurable: true });
    Object.defineProperty(container, "clientHeight", { value: height, configurable: true });
    return container;
};

describe("useFunctionPlot lifecycle", () => {
    let frames: FrameRequestCallback[];
    let nextFrameId: number;
    let resizeCallback: ResizeObserverCallback | null;
    let observer: { disconnect: ReturnType<typeof vi.fn> } | null;
    let container: HTMLDivElement;

    const flushFrames = (): void => {
        const pending = frames;
        frames = [];
        for (const frame of pending) frame(0);
    };

    beforeEach(() => {
        frames = [];
        nextFrameId = 1;
        resizeCallback = null;
        observer = null;
        clearChartCache();
        traceStore.reset();

        vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
            frames.push(callback);
            return nextFrameId++;
        });
        vi.stubGlobal("cancelAnimationFrame", vi.fn());
        vi.stubGlobal(
            "ResizeObserver",
            class {
                observe = vi.fn();
                unobserve = vi.fn();
                disconnect = vi.fn();
                constructor(callback: ResizeObserverCallback) {
                    resizeCallback = callback;
                    observer = { disconnect: this.disconnect };
                }
            },
        );
        container = mountContainer();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        container.remove();
        clearChartCache();
        traceStore.reset();
    });

    const draw = async (plot: (config: PlotConfig) => void, config = makeConfig()) => {
        // The first draw creates the chart; the second gives function-plot a
        // chance to build its content group so the overlays can attach to it.
        await act(async () => {
            plot(config);
            flushFrames();
        });
        await act(async () => {
            plot(config);
            flushFrames();
        });
    };

    it("draws once per frame and coalesces rapid plots", async () => {
        const { result } = renderHook(() => useFunctionPlot({ current: container }));

        await act(async () => {
            result.current.plot(
                makeConfig({
                    expressions: [
                        { id: "a", source: "x", color: "#0f0", visible: true },
                        { id: "b", source: "x = y^2", color: "#0f0", visible: true },
                        { id: "c", source: "r = 1", color: "#0f0", visible: true },
                        { id: "d", source: "(cos(t), sin(t))", color: "#0f0", visible: true },
                        { id: "e", source: "x^2 + y^2 = 25", color: "#0f0", visible: true },
                        { id: "f", source: "y < x", color: "#8a8a8a", visible: true },
                        { id: "g", source: "x^2 < 4", color: "#8a8a8a", visible: true },
                        { id: "p", source: "x < 2", color: "#8a8a8a", visible: true },
                    ],
                    markers: [
                        { kind: "vertical-asymptote", x: 1, y: 0, label: "x = 1", color: "#888" },
                        { kind: "horizontal-asymptote", x: 0, y: 1, label: "y = 1", color: "#888" },
                        { kind: "x-intercept", x: 2, y: 0, label: "(2, 0)", color: "#C42B1C" },
                    ],
                    points: [{ x: 1, y: 2 }],
                }),
            );
            result.current.plot(makeConfig());
            flushFrames();
        });

        await waitFor(() => expect(container.querySelector("svg")).toBeTruthy());
        expect(container.querySelectorAll("svg")).toHaveLength(1);
        // function-plot registers its own pointer listeners; ours adds one draw listener.
        expect(cachedChart().listenerCount("after:draw")).toBe(1);

        await act(async () => {
            result.current.plot(
                makeConfig({
                    expressions: [
                        { id: "f", source: "y < x", color: "#8a8a8a", visible: true },
                        { id: "g", source: "x^2 < 4", color: "#8a8a8a", visible: true },
                    ],
                }),
            );
            flushFrames();
        });
        expect(container.querySelector(".graph-inequality-layer")).toBeTruthy();
        expect(
            container.querySelector('.graph-inequality-layer path[data-orientation="region"]'),
        ).toBeTruthy();
        expect(
            container.querySelector('.graph-inequality-layer path[data-orientation="below"]'),
        ).toBeTruthy();

        // A plain plot removes the shading layer again.
        await act(async () => {
            result.current.plot(makeConfig());
            flushFrames();
        });
        expect(container.querySelector(".graph-inequality-layer")).toBeNull();
    });

    it("keeps the chart view when the range and revision are unchanged", async () => {
        const { result } = renderHook(() => useFunctionPlot({ current: container }));
        await draw(result.current.plot);
        const chart = cachedChart();
        const xScale = chart.meta.xScale as { domain: (value?: number[]) => number[] };
        expect(xScale.domain()).toEqual([-10, 10]);

        await act(async () => {
            result.current.plot(makeConfig());
            flushFrames();
        });
        expect(xScale.domain()).toEqual([-10, 10]);

        await act(async () => {
            result.current.plot(makeConfig({ xRange: [-2, 2], viewRevision: 1 }));
            flushFrames();
        });
        expect(xScale.domain()).toEqual([-2, 2]);
    });

    it("reports expression errors and clears them on a valid plot", async () => {
        const { result } = renderHook(() => useFunctionPlot({ current: container }));
        await act(async () => {
            result.current.plot(
                makeConfig({
                    expressions: [{ id: "bad", source: "sin(", color: "#000", visible: true }],
                }),
            );
            flushFrames();
        });
        expect(result.current.error).toBe("graph.error.unbalanced");

        await act(async () => {
            result.current.plot(makeConfig());
            flushFrames();
        });
        expect(result.current.error).toBe("");
    });

    it("reports a localized error when the chart cannot be built", async () => {
        const target = {
            clientWidth: 0,
            clientHeight: 0,
            replaceChildren: vi.fn(),
        } as unknown as HTMLElement;
        const { result } = renderHook(() => useFunctionPlot({ current: target }));
        await act(async () => {
            result.current.plot(makeConfig());
            flushFrames();
        });
        expect(result.current.error).toBe("graph.error.plotFailed");
    });

    it("does nothing without a container", async () => {
        const { result } = renderHook(() => useFunctionPlot({ current: null }));
        await act(async () => {
            result.current.plot(makeConfig());
            flushFrames();
        });
        expect(Object.keys(Chart.cache)).toHaveLength(0);
    });

    it("redraws when the container is resized", async () => {
        const { result } = renderHook(() => useFunctionPlot({ current: container }));
        await draw(result.current.plot);
        expect(resizeCallback).not.toBeNull();
        act(() =>
            resizeCallback?.(
                [{ contentRect: { width: 250, height: 300 } } as ResizeObserverEntry],
                {} as ResizeObserver,
            ),
        );
        act(() => flushFrames());
        frames = [];

        // No entry at all.
        act(() => resizeCallback?.([], {} as ResizeObserver));
        // Same size: ignored.
        act(() =>
            resizeCallback?.(
                [{ contentRect: { width: 250, height: 300 } } as ResizeObserverEntry],
                {} as ResizeObserver,
            ),
        );
        expect(frames).toHaveLength(0);

        Object.defineProperty(container, "clientWidth", { value: 400, configurable: true });
        act(() =>
            resizeCallback?.(
                [{ contentRect: { width: 400, height: 300 } } as ResizeObserverEntry],
                {} as ResizeObserver,
            ),
        );
        expect(frames).toHaveLength(1);
        act(() => flushFrames());
        expect((cachedChart().meta as { width: number }).width).toBe(340);
    });

    it("ignores a resize before the first plot", async () => {
        renderHook(() => useFunctionPlot({ current: container }));
        frames = [];
        act(() =>
            resizeCallback?.(
                [{ contentRect: { width: 100, height: 100 } } as ResizeObserverEntry],
                {} as ResizeObserver,
            ),
        );
        expect(frames).toHaveLength(0);
    });

    it("keeps listener work in one frame and follows the trace", async () => {
        const onTrace = vi.fn();
        const onViewChange = vi.fn();
        const { result } = renderHook(() =>
            useFunctionPlot({ current: container }, onTrace, onViewChange),
        );
        await draw(result.current.plot);
        const chart = cachedChart();

        act(() => chart.emit("mousemove", { x: 2 }));
        act(() => chart.emit("mousemove", { x: 3 }));
        expect(frames).toHaveLength(1);
        act(() => flushFrames());
        expect(onTrace).toHaveBeenCalledWith(3);

        act(() => chart.emit("mousemove", {}));
        act(() => chart.emit("mousemove", { x: 4 }));
        act(() => chart.emit("mouseout"));
        expect(onTrace).toHaveBeenLastCalledWith(null);
        expect(cancelAnimationFrame).toHaveBeenCalled();
        frames = [];

        const zoomListeners = chart.listeners("all:zoom");
        act(() => zoomListeners[zoomListeners.length - 1]!());
        expect(onViewChange).toHaveBeenCalledWith([-10, 10], [-10, 10]);
    });

    it("ignores a view change without scales", async () => {
        const onViewChange = vi.fn();
        const { result } = renderHook(() =>
            useFunctionPlot({ current: container }, undefined, onViewChange),
        );
        await draw(result.current.plot);
        const chart = cachedChart();
        const xScale = chart.meta.xScale;
        const yScale = chart.meta.yScale;
        const zoomListener = chart.listeners("all:zoom").at(-1)!;

        chart.meta.xScale = {};
        act(() => zoomListener());
        chart.meta.xScale = xScale;
        chart.meta.yScale = {};
        act(() => zoomListener());
        chart.meta.yScale = yScale;
        expect(onViewChange).not.toHaveBeenCalled();
    });

    it("skips axis labels when asked", async () => {
        const { result } = renderHook(() => useFunctionPlot({ current: container }));
        await draw(result.current.plot, makeConfig({ showLabels: false }));
    });

    it("positions the tip inside the plot", async () => {
        // jsdom does not implement SVGTextElement; SVGElement is what it creates.
        vi.stubGlobal("SVGTextElement", SVGElement);
        const { result, unmount } = renderHook(() => useFunctionPlot({ current: container }));
        await draw(result.current.plot);
        const chart = cachedChart();
        const text = container.querySelector(".tip .inner-tip text")!;
        expect(text).toBeTruthy();
        const tipListener = chart.listeners("tip:update").at(-1)!;
        const settle = async (): Promise<void> => {
            for (let index = 0; index < 121; index++) {
                flushFrames();
                await act(async () => {
                    await Promise.resolve();
                });
            }
        };

        // A second move in the same frame cancels the pending one.
        act(() => tipListener({ x: -3, y: 0 }));
        act(() => tipListener({ x: -3, y: 0 }));
        await settle();
        expect(text.getAttribute("text-anchor")).toBe("start");
        expect(text.getAttribute("transform")).toBe("translate(5,-5)");

        act(() => tipListener({ x: 10, y: 10 }));
        await settle();
        expect(text.getAttribute("text-anchor")).toBe("end");
        expect(text.getAttribute("transform")).toBe("translate(-5,26)");

        // The readout can live outside the chart root; it is still found.
        document.body.appendChild(text);
        act(() => tipListener({ x: 10, y: 10 }));
        await settle();
        expect(text.getAttribute("text-anchor")).toBe("end");
        container.appendChild(text);

        // Non-numeric payloads are ignored.
        act(() => tipListener({}));
        act(() => tipListener(undefined));
        expect(text.getAttribute("text-anchor")).toBe("end");

        const { xScale } = chart.meta;
        chart.meta.xScale = {};
        act(() => tipListener({ x: 1, y: 1 }));
        await settle();
        chart.meta.xScale = xScale;

        // Without the tip text the clamp retries for a while, then gives up.
        text.remove();
        act(() => tipListener({ x: 1, y: 1 }));
        await settle();

        // A pending retry is cancelled on unmount.
        act(() => tipListener({ x: 1, y: 1 }));
        unmount();
    });

    it("renders shaded areas, skipping non-finite samples", async () => {
        const { result } = renderHook(() => useFunctionPlot({ current: container }));
        await draw(
            result.current.plot,
            makeConfig({ area: { fn: "1/x", from: -1, to: 1, color: "#00A6A6", scope: {} } }),
        );
        expect(container.querySelector(".graph-area-layer path")).toBeTruthy();

        await act(async () => {
            result.current.plot(
                makeConfig({
                    area: { fn: "sqrt(x)", from: -10, to: -1, color: "#00A6A6", scope: {} },
                }),
            );
            flushFrames();
        });
        expect(container.querySelector(".graph-area-layer")).toBeNull();

        await act(async () => {
            result.current.plot(
                makeConfig({ area: { fn: "x^2", from: 1, to: 1, color: "#00A6A6", scope: {} } }),
            );
            flushFrames();
        });
        expect(container.querySelector(".graph-area-layer")).toBeNull();

        // Dropping the area removes the layer.
        await act(async () => {
            result.current.plot(makeConfig());
            flushFrames();
        });
        expect(container.querySelector(".graph-area-layer")).toBeNull();
    });

    it("draws the tangent at the traced x", async () => {
        const tangent = (x: number) => {
            if (x === 1) return null;
            if (x === 2) return { y: Number.NaN, slope: 0 };
            if (x === 3) return { y: 0, slope: Number.NaN };
            return { y: x * x, slope: 2 * x };
        };
        const { result } = renderHook(() =>
            useFunctionPlot({ current: container }, undefined, undefined, tangent),
        );
        await draw(result.current.plot);
        expect(container.querySelector(".graph-tangent-layer")).toBeNull();

        act(() => traceStore.set(4));
        expect(container.querySelector(".graph-tangent-layer")).toBeTruthy();
        expect(container.querySelector(".graph-tangent-layer circle")).toBeTruthy();

        act(() => traceStore.set(null));
        expect(container.querySelector(".graph-tangent-layer")).toBeNull();

        act(() => traceStore.set(1));
        expect(container.querySelector(".graph-tangent-layer")).toBeNull();
        act(() => traceStore.set(2));
        expect(container.querySelector(".graph-tangent-layer")).toBeNull();
        act(() => traceStore.set(3));
        expect(container.querySelector(".graph-tangent-layer")).toBeNull();
    });

    it("cleans up listeners, frames, chart cache and container", async () => {
        const { result, unmount } = renderHook(() => useFunctionPlot({ current: container }));
        await draw(result.current.plot);
        expect(Object.keys(Chart.cache)).toHaveLength(1);
        unmount();
        expect(observer?.disconnect).toHaveBeenCalled();
        expect(Object.keys(Chart.cache)).toHaveLength(0);
        expect(container.childNodes).toHaveLength(0);

        // Nothing to cancel or delete when no chart was ever drawn.
        const second = mountContainer();
        const empty = renderHook(() => useFunctionPlot({ current: second }));
        empty.unmount();
        expect(second.childNodes).toHaveLength(0);
        second.remove();
    });

    it("cancels a pending frame on unmount", () => {
        const { result, unmount } = renderHook(() => useFunctionPlot({ current: container }));
        act(() => result.current.plot(makeConfig()));
        expect(frames).toHaveLength(1);
        unmount();
        expect(cancelAnimationFrame).toHaveBeenCalled();
    });

    it("cancels a pending trace frame on unmount and handles a bare mouseout", async () => {
        const { result, unmount } = renderHook(() => useFunctionPlot({ current: container }));
        await draw(result.current.plot);
        const chart = cachedChart();
        act(() => chart.emit("mouseout"));
        act(() => chart.emit("mousemove", { x: 1 }));
        expect(frames).toHaveLength(1);
        unmount();
        expect(cancelAnimationFrame).toHaveBeenCalled();
    });

    it("ignores a trace update before the chart exists", () => {
        renderHook(() => useFunctionPlot({ current: container }));
        expect(() => act(() => traceStore.set(1))).not.toThrow();
    });

    it("works without requestAnimationFrame", async () => {
        vi.stubGlobal("requestAnimationFrame", undefined);
        vi.stubGlobal("cancelAnimationFrame", undefined);
        const { result } = renderHook(() => useFunctionPlot({ current: container }));
        await act(async () => {
            result.current.plot(makeConfig());
        });
        await waitFor(() => expect(container.querySelector("svg")).toBeTruthy());
    });

    it("cancels the timeout fallback on unmount", () => {
        vi.stubGlobal("requestAnimationFrame", undefined);
        vi.stubGlobal("cancelAnimationFrame", undefined);
        const clearSpy = vi.spyOn(window, "clearTimeout");
        const { result, unmount } = renderHook(() => useFunctionPlot({ current: container }));
        act(() => result.current.plot(makeConfig()));
        unmount();
        expect(clearSpy).toHaveBeenCalled();
        clearSpy.mockRestore();
    });

    it("skips shading and tangents on an empty x domain", async () => {
        const tangent = () => ({ y: 0, slope: 1 });
        const { result } = renderHook(() =>
            useFunctionPlot({ current: container }, undefined, undefined, tangent),
        );
        await draw(
            result.current.plot,
            makeConfig({
                xRange: [0, 0],
                expressions: [
                    { id: "f", source: "y < x", color: "#888", visible: true },
                    { id: "g", source: "x^2 < 4", color: "#888", visible: true },
                ],
            }),
        );
        act(() => traceStore.set(1));
        expect(container.querySelector(".graph-inequality-layer")).toBeNull();
        expect(container.querySelector(".graph-tangent-layer")).toBeNull();
    });

    it("falls back to the container height", async () => {
        const short = mountContainer(250, 0);
        const { result } = renderHook(() => useFunctionPlot({ current: short }));
        await draw(result.current.plot);
        expect(short.querySelector("svg")?.getAttribute("height")).toBe("420");
        short.remove();
    });
});
