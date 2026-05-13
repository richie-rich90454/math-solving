import functionPlot from "function-plot";
import type { GraphConfig } from "../types/index.js";

export class GraphingEngine {
    #container: HTMLElement;

    constructor(container: HTMLElement) {
        this.#container = container;
    }

    plot(config: GraphConfig): void {
        const expressions = config.expressions.length > 0 ? config.expressions : ["x"];
        const colors = ["#00A6A6", "#FF8C00", "#0078D4", "#107C10", "#C42B1C"];

        functionPlot({
            target: this.#container,
            width: Math.max(this.#container.clientWidth, 600),
            height: Math.max(this.#container.clientHeight, 400),
            xAxis: { domain: config.xRange, label: config.showLabels ? "x" : "" },
            yAxis: { domain: config.yRange, label: config.showLabels ? "y" : "" },
            grid: config.showGrid,
            tip: { xLine: true, yLine: true },
            data: expressions.map((fn, i) => ({
                fn,
                sampler: "builtIn",
                graphType: "polyline",
                color: colors[i % colors.length] ?? "#00A6A6",
            })),
        });
    }
}
