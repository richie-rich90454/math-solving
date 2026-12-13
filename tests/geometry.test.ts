import { describe, it, expect } from "vitest";
import { GeometryCalculator } from "../src/tools/GeometryCalculator.js";

const geo = new GeometryCalculator();

describe("GeometryCalculator", () => {
    it("computes circle area and perimeter", () => {
        const result = geo.circle(2);
        expect(result.area).toBeCloseTo(4 * Math.PI, 8);
        expect(result.perimeter).toBeCloseTo(4 * Math.PI, 8);
    });

    it("computes triangle area with Heron", () => {
        const result = geo.triangle(3, 4, 5);
        expect(result.area).toBeCloseTo(6, 8);
        expect(result.perimeter).toBe(12);
    });

    it("rejects sides that violate the triangle inequality", () => {
        expect(() => geo.triangle(1, 1, 5)).toThrow(/triangle inequality/);
    });

    it("computes sphere volume and surface area", () => {
        const result = geo.sphere(3);
        expect(result.volume).toBeCloseTo(36 * Math.PI, 8);
        expect(result.surfaceArea).toBeCloseTo(36 * Math.PI, 8);
    });

    it("computes cylinder volume and surface area", () => {
        const result = geo.cylinder(2, 5);
        expect(result.volume).toBeCloseTo(20 * Math.PI, 8);
        expect(result.surfaceArea).toBeCloseTo(28 * Math.PI, 8);
    });

    it("computes cone volume, surface area and slant height", () => {
        const result = geo.cone(3, 4);
        expect(result.volume).toBeCloseTo(12 * Math.PI, 8);
        expect(result.slantHeight).toBeCloseTo(5, 8);
        expect(result.surfaceArea).toBeCloseTo(24 * Math.PI, 8);
    });

    it("computes rectangular prism volume and surface area", () => {
        const result = geo.rectangularPrism(2, 3, 4);
        expect(result.volume).toBe(24);
        expect(result.surfaceArea).toBe(52);
    });

    it("computes pyramid volume and surface area", () => {
        const result = geo.pyramid(2, 3, 4);
        expect(result.volume).toBeCloseTo(8, 8);
        expect(result.surfaceArea).toBeCloseTo(
            6 + 2 * Math.hypot(1.5, 4) + 3 * Math.hypot(1, 4),
            8,
        );
    });

    it("rejects non-positive dimensions", () => {
        expect(() => geo.circle(0)).toThrow(/positive/);
        expect(() => geo.cylinder(2, -1)).toThrow(/positive/);
        expect(() => geo.sphere(Number.NaN)).toThrow(/positive/);
    });
});
