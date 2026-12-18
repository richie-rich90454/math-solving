import { useCallback, useEffect, useRef, useState } from "react";
import functionPlotModule, { Chart as ChartClass } from "function-plot";
import type { FunctionPlotOptions, FunctionPlotScale } from "function-plot";
import { buildPlotData } from "../../graph/buildData.js";
import type { BuiltPlot } from "../../graph/buildData.js";
import { createEvaluator, createRegionEvaluator } from "../../graph/evaluate.js";
import { regionPath, shadingPath } from "../../graph/inequality.js";
import { LruCache } from "../../graph/lru.js";
import { traceStore } from "../../graph/traceStore.js";
import type { AreaSpec, PlotConfig, ShadingSpec } from "../../graph/types.js";

export interface TangentPoint {
    y: number;
    slope: number;
}

export type TangentProvider = (x: number) => TangentPoint | null;

const functionPlot =
    typeof functionPlotModule === "function"
        ? functionPlotModule
        : (functionPlotModule as unknown as { default: typeof functionPlotModule }).default;

export interface FunctionPlotState {
    error: string;
    plot: (config: PlotConfig) => void;
}

const FALLBACK_WIDTH = 320;
const FALLBACK_HEIGHT = 420;

type ChartInstance = InstanceType<typeof ChartClass>;

function requestFrame(callback: () => void): number {
    if (typeof requestAnimationFrame === "function") {
        return requestAnimationFrame(callback);
    }
    return window.setTimeout(callback, 16);
}

function cancelFrame(handle: number): void {
    if (typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(handle);
    } else {
        window.clearTimeout(handle);
    }
}

const SVG_NS = "http://www.w3.org/2000/svg";
// About two seconds of retries at 60 fps: function-plot mounts the tip text late.
const TIP_RETRY_LIMIT = 120;

/** Keeps function-plot's coordinate readout inside the plot instead of clipping it. */
function positionTip(chart: ChartInstance, x: number, y: number): boolean {
    const meta = chart.meta as unknown as {
        width: number;
        xScale: FunctionPlotScale;
        yScale: FunctionPlotScale;
    };
    const root = chart.root?.node?.();
    const text =
        root?.querySelector?.(".tip .inner-tip text") ??
        root?.ownerDocument?.querySelector?.(".tip .inner-tip text");
    if (!(text instanceof SVGTextElement) || typeof meta.xScale !== "function") return false;
    const px = meta.xScale(x);
    const py = meta.yScale(y);
    const nearRight = px > meta.width - 120;
    // The tip group is clamped to 20px outside the plot, so the text needs a
    // larger downward offset than the visual margin to stay on screen.
    const nearTop = py < 24;
    text.setAttribute("text-anchor", nearRight ? "end" : "start");
    text.setAttribute("transform", `translate(${nearRight ? -5 : 5},${nearTop ? 26 : -5})`);
    return true;
}

const shadingCache = new LruCache<string, string>(40);

function shadingGeometry(
    spec: ShadingSpec,
    xMin: number,
    xMax: number,
    yMin: number,
    yMax: number,
    projectX: (x: number) => number,
    projectY: (y: number) => number,
    top: number,
    bottom: number,
    columns: number,
    rows: number,
): string {
    const key = JSON.stringify([
        spec.fn,
        spec.orientation,
        spec.less,
        spec.scope,
        xMin,
        xMax,
        yMin,
        yMax,
        columns,
        rows,
        // The pixel mapping is not implied by the domain: columns/rows are
        // clamped, so two canvas sizes can share them while the projection
        // differs. Without these a resized plot reuses stale geometry.
        projectX(xMin),
        projectX(xMax),
        projectY(yMin),
        projectY(yMax),
    ]);
    const cached = shadingCache.get(key);
    if (cached !== undefined) return cached;

    let d: string;
    if (spec.orientation === "none") {
        d = regionPath({
            evaluate: createRegionEvaluator(spec.fn, spec.scope),
            less: spec.less,
            xMin,
            xMax,
            yMin,
            yMax,
            projectX,
            projectY,
            top,
            bottom,
            columns,
            rows,
        });
    } else {
        d = shadingPath({
            evaluate: createEvaluator(spec.fn, "x", spec.scope),
            orientation: spec.orientation,
            xMin,
            xMax,
            projectX,
            projectY,
            top,
            bottom,
            samples: columns,
        });
    }
    shadingCache.set(key, d);
    return d;
}

/**
 * function-plot's interval graph always fills between the curve and y = 0, so
 * the correct half-plane for y < f or y > f is drawn here as an extra clipped
 * layer inside the chart, using the chart's own scales. Geometry is cached by
 * spec + domain + pixel size so panning back and forth never recomputes it.
 */
function renderShading(chart: ChartInstance, specs: ShadingSpec[]): void {
    const content = chart.content?.node?.() as SVGGElement | null | undefined;
    const xScale = chart.meta?.xScale as FunctionPlotScale | undefined;
    const yScale = chart.meta?.yScale as FunctionPlotScale | undefined;
    if (!content || typeof xScale !== "function" || typeof yScale !== "function") return;

    content.querySelector(":scope > .graph-inequality-layer")?.remove();
    if (!specs.length) return;

    const domain = (scale: FunctionPlotScale): [number, number] =>
        scale.domain() as [number, number];
    const [xMin, xMax] = domain(xScale);
    const [yMin, yMax] = domain(yScale);

    const projectX = (x: number): number => xScale(x);
    const projectY = (y: number): number => yScale(y);
    const width = Math.abs(projectX(xMax) - projectX(xMin));
    const height = Math.abs(projectY(yMax) - projectY(yMin));
    // One column/row per device pixel, bounded so a huge canvas stays cheap.
    const columns = Math.min(240, Math.max(40, Math.round(width)));
    const rows = Math.min(240, Math.max(40, Math.round(height)));

    const layer = document.createElementNS(SVG_NS, "g");
    layer.setAttribute("class", "graph-inequality-layer");

    for (const spec of specs) {
        const d = shadingGeometry(
            spec,
            xMin,
            xMax,
            yMin,
            yMax,
            projectX,
            projectY,
            projectY(yMax),
            projectY(yMin),
            columns,
            rows,
        );
        if (!d) continue;
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", d);
        path.setAttribute("fill", spec.color);
        path.setAttribute("fill-opacity", "0.16");
        path.setAttribute("stroke", "none");
        path.setAttribute(
            "data-orientation",
            spec.orientation === "none" ? "region" : spec.orientation,
        );
        layer.appendChild(path);
    }

    if (layer.childNodes.length) content.insertBefore(layer, content.firstChild);
}

/** Fills between the curve and y = 0 over [from, to], clipped to the viewport. */
function renderArea(chart: ChartInstance, spec: AreaSpec | null | undefined): void {
    const content = chart.content?.node?.() as SVGGElement | null | undefined;
    const xScale = chart.meta?.xScale as FunctionPlotScale | undefined;
    const yScale = chart.meta?.yScale as FunctionPlotScale | undefined;
    if (!content || typeof xScale !== "function" || typeof yScale !== "function") return;

    content.querySelector(":scope > .graph-area-layer")?.remove();
    if (!spec) return;

    const [xMin, xMax] = xScale.domain() as [number, number];
    const from = Math.max(xMin, Math.min(spec.from, spec.to));
    const to = Math.min(xMax, Math.max(spec.from, spec.to));
    if (!(to > from)) return;

    const evaluate = createEvaluator(spec.fn, "x", spec.scope);
    const zero = yScale(0);
    const samples = 160;
    // Break at non-finite stretches: connecting across a pole would fill a
    // diagonal band between the two branches.
    const segments: { x: number; y: number }[][] = [];
    let current: { x: number; y: number }[] = [];
    for (let index = 0; index <= samples; index += 1) {
        const x = from + ((to - from) * index) / samples;
        const y = evaluate(x);
        if (!Number.isFinite(y)) {
            if (current.length) segments.push(current);
            current = [];
            continue;
        }
        current.push({ x: xScale(x), y: yScale(y) });
    }
    if (current.length) segments.push(current);

    const usable = segments.filter((segment) => segment.length >= 2);
    if (usable.length === 0) return;

    const layer = document.createElementNS(SVG_NS, "g");
    layer.setAttribute("class", "graph-area-layer");
    for (const segment of usable) {
        const first = segment[0]!;
        const last = segment[segment.length - 1]!;
        const d = `M ${first.x},${zero} L ${segment
            .map((point) => `${point.x},${point.y}`)
            .join(" L ")} L ${last.x},${zero} Z`;
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", d);
        path.setAttribute("fill", spec.color);
        path.setAttribute("fill-opacity", "0.18");
        path.setAttribute("stroke", "none");
        layer.appendChild(path);
    }
    content.insertBefore(layer, content.firstChild);
}

/** Draws the tangent at the traced x, updating the same layer in place. */
function renderTangent(
    chart: ChartInstance,
    provider: TangentProvider | undefined,
    x: number | null,
): void {
    const content = chart.content?.node?.() as SVGGElement | null | undefined;
    const xScale = chart.meta?.xScale as FunctionPlotScale | undefined;
    const yScale = chart.meta?.yScale as FunctionPlotScale | undefined;
    if (!content || typeof xScale !== "function" || typeof yScale !== "function") return;

    content.querySelector(":scope > .graph-tangent-layer")?.remove();
    if (x === null || !provider) return;
    const point = provider(x);
    if (!point || !Number.isFinite(point.y) || !Number.isFinite(point.slope)) return;

    const [xMin, xMax] = xScale.domain() as [number, number];
    const span = xMax - xMin;
    if (!(span > 0)) return;
    const left = Math.max(xMin, x - span / 8);
    const right = Math.min(xMax, x + span / 8);

    const layer = document.createElementNS(SVG_NS, "g");
    layer.setAttribute("class", "graph-tangent-layer");
    const line = document.createElementNS(SVG_NS, "line");
    line.setAttribute("x1", String(xScale(left)));
    line.setAttribute("y1", String(yScale(point.y + point.slope * (left - x))));
    line.setAttribute("x2", String(xScale(right)));
    line.setAttribute("y2", String(yScale(point.y + point.slope * (right - x))));
    line.setAttribute("stroke", "var(--colorBrandForeground1, #0078D4)");
    line.setAttribute("stroke-dasharray", "6 4");
    line.setAttribute("stroke-width", "1.5");
    const dot = document.createElementNS(SVG_NS, "circle");
    dot.setAttribute("cx", String(xScale(x)));
    dot.setAttribute("cy", String(yScale(point.y)));
    dot.setAttribute("r", "3.5");
    dot.setAttribute("fill", "var(--colorBrandForeground1, #0078D4)");
    layer.appendChild(line);
    layer.appendChild(dot);
    content.appendChild(layer);
}

/**
 * Owns the function-plot instance: builds datums from the expression list,
 * throttles redraws to one per animation frame, keeps the same options object
 * so zoom state survives rebuilds, and disposes the chart on unmount.
 */
export function useFunctionPlot(
    containerRef: React.RefObject<HTMLElement | null>,
    onTrace?: (x: number | null) => void,
    onViewChange?: (x: [number, number], y: [number, number]) => void,
    tangent?: TangentProvider,
): FunctionPlotState {
    const [error, setError] = useState("");
    const configRef = useRef<PlotConfig | null>(null);
    const optionsRef = useRef<FunctionPlotOptions | null>(null);
    const chartRef = useRef<ChartInstance | null>(null);
    const frameRef = useRef<number | null>(null);
    const traceFrameRef = useRef<number | null>(null);
    const tipFrameRef = useRef<number | null>(null);
    const pendingTraceRef = useRef<number | null>(null);
    const tangentRef = useRef(tangent);
    const areaRef = useRef<AreaSpec | null>(null);
    const lastSizeRef = useRef({ width: 0, height: 0 });
    const pendingSizeRef = useRef<{ width: number; height: number } | null>(null);
    const lastViewRef = useRef("");
    const builtRef = useRef<BuiltPlot | null>(null);
    const onTraceRef = useRef(onTrace);
    const onViewChangeRef = useRef(onViewChange);
    useEffect(() => {
        onTraceRef.current = onTrace;
        onViewChangeRef.current = onViewChange;
        tangentRef.current = tangent;
    }, [onTrace, onViewChange, tangent]);
    const listenersRef = useRef<{
        chart: ChartInstance;
        afterDraw: () => void;
        tipUpdate: (payload?: unknown) => void;
        mouseMove: (payload?: unknown) => void;
        mouseOut: () => void;
        viewChange: () => void;
    } | null>(null);

    const drawNow = useCallback(
        (config: PlotConfig): void => {
            const container = containerRef.current;
            if (!container) return;

            // Prefer the size the observer reported: drawing at exactly that size
            // makes the chart's own layout match the observed box, so the next
            // notification is a no-op instead of feeding a resize loop.
            const pending = pendingSizeRef.current;
            pendingSizeRef.current = null;
            const width = pending?.width || container.clientWidth || FALLBACK_WIDTH;
            const height = pending?.height || container.clientHeight || FALLBACK_HEIGHT;
            lastSizeRef.current = { width, height };
            const built = buildPlotData(config);
            const xLabel = config.showLabels ? "x" : "";
            const yLabel = config.showLabels ? "y" : "";

            const options: FunctionPlotOptions =
                optionsRef.current ??
                ({
                    target: container,
                    width,
                    height,
                    xAxis: { domain: config.xRange, label: xLabel },
                    yAxis: { domain: config.yRange, label: yLabel },
                    grid: config.showGrid,
                    tip: { xLine: true, yLine: true },
                    data: [],
                } satisfies FunctionPlotOptions);

            const viewKey = `${config.viewRevision}|${config.xRange.join(",")}|${config.yRange.join(",")}`;
            const reapplyView = viewKey !== lastViewRef.current;
            lastViewRef.current = viewKey;

            options.width = width;
            options.height = height;
            options.grid = config.showGrid;
            options.xAxis = {
                ...options.xAxis,
                ...(reapplyView ? { domain: config.xRange } : {}),
                label: xLabel,
            };
            options.yAxis = {
                ...options.yAxis,
                ...(reapplyView ? { domain: config.yRange } : {}),
                label: yLabel,
            };
            options.data = built.data;
            options.annotations = built.annotations;
            builtRef.current = built;

            // Point decimation: one sample per horizontal pixel is plenty.
            for (const datum of options.data) {
                if (
                    datum.graphType === "polyline" &&
                    datum.sampler === "builtIn" &&
                    datum.nSamples === undefined
                ) {
                    datum.nSamples = Math.max(120, Math.round(width));
                }
            }

            optionsRef.current = options;

            try {
                const chart = functionPlot(options) as ChartInstance;
                chartRef.current = chart;
                // function-plot caches the instance per options.id, so the same
                // chart object is reused across redraws. Attach the listeners
                // once, otherwise every redraw piles another one on top.
                const withEvents = chart as unknown as {
                    on: (event: string, listener: (payload?: unknown) => void) => void;
                    removeListener: (event: string, listener: (payload?: unknown) => void) => void;
                };
                if (listenersRef.current?.chart !== chart) {
                    const afterDraw = (): void => {
                        // after:draw also fires on pan/zoom, keeping the shaded
                        // half-plane aligned with the rescaled axes.
                        renderShading(chart, builtRef.current!.shading);
                        renderArea(chart, areaRef.current);
                        renderTangent(chart, tangentRef.current, traceStore.get());
                    };
                    const tipUpdate = (payload?: unknown): void => {
                        const update = payload as { x?: number; y?: number } | undefined;
                        if (typeof update?.x !== "number" || typeof update.y !== "number") return;
                        const { x, y } = update;
                        if (tipFrameRef.current !== null) cancelFrame(tipFrameRef.current);
                        let tries = 0;
                        const apply = (): void => {
                            tipFrameRef.current = null;
                            if (positionTip(chart, x, y)) return;
                            if (++tries >= TIP_RETRY_LIMIT) return;
                            tipFrameRef.current = requestFrame(apply);
                        };
                        tipFrameRef.current = requestFrame(apply);
                    };
                    const mouseMove = (payload?: unknown): void => {
                        const point = payload as { x?: number } | undefined;
                        if (typeof point?.x !== "number") return;
                        // Coalesce pointer moves to one trace update per frame;
                        // the trace store then re-renders only its leaf readout.
                        pendingTraceRef.current = point.x;
                        if (traceFrameRef.current !== null) return;
                        traceFrameRef.current = requestFrame(() => {
                            traceFrameRef.current = null;
                            onTraceRef.current?.(pendingTraceRef.current);
                        });
                    };
                    const mouseOut = (): void => {
                        pendingTraceRef.current = null;
                        if (traceFrameRef.current !== null) {
                            cancelFrame(traceFrameRef.current);
                            traceFrameRef.current = null;
                        }
                        onTraceRef.current?.(null);
                    };
                    const viewChange = (): void => {
                        // Read the chart's own scales so the range fields follow
                        // pan/pinch/scroll instead of drifting out of sync.
                        const xDomain = chart.meta?.xScale?.domain?.() as number[] | undefined;
                        const yDomain = chart.meta?.yScale?.domain?.() as number[] | undefined;
                        const [x0, x1] = xDomain ?? [];
                        const [y0, y1] = yDomain ?? [];
                        if (x0 === undefined || x1 === undefined) return;
                        if (y0 === undefined || y1 === undefined) return;
                        onViewChangeRef.current?.([x0, x1], [y0, y1]);
                    };
                    withEvents.on("after:draw", afterDraw);
                    withEvents.on("tip:update", tipUpdate);
                    withEvents.on("mousemove", mouseMove);
                    withEvents.on("mouseout", mouseOut);
                    withEvents.on("all:zoom", viewChange);
                    listenersRef.current = {
                        chart,
                        afterDraw,
                        tipUpdate,
                        mouseMove,
                        mouseOut,
                        viewChange,
                    };
                }
                renderShading(chart, built.shading);
                areaRef.current = config.area ?? null;
                renderArea(chart, areaRef.current);
                renderTangent(chart, tangentRef.current, traceStore.get());
                setError(built.errors[0] ?? "");
            } catch {
                // The raw library message is English; show a localized generic.
                setError("graph.error.plotFailed");
            }
        },
        [containerRef],
    );

    const schedule = useCallback(
        (config: PlotConfig): void => {
            configRef.current = config;
            if (frameRef.current !== null) return;
            frameRef.current = requestFrame(() => {
                frameRef.current = null;
                drawNow(configRef.current!);
            });
        },
        [drawNow],
    );

    const plot = useCallback(
        (config: PlotConfig): void => {
            schedule(config);
        },
        [schedule],
    );

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const observer = new ResizeObserver((entries) => {
            const entry = entries[0];
            if (!entry) return;
            const { width, height } = entry.contentRect;
            const last = lastSizeRef.current;
            if (Math.abs(width - last.width) < 1 && Math.abs(height - last.height) < 1) return;
            const config = configRef.current;
            if (!config) return;
            // Only hand the size to the next frame: touching the observed node's
            // layout here would make the observer re-notify itself.
            pendingSizeRef.current = { width, height };
            schedule(config);
        });

        observer.observe(container);
        return () => {
            observer.disconnect();
            if (frameRef.current !== null) cancelFrame(frameRef.current);
            frameRef.current = null;
            if (traceFrameRef.current !== null) cancelFrame(traceFrameRef.current);
            traceFrameRef.current = null;
            if (tipFrameRef.current !== null) cancelFrame(tipFrameRef.current);
            tipFrameRef.current = null;

            const listeners = listenersRef.current;
            if (listeners) {
                const events = listeners.chart as unknown as {
                    removeListener: (event: string, listener: (payload?: unknown) => void) => void;
                };
                events.removeListener("after:draw", listeners.afterDraw);
                events.removeListener("tip:update", listeners.tipUpdate);
                events.removeListener("mousemove", listeners.mouseMove);
                events.removeListener("mouseout", listeners.mouseOut);
                events.removeListener("all:zoom", listeners.viewChange);
                listenersRef.current = null;
            }
            builtRef.current = null;

            const options = optionsRef.current;
            chartRef.current?.root?.remove?.();
            chartRef.current = null;
            if (options?.id) {
                const cache = (ChartClass as unknown as { cache: Record<string, ChartInstance> })
                    .cache;
                delete cache[options.id];
            }
            optionsRef.current = null;
            lastViewRef.current = "";
            lastSizeRef.current = { width: 0, height: 0 };
            pendingSizeRef.current = null;
            container.replaceChildren();
        };
    }, [containerRef, schedule]);

    // Redraw the tangent when the trace moves; no React state is involved.
    useEffect(
        () =>
            traceStore.subscribe(() => {
                const chart = chartRef.current;
                if (chart) renderTangent(chart, tangentRef.current, traceStore.get());
            }),
        [],
    );

    return { error, plot };
}
