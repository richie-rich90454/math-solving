import { useCallback, useEffect, useRef, useState } from "react";
import functionPlotModule, { Chart as ChartClass } from "function-plot";
import type { FunctionPlotOptions } from "function-plot";
import { buildPlotData } from "../../graph/buildData.js";
import type { PlotConfig } from "../../graph/types.js";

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
                chartRef.current = functionPlot(options) as ChartInstance;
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
