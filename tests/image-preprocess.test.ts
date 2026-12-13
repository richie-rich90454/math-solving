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

    it("crops to the ink and scales it up", () => {
        const src = image(40, 40, (x, y) =>
            x >= 10 && x < 14 && y >= 12 && y < 16 ? [0, 0, 0, 255] : [255, 255, 255, 255],
        );
        const out = preprocessForOcr(src, { padding: 2, minHeight: 64 });
        expect(out.height).toBe(64);
        expect(out.width).toBe(64);
        expect(out.data[0]).toBe(255);
        expect([...out.data].some((v) => v === 0)).toBe(true);
    });

    it("treats transparent pixels as background", () => {
        const src = image(20, 20, (x, y) =>
            x >= 5 && x < 10 && y >= 5 && y < 10 ? [0, 0, 0, 255] : [0, 0, 0, 0],
        );
        const out = preprocessForOcr(src, { padding: 0, minHeight: 10 });
        expect(out.width).toBe(10);
        expect(out.height).toBe(10);
    });
});
