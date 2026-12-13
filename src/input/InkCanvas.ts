import { getStroke } from "perfect-freehand";

interface Stroke {
    points: { x: number; y: number; pressure: number }[];
}

const STROKE_OPTIONS = { size: 4, thinning: 0.5, smoothing: 0.5, streamline: 0.5 } as const;

export class InkCanvas {
    #canvas: HTMLCanvasElement;
    #ctx: CanvasRenderingContext2D;
    #svg: SVGSVGElement;
    #drawing = false;
    #points: { x: number; y: number; pressure: number }[] = [];
    #strokes: Stroke[] = [];

    constructor(container: HTMLElement, width: number, height: number) {
        const wrapper = document.createElement("div");
        wrapper.className = "ink-canvas";

        this.#canvas = document.createElement("canvas");
        this.#canvas.width = width;
        this.#canvas.height = height;
        this.#canvas.className = "ink-canvas__canvas";
        this.#ctx = this.#canvas.getContext("2d")!;

        this.#svg = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "svg",
        ) as unknown as SVGSVGElement;
        this.#svg.setAttribute("class", "ink-canvas__svg");
        this.#svg.setAttribute("width", String(width));
        this.#svg.setAttribute("height", String(height));
        this.#svg.style.position = "absolute";
        this.#svg.style.top = "0";
        this.#svg.style.left = "0";
        this.#svg.style.pointerEvents = "none";

        wrapper.style.position = "relative";
        wrapper.style.display = "inline-block";
        wrapper.appendChild(this.#canvas);
        wrapper.appendChild(this.#svg);
        container.appendChild(wrapper);

        this.#canvas.addEventListener("pointerdown", this.#onPointerDown);
        this.#canvas.addEventListener("pointermove", this.#onPointerMove);
        this.#canvas.addEventListener("pointerup", this.#onPointerUp);
        this.#canvas.addEventListener("pointercancel", this.#onPointerCancel);
        this.#canvas.addEventListener("pointerleave", this.#onPointerUp);
    }

    clear(): void {
        this.#strokes = [];
        this.#svg.innerHTML = "";
        this.#ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height);
    }

    undo(): void {
        this.#strokes.pop();
        this.#redrawSvg();
    }

    getSVGPathData(): string {
        if (this.#strokes.length === 0) return "";
        const paths = this.#strokes.map((s) =>
            getSvgPathFromStroke(getStroke(s.points, STROKE_OPTIONS)),
        );
        return paths.join(" ");
    }

    get isEmpty(): boolean {
        return this.#strokes.length === 0 && this.#points.length === 0;
    }

    toDataURL(): string {
        const out = document.createElement("canvas");
        out.width = this.#canvas.width;
        out.height = this.#canvas.height;
        const ctx = out.getContext("2d")!;
        ctx.drawImage(this.#canvas, 0, 0);
        ctx.fillStyle = "#00A6A6";
        for (const path of Array.from(this.#svg.querySelectorAll("path"))) {
            const d = path.getAttribute("d");
            if (d) ctx.fill(new Path2D(d));
        }
        return out.toDataURL("image/png");
    }

    #onPointerDown = (e: PointerEvent): void => {
        this.#drawing = true;
        this.#points = [{ x: e.offsetX, y: e.offsetY, pressure: e.pressure || 0.5 }];
    };

    #onPointerMove = (e: PointerEvent): void => {
        if (!this.#drawing) return;
        this.#points.push({ x: e.offsetX, y: e.offsetY, pressure: e.pressure || 0.5 });
        this.#drawTemporary();
    };

    #onPointerUp = (): void => {
        if (!this.#drawing) return;
        this.#drawing = false;
        if (this.#points.length > 1) {
            this.#strokes.push({ points: [...this.#points] });
            this.#redrawSvg();
        } else {
            // A tap leaves a single point behind; drop it so isEmpty stays true
            // and the temporary canvas is cleared.
            this.#ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height);
        }
        this.#points = [];
    };

    #onPointerCancel = (): void => {
        if (!this.#drawing) return;
        this.#drawing = false;
        this.#points = [];
        this.#redrawSvg();
    };

    #drawTemporary(): void {
        this.#ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height);
        if (this.#points.length < 2) return;
        this.#ctx.strokeStyle = "#00A6A6";
        this.#ctx.lineWidth = 3;
        this.#ctx.lineCap = "round";
        this.#ctx.lineJoin = "round";
        this.#ctx.beginPath();
        this.#ctx.moveTo(this.#points[0]!.x, this.#points[0]!.y);
        for (let i = 1; i < this.#points.length; i++) {
            this.#ctx.lineTo(this.#points[i]!.x, this.#points[i]!.y);
        }
        this.#ctx.stroke();
    }

    #redrawSvg(): void {
        this.#ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height);
        this.#svg.innerHTML = "";
        for (const stroke of this.#strokes) {
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            const outlinePoints = getStroke(stroke.points, STROKE_OPTIONS);
            const d = getSvgPathFromStroke(outlinePoints);
            path.setAttribute("d", d);
            path.setAttribute("fill", "#00A6A680");
            this.#svg.appendChild(path);
        }
    }
}

function getSvgPathFromStroke(stroke: number[][]): string {
    if (stroke.length === 0) return "";
    const [firstX, firstY] = stroke[0]!;
    let d = `M ${firstX!.toFixed(2)} ${firstY!.toFixed(2)} `;
    for (let i = 1; i < stroke.length - 1; i++) {
        const [px, py] = stroke[i]!;
        if (!px || !py) continue;
        const [nx, ny] = stroke[i + 1]!;
        if (!nx || !ny) continue;
        const mx = (px + nx) / 2;
        const my = (py + ny) / 2;
        d += `Q ${px!.toFixed(2)} ${py!.toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)} `;
    }
    if (stroke.length > 1) {
        const [lx, ly] = stroke[stroke.length - 1]!;
        d += `L ${lx!.toFixed(2)} ${ly!.toFixed(2)}`;
    }
    return d;
}
