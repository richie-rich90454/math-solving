import { getStroke } from "perfect-freehand";

interface Point {
    x: number;
    y: number;
    pressure: number;
}

interface Stroke {
    points: Point[];
    /** Cached SVG path data; recomputed only when the stroke changes. */
    path: string;
}

const STROKE_OPTIONS = { size: 4, thinning: 0.5, smoothing: 0.5, streamline: 0.5 } as const;
const INK_COLOR = "#00A6A6";
const MAX_HISTORY = 200;

export class InkCanvas {
    #canvas: HTMLCanvasElement;
    #ctx: CanvasRenderingContext2D;
    #svg: SVGSVGElement;
    #drawing = false;
    #points: Point[] = [];
    #lastDrawn: Point | null = null;
    #strokes: Stroke[] = [];
    #redo: Stroke[] = [];
    #frame: number | null = null;
    #pending: Point[] = [];
    #onChange: (() => void) | null = null;

    constructor(container: HTMLElement, width: number, height: number) {
        const wrapper = document.createElement("div");
        wrapper.className = "ink-canvas";

        this.#canvas = document.createElement("canvas");
        this.#canvas.width = width;
        this.#canvas.height = height;
        this.#canvas.className = "ink-canvas__canvas";
        this.#canvas.tabIndex = 0;
        this.#ctx = this.#canvas.getContext("2d")!;

        this.#svg = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "svg",
        ) as unknown as SVGSVGElement;
        this.#svg.setAttribute("class", "ink-canvas__svg");
        this.#svg.setAttribute("width", String(width));
        this.#svg.setAttribute("height", String(height));
        this.#svg.setAttribute("aria-hidden", "true");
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

    onChange(listener: () => void): void {
        this.#onChange = listener;
    }

    clear(): void {
        this.#cancelFrame();
        this.#strokes = [];
        this.#redo = [];
        this.#points = [];
        this.#lastDrawn = null;
        this.#svg.replaceChildren();
        this.#ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height);
        this.#onChange?.();
    }

    undo(): void {
        const stroke = this.#strokes.pop();
        if (!stroke) return;
        this.#redo.push(stroke);
        this.#redrawSvg();
        this.#onChange?.();
    }

    redo(): void {
        const stroke = this.#redo.pop();
        if (!stroke) return;
        this.#strokes.push(stroke);
        this.#redrawSvg();
        this.#onChange?.();
    }

    get canUndo(): boolean {
        return this.#strokes.length > 0;
    }

    get canRedo(): boolean {
        return this.#redo.length > 0;
    }

    getSVGPathData(): string {
        return this.#strokes.map((stroke) => stroke.path).join(" ");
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
        ctx.fillStyle = INK_COLOR;
        for (const stroke of this.#strokes) {
            if (stroke.path) ctx.fill(new Path2D(stroke.path));
        }
        for (const path of Array.from(this.#svg.querySelectorAll("path"))) {
            const d = path.getAttribute("d");
            if (d) ctx.fill(new Path2D(d));
        }
        return out.toDataURL("image/png");
    }

    #onPointerDown = (event: PointerEvent): void => {
        // jsdom has no active pointer, and some pens report an unknown id.
        try {
            this.#canvas.setPointerCapture(event.pointerId);
        } catch {
            // Capture is an enhancement; drawing works without it.
        }
        this.#drawing = true;
        this.#points = [{ x: event.offsetX, y: event.offsetY, pressure: event.pressure || 0.5 }];
        this.#lastDrawn = null;
        this.#pending = [];
        this.#ctx.strokeStyle = INK_COLOR;
        this.#ctx.lineWidth = 3;
        this.#ctx.lineCap = "round";
        this.#ctx.lineJoin = "round";
    };

    #onPointerMove = (event: PointerEvent): void => {
        if (!this.#drawing) return;
        const point = { x: event.offsetX, y: event.offsetY, pressure: event.pressure || 0.5 };
        this.#points.push(point);
        this.#pending.push(point);
        if (this.#frame === null) {
            this.#frame = requestAnimationFrame(this.#flush);
        }
    };

    #flush = (): void => {
        this.#frame = null;
        const pending = this.#pending;
        this.#pending = [];
        if (pending.length === 0) return;
        this.#ctx.beginPath();
        if (this.#lastDrawn) {
            this.#ctx.moveTo(this.#lastDrawn.x, this.#lastDrawn.y);
        } else {
            const first = this.#points[0]!;
            this.#ctx.moveTo(first.x, first.y);
        }
        for (const point of pending) this.#ctx.lineTo(point.x, point.y);
        this.#ctx.stroke();
        this.#lastDrawn = pending[pending.length - 1] ?? null;
    };

    #onPointerUp = (): void => {
        if (!this.#drawing) return;
        this.#drawing = false;
        this.#flushPending();
        if (this.#points.length > 1) {
            this.#strokes.push({ points: [...this.#points], path: outlinePath(this.#points) });
            if (this.#strokes.length > MAX_HISTORY) this.#strokes.shift();
            this.#redo = [];
            this.#redrawSvg();
            this.#onChange?.();
        } else {
            // A tap leaves a single point behind; drop it so isEmpty stays true.
            this.#ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height);
        }
        this.#points = [];
        this.#lastDrawn = null;
    };

    #onPointerCancel = (): void => {
        if (!this.#drawing) return;
        this.#drawing = false;
        this.#cancelFrame();
        this.#points = [];
        this.#lastDrawn = null;
        this.#ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height);
    };

    #flushPending(): void {
        if (this.#frame !== null) {
            cancelAnimationFrame(this.#frame);
            this.#frame = null;
        }
        this.#flush();
    }

    #cancelFrame(): void {
        if (this.#frame !== null) {
            cancelAnimationFrame(this.#frame);
            this.#frame = null;
        }
        this.#pending = [];
    }

    #redrawSvg(): void {
        this.#ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height);
        const fragment = document.createDocumentFragment();
        for (const stroke of this.#strokes) {
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute("d", stroke.path);
            path.setAttribute("fill", "#00A6A680");
            fragment.appendChild(path);
        }
        this.#svg.replaceChildren(fragment);
    }
}

function outlinePath(points: Point[]): string {
    return getSvgPathFromStroke(getStroke(points, STROKE_OPTIONS));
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
        const last = stroke[stroke.length - 1]!;
        const lx = last[0] ?? 0;
        const ly = last[1] ?? 0;
        d += `L ${lx.toFixed(2)} ${ly.toFixed(2)}`;
    }
    return d;
}
