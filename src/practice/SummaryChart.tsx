import { useRef } from "react";
import { useChart, type BarChartData } from "../ui/hooks/useChart.js";

/**
 * Leaf component behind `React.lazy`: importing this module is what pulls in
 * Chart.js, so the chart bundle only loads when a summary actually has data.
 */
export default function SummaryChart({
    data,
    label,
}: {
    data: BarChartData;
    label: string;
}): React.ReactElement {
    const containerRef = useRef<HTMLDivElement | null>(null);
    useChart(containerRef, data);
    return (
        <div ref={containerRef} className="practice-chart__canvas" role="img" aria-label={label} />
    );
}
