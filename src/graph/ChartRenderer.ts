import { Chart, registerables } from "chart.js";

Chart.register(...registerables);

export class ChartRenderer {
    #canvas: HTMLCanvasElement | null = null;
    #chart: Chart | null = null;

    renderBar(container: HTMLElement, labels: string[], data: number[], title: string): void {
        const c = this.#createCanvas(container);
        this.#chart = new Chart(c, {
            type: "bar",
            data: {
                labels,
                datasets: [
                    {
                        label: title,
                        data,
                        backgroundColor: "#00A6A680",
                        borderColor: "#00A6A6",
                        borderWidth: 1,
                    },
                ],
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } },
            },
        });
    }

    renderLine(
        container: HTMLElement,
        labels: string[],
        datasets: { label: string; data: number[] }[],
    ): void {
        const c = this.#createCanvas(container);
        const colors = ["#00A6A6", "#FF8C00", "#0078D4", "#107C10", "#C42B1C"];
        this.#chart = new Chart(c, {
            type: "line",
            data: {
                labels,
                datasets: datasets.map((ds, i) => ({
                    ...ds,
                    borderColor: colors[i % colors.length],
                    backgroundColor: "transparent",
                    tension: 0.3,
                })),
            },
            options: { responsive: true },
        });
    }

    renderPie(container: HTMLElement, labels: string[], data: number[]): void {
        const c = this.#createCanvas(container);
        this.#chart = new Chart(c, {
            type: "pie",
            data: {
                labels,
                datasets: [
                    {
                        data,
                        backgroundColor: [
                            "#00A6A6",
                            "#FF8C00",
                            "#0078D4",
                            "#107C10",
                            "#C42B1C",
                            "#8a8a8a",
                        ],
                    },
                ],
            },
            options: { responsive: true },
        });
    }

    destroy(): void {
        this.#chart?.destroy();
        this.#canvas?.remove();
    }

    #createCanvas(container: HTMLElement): HTMLCanvasElement {
        this.destroy();
        this.#canvas = document.createElement("canvas");
        container.appendChild(this.#canvas);
        return this.#canvas;
    }
}
