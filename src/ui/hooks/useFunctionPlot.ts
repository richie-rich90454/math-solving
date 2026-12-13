import { useCallback, useEffect, useRef, useState } from "react";
import functionPlotModule from "function-plot";
import type { FunctionPlotDatum } from "function-plot";
import type { GraphConfig } from "../../types/index.js";

const functionPlot =
    typeof functionPlotModule === "function"
        ? functionPlotModule
        : (functionPlotModule as unknown as { default: typeof functionPlotModule }).default;

export interface FunctionPlotState {
    error: string;
    plot: (config: GraphConfig) => void;
}

const COLORS = ["#00A6A6", "#FF8C00", "#0078D4", "#107C10", "#C42B1C"] as const;

const FALLBACK_WIDTH = 320;
const FALLBACK_HEIGHT = 420;

export function useFunctionPlot(
    containerRef: React.RefObject<HTMLElement | null>,
): FunctionPlotState {
    const [error, setError] = useState("");
    const configRef = useRef<GraphConfig | null>(null);
    const lastSizeRef = useRef({ width: 0, height: 0 });
    const chartRef = useRef<{
        meta?: {
            xScale?: { domain(): number[] };
            yScale?: { domain(): number[] };
        };
    } | null>(null);

    const draw = useCallback(
        (config: GraphConfig): void => {
            const container = containerRef.current;
            if (!container) return;

            const width = Math.max(container.clientWidth, FALLBACK_WIDTH);
            const height = Math.max(container.clientHeight, FALLBACK_HEIGHT);

            container.replaceChildren();
            try {
                chartRef.current = functionPlot({
                    target: container,
                    width,
                    height,
                    xAxis: { domain: config.xRange, label: config.showLabels ? "x" : "" },
                    yAxis: { domain: config.yRange, label: config.showLabels ? "y" : "" },
                    grid: config.showGrid,
                    tip: { xLine: true, yLine: true },
                    data: config.expressions.map((fn, index): FunctionPlotDatum => ({
                        fn,
                        sampler: "builtIn",
                        graphType: "polyline",
                        color: COLORS[index % COLORS.length] ?? COLORS[0],
                    })),
                }) as unknown as typeof chartRef.current;
                setError("");
            } catch (cause) {
                setError(cause instanceof Error ? cause.message : String(cause));
            }
        },
        [containerRef],
    );

    const plot = useCallback(
        (config: GraphConfig): void => {
            configRef.current = config;
            draw(config);
        },
        [draw],
    );

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const observer = new ResizeObserver((entries) => {
            const entry = entries[0];
            const config = configRef.current;
            if (!entry || !config) return;

            const { width, height } = entry.contentRect;
            const last = lastSizeRef.current;
            if (Math.abs(width - last.width) < 1 && Math.abs(height - last.height) < 1) return;

            lastSizeRef.current = { width, height };
            const chart = chartRef.current;
            const xDomain = chart?.meta?.xScale?.domain?.();
            const yDomain = chart?.meta?.yScale?.domain?.();
            const next: GraphConfig =
                xDomain && yDomain && xDomain.length === 2 && yDomain.length === 2
                    ? {
                          ...config,
                          xRange: [xDomain[0]!, xDomain[1]!],
                          yRange: [yDomain[0]!, yDomain[1]!],
                      }
                    : config;
            draw(next);
        });

        observer.observe(container);
        return () => {
            observer.disconnect();
            chartRef.current = null;
            container.replaceChildren();
        };
    }, [containerRef, draw]);

    return { error, plot };
}
