import { useEffect } from "react";
import type { RefObject } from "react";
import { ChartRenderer } from "../../graph/ChartRenderer.js";

export interface BarChartData {
    labels: string[];
    values: number[];
}

export function useChart(
    containerRef: RefObject<HTMLDivElement | null>,
    data: BarChartData | null,
): void {
    useEffect(() => {
        const container = containerRef.current;
        if (!container || !data) return;

        const renderer = new ChartRenderer();
        renderer.renderBar(container, data.labels, data.values, "Answers");
        return () => renderer.destroy();
    }, [containerRef, data]);
}
