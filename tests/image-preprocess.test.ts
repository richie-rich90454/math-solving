import { describe, it, expect } from "vitest";
import { preprocessForOcr, type RgbaImage } from "../src/input/imagePreprocess.js";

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
});
