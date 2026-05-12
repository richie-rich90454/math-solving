import functionPlot from "function-plot";
import type { GraphConfig } from "../types/index.js";

export class GraphingEngine {
    #container: HTMLElement;

    constructor(container: HTMLElement) {
        this.#container = container;
    }

    plot(config: GraphConfig): void {
        this.#container.innerHTML = "";
        const expressions = config.expressions.length > 0 ? config.expressions : ["x"];

        functionPlot({
            target: this.#container,
            width: this.#container.clientWidth || 680,
            height: 400,
            grid: config.showGrid,
            xAxis: { domain: config.xRange, label: config.showLabels ? "x" : "" },
            yAxis: { domain: config.yRange, label: config.showLabels ? "y" : "" },
            data: expressions.map((fn, i) => {
                const colors = ["#00A6A6", "#FF8C00", "#0078D4", "#107C10", "#C42B1C"];
                return {
                    fn,
                    graphType: "polyline" as const,
                    color: colors[i % colors.length] ?? "#00A6A6",
                };
            }),
        });
    }
}
