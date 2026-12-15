import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { preprocessForOcr, type RgbaImage } from "../src/input/imagePreprocess.js";
import { InkCanvas } from "../src/input/InkCanvas.js";

function image(
    width: number,
    height: number,
    paint: (x: number, y: number) => [number, number, number, number],
): RgbaImage {
    const data = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const [r, g, b, a] = paint(x, y);
            const i = (y * width + x) * 4;
            data[i] = r;
            data[i + 1] = g;
            data[i + 2] = b;
            data[i + 3] = a;
        }
    }
    return { data, width, height };
}

describe("preprocessForOcr", () => {
    it("returns a white image when there is no ink", () => {
        const out = preprocessForOcr(image(10, 10, () => [255, 255, 255, 255]));
        expect(out.width).toBe(10);
        expect(out.height).toBe(10);
        expect([...out.data].every((v) => v === 255)).toBe(true);
    });

    it("crops to the ink, scales it, and adds a border", () => {
        const src = image(40, 40, (x, y) =>
            x >= 10 && x < 14 && y >= 12 && y < 16 ? [0, 0, 0, 255] : [255, 255, 255, 255],
        );
        const out = preprocessForOcr(src, { padding: 2, minHeight: 64 });
        // 4px ink + 2px margin each side = 8px, scale is capped at 4
        expect(out.width).toBe(36);
        expect(out.height).toBe(36);
        expect(out.data[0]).toBe(255);
        expect([...out.data].some((v) => v === 0)).toBe(true);
    });

    it("treats transparent pixels as background", () => {
        const src = image(20, 20, (x, y) =>
            x >= 5 && x < 10 && y >= 5 && y < 10 ? [0, 0, 0, 255] : [0, 0, 0, 0],
        );
        const out = preprocessForOcr(src, { padding: 0, minHeight: 10 });
        expect(out.width).toBe(18);
        expect(out.height).toBe(18);
    });

    it("inverts light text on a dark background", () => {
        const src = image(30, 30, (x, y) =>
            x >= 10 && x < 20 && y >= 10 && y < 20 ? [255, 255, 255, 255] : [0, 0, 0, 255],
        );
        const out = preprocessForOcr(src, { padding: 0, minHeight: 20 });
        expect(out.data[0]).toBe(255);
        expect([...out.data].some((v) => v === 0)).toBe(true);
    });

    it("binarizes to black and white only", () => {
        const src = image(20, 20, (x) => (x < 10 ? [40, 40, 40, 255] : [220, 220, 220, 255]));
        const out = preprocessForOcr(src, { padding: 0, minHeight: 20 });
        expect([...out.data].every((v) => v === 0 || v === 255)).toBe(true);
    });

    it("preprocesses a 4000x3000 RGBA image within a generous bound", () => {
        const width = 4000;
        const height = 3000;
        const data = new Uint8ClampedArray(width * height * 4).fill(255);
        for (let y = 1000; y < 1100; y++) {
            for (let x = 1000; x < 1100; x++) {
                const i = (y * width + x) * 4;
                data[i] = 0;
                data[i + 1] = 0;
                data[i + 2] = 0;
                data[i + 3] = 255;
            }
        }
        const start = performance.now();
        const out = preprocessForOcr({ data, width, height });
        const elapsed = performance.now() - start;
        // 100px ink + 2px margin each side = 104px, scale 2, padding 16 each side.
        expect(out.width).toBe(240);
        expect(out.height).toBe(240);
        expect(elapsed).toBeLessThan(5000);
    }, 30000);

    it("handles empty and one-pixel images without crashing", () => {
        const empty = preprocessForOcr(image(0, 0, () => [0, 0, 0, 0]));
        expect(empty.width).toBe(0);
        expect(empty.height).toBe(0);
        expect(empty.data).toHaveLength(0);

        const zeroWidth = preprocessForOcr(image(0, 5, () => [0, 0, 0, 255]));
        expect(zeroWidth.data).toHaveLength(0);

        const single = preprocessForOcr(
            image(1, 1, () => [0, 0, 0, 255]),
            { padding: 0 },
        );
        expect(single.width).toBe(1);
        expect(single.height).toBe(1);
    });

    it("honours padding 0 and the maxScale cap", () => {
        const src = image(10, 60, (x, y) =>
            x >= 4 && x < 6 && y >= 10 && y < 50 ? [0, 0, 0, 255] : [255, 255, 255, 255],
        );
        const capped = preprocessForOcr(src, { padding: 0, minHeight: 1000, maxScale: 2 });
        // 2px wide, 40px tall ink + 2px margin = 6x44, scaled by 2.
        expect(capped.width).toBe(6 * 2);
        expect(capped.height).toBe(44 * 2);

        const unpadded = preprocessForOcr(src, { padding: 0, minHeight: 40, maxScale: 1 });
        expect(unpadded.width).toBe(6);
        expect(unpadded.height).toBe(44);
    });

    it("detects partially transparent ink", () => {
        const src = image(20, 20, (x, y) =>
            x >= 5 && x < 15 && y >= 5 && y < 15 ? [0, 0, 0, 100] : [255, 255, 255, 0],
        );
        const out = preprocessForOcr(src, { padding: 0, minHeight: 20 });
        expect([...out.data].some((v) => v === 0)).toBe(true);
    });

    it("matches the old per-pixel Otsu path on a fixture", () => {
        // Ink reaches the image border after the 2px margin, and minHeight equals
        // the height, so the crop is the whole image at scale 1.
        const width = 16;
        const height = 16;
        const src = image(width, height, (x, y) => {
            const inside = x >= 2 && x <= 13 && y >= 2 && y <= 13;
            if (!inside) return [0, 0, 0, 255];
            const value = 100 + ((x * 7 + y * 13) % 156);
            return [value, value, value, 255];
        });

        const out = preprocessForOcr(src, { padding: 0, minHeight: height, maxScale: 1 });
        expect(out.width).toBe(width);
        expect(out.height).toBe(height);

        // Reference: the pre-refactor path built the histogram from the rounded
        // grayscale values and ran the original Otsu implementation.
        const grays = new Array<number>(width * height);
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const i = (y * width + x) * 4;
                const alpha = src.data[i + 3]! / 255;
                const raw =
                    0.299 * src.data[i]! + 0.587 * src.data[i + 1]! + 0.114 * src.data[i + 2]!;
                grays[y * width + x] = Math.round(255 - (raw * alpha + 255 * (1 - alpha)));
            }
        }
        const cut = referenceOtsu(grays);

        for (let i = 0; i < width * height; i++) {
            const expectedBlack = grays[i]! <= cut;
            expect(out.data[i * 4 + 3]).toBe(255);
            expect(out.data[i * 4]).toBe(expectedBlack ? 0 : 255);
        }
    });
});

function referenceOtsu(values: number[]): number {
    const histogram = new Array<number>(256).fill(0);
    for (const value of values) histogram[value]!++;
    const total = values.length;
    let sum = 0;
    for (let i = 0; i < 256; i++) sum += i * histogram[i]!;

    let sumBackground = 0;
    let weightBackground = 0;
    let best = -1;
    let threshold = 127;
    for (let t = 0; t < 256; t++) {
        weightBackground += histogram[t]!;
        if (weightBackground === 0) continue;
        const weightForeground = total - weightBackground;
        if (weightForeground === 0) break;
        sumBackground += t * histogram[t]!;
        const meanBackground = sumBackground / weightBackground;
        const meanForeground = (sum - sumBackground) / weightForeground;
        const between =
            weightBackground * weightForeground * (meanBackground - meanForeground) ** 2;
        if (between > best) {
            best = between;
            threshold = t;
        }
    }
    return threshold;
}

describe("InkCanvas", () => {
    const context = {
        clearRect: vi.fn(),
        beginPath: vi.fn(),
        moveTo: vi.fn(),
        lineTo: vi.fn(),
        stroke: vi.fn(),
        fill: vi.fn(),
        strokeStyle: "",
        lineWidth: 0,
        lineCap: "",
        lineJoin: "",
        fillStyle: "",
    };
    let container: HTMLDivElement;
    let ink: InkCanvas;

    const canvas = (): HTMLCanvasElement => container.querySelector("canvas")!;
    const pointer = (type: string, x: number, y: number): void => {
        const event = new Event(type);
        Object.assign(event, { offsetX: x, offsetY: y, pressure: 0.5 });
        canvas().dispatchEvent(event);
    };

    beforeEach(() => {
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
            context as unknown as CanvasRenderingContext2D,
        );
        container = document.createElement("div");
        document.body.appendChild(container);
        ink = new InkCanvas(container, 100, 100);
    });

    afterEach(() => {
        container.remove();
        vi.restoreAllMocks();
    });

    it("treats a tap as empty", () => {
        pointer("pointerdown", 10, 10);
        pointer("pointerup", 10, 10);
        expect(ink.isEmpty).toBe(true);
    });

    it("discards a cancelled stroke and stops drawing", () => {
        pointer("pointerdown", 10, 10);
        pointer("pointermove", 20, 20);
        pointer("pointercancel");
        pointer("pointermove", 30, 30);
        pointer("pointerup");
        expect(ink.isEmpty).toBe(true);
        expect(ink.getSVGPathData()).toBe("");
    });

    it("commits a completed stroke", () => {
        pointer("pointerdown", 10, 10);
        pointer("pointermove", 20, 20);
        pointer("pointermove", 30, 30);
        pointer("pointerup");
        expect(ink.isEmpty).toBe(false);
        expect(ink.getSVGPathData()).not.toBe("");
        // The exported path must match what was actually rendered.
        const rendered = [...container.querySelectorAll("path")]
            .map((path) => path.getAttribute("d"))
            .join(" ");
        expect(ink.getSVGPathData()).toBe(rendered);
    });

    it("clears and undoes strokes", () => {
        pointer("pointerdown", 10, 10);
        pointer("pointermove", 20, 20);
        pointer("pointerup");
        ink.undo();
        expect(ink.isEmpty).toBe(true);

        pointer("pointerdown", 10, 10);
        pointer("pointermove", 20, 20);
        pointer("pointerup");
        ink.clear();
        expect(ink.isEmpty).toBe(true);
    });

    it("redoes an undone stroke with its cached outline", () => {
        pointer("pointerdown", 10, 10);
        pointer("pointermove", 20, 20);
        pointer("pointermove", 30, 30);
        pointer("pointerup");
        const path = ink.getSVGPathData();
        expect(path).not.toBe("");

        ink.undo();
        expect(ink.isEmpty).toBe(true);

        ink.redo();
        expect(ink.isEmpty).toBe(false);
        expect(ink.getSVGPathData()).toBe(path);
    });

    it("drops the redo stack once a new stroke is drawn", () => {
        pointer("pointerdown", 10, 10);
        pointer("pointermove", 20, 20);
        pointer("pointerup");
        ink.undo();
        expect(ink.canRedo).toBe(true);

        pointer("pointerdown", 30, 30);
        pointer("pointermove", 40, 40);
        pointer("pointerup");
        expect(ink.canRedo).toBe(false);
    });
});
