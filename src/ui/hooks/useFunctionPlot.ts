import { useCallback, useEffect, useRef, useState } from "react";
import functionPlotModule, { Chart as ChartClass } from "function-plot";
import type { FunctionPlotOptions, FunctionPlotScale } from "function-plot";
import { buildPlotData } from "../../graph/buildData.js";
import { createEvaluator } from "../../graph/evaluate.js";
import { shadingPath } from "../../graph/inequality.js";
import type { PlotConfig, ShadingSpec } from "../../graph/types.js";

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

/**
 * function-plot's interval graph always fills between the curve and y = 0, so
 * the correct half-plane for y < f or y > f is drawn here as an extra clipped
 * layer inside the chart, using the chart's own scales.
 */
function renderShading(chart: ChartInstance, specs: ShadingSpec[]): void {
    const content = chart.content?.node?.() as SVGGElement | null | undefined;
    const xScale = chart.meta?.xScale as FunctionPlotScale | undefined;
    const yScale = chart.meta?.yScale as FunctionPlotScale | undefined;
    if (!content || typeof xScale !== "function" || typeof yScale !== "function") return;

    content.querySelector(":scope > .graph-inequality-layer")?.remove();
    if (!specs.length) return;

    const domain = (scale: FunctionPlotScale): number[] => scale.domain() as number[];
    const [xMin, xMax] = domain(xScale);
    const [yMin, yMax] = domain(yScale);
    if (xMin === undefined || xMax === undefined || yMin === undefined || yMax === undefined)
        return;

    const projectX = (x: number): number => xScale(x);
    const projectY = (y: number): number => yScale(y);

    const layer = document.createElementNS(SVG_NS, "g");
    layer.setAttribute("class", "graph-inequality-layer");

    for (const spec of specs) {
        const evaluate = createEvaluator(spec.fn, "x", spec.scope);
        const d = shadingPath({
            evaluate,
            orientation: spec.orientation,
            xMin,
            xMax,
            projectX,
            projectY,
            top: projectY(yMax),
            bottom: projectY(yMin),
        });
        if (!d) continue;
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", d);
        path.setAttribute("fill", spec.color);
        path.setAttribute("fill-opacity", "0.16");
        path.setAttribute("stroke", "none");
        path.setAttribute("data-orientation", spec.orientation);
        layer.appendChild(path);
    }

    if (layer.childNodes.length) content.insertBefore(layer, content.firstChild);
}

/**
 * Owns the function-plot instance: builds datums from the expression list,
 * throttles redraws to one per animation frame, keeps the same options object
 * so zoom state survives rebuilds, and disposes the chart on unmount.
 */
export function useFunctionPlot(
    containerRef: React.RefObject<HTMLElement | null>,
): FunctionPlotState {
    const [error, setError] = useState("");
    const configRef = useRef<PlotConfig | null>(null);
    const optionsRef = useRef<FunctionPlotOptions | null>(null);
    const chartRef = useRef<ChartInstance | null>(null);
    const frameRef = useRef<number | null>(null);
    const lastSizeRef = useRef({ width: 0, height: 0 });
    const lastViewRef = useRef("");

    const drawNow = useCallback(
        (config: PlotConfig): void => {
            const container = containerRef.current;
            if (!container) return;

            const width = Math.max(container.clientWidth, FALLBACK_WIDTH);
            const height = Math.max(container.clientHeight, FALLBACK_HEIGHT);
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
            options.annotations = [];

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
                // after:draw also fires on pan/zoom, keeping the shaded
                // half-plane aligned with the rescaled axes.
                (
                    chart as unknown as {
                        on: (event: string, listener: () => void) => void;
                    }
                ).on("after:draw", () => renderShading(chart, built.shading));
                renderShading(chart, built.shading);
                setError(built.errors[0] ?? "");
            } catch (cause) {
                setError(cause instanceof Error ? cause.message : String(cause));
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
                const latest = configRef.current;
                if (latest) drawNow(latest);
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
            lastSizeRef.current = { width, height };
            const config = configRef.current;
            if (config) schedule(config);
        });

        observer.observe(container);
        return () => {
            observer.disconnect();
            if (frameRef.current !== null) cancelFrame(frameRef.current);
            frameRef.current = null;

            const options = optionsRef.current;
            chartRef.current?.root?.remove?.();
            chartRef.current = null;
            if (options?.id) {
                const cache = (ChartClass as unknown as { cache?: Record<string, ChartInstance> })
                    .cache;
                if (cache) delete cache[options.id];
            }
            optionsRef.current = null;
            lastViewRef.current = "";
            container.replaceChildren();
        };
    }, [containerRef, schedule]);

    return { error, plot };
}
