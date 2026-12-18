import { scienceError } from "../science/errors.js";

export interface GeometryResult {
    area?: number;
    perimeter?: number;
    volume?: number;
    surfaceArea?: number;
    slantHeight?: number;
}

const assertPositive = (value: number, name: string): void => {
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
        throw scienceError("science.positiveNumber", { name });
    }
};

export class GeometryCalculator {
    circle(radius: number): GeometryResult {
        assertPositive(radius, "Radius");
        return {
            area: Math.PI * radius * radius,
            perimeter: 2 * Math.PI * radius,
        };
    }

    triangle(a: number, b: number, c: number): GeometryResult {
        assertPositive(a, "Side a");
        assertPositive(b, "Side b");
        assertPositive(c, "Side c");
        if (a + b <= c || a + c <= b || b + c <= a) {
            throw scienceError("science.geometry.triangleInequality");
        }
        const s = (a + b + c) / 2;
        return {
            area: Math.sqrt(s * (s - a) * (s - b) * (s - c)),
            perimeter: a + b + c,
        };
    }

    sphere(radius: number): GeometryResult {
        assertPositive(radius, "Radius");
        return {
            volume: (4 / 3) * Math.PI * radius ** 3,
            surfaceArea: 4 * Math.PI * radius * radius,
        };
    }

    cylinder(radius: number, height: number): GeometryResult {
        assertPositive(radius, "Radius");
        assertPositive(height, "Height");
        return {
            volume: Math.PI * radius * radius * height,
            surfaceArea: 2 * Math.PI * radius * (radius + height),
        };
    }

    cone(radius: number, height: number): GeometryResult {
        assertPositive(radius, "Radius");
        assertPositive(height, "Height");
        const slant = Math.hypot(radius, height);
        return {
            volume: (Math.PI * radius * radius * height) / 3,
            surfaceArea: Math.PI * radius * (radius + slant),
            slantHeight: slant,
        };
    }

    rectangularPrism(length: number, width: number, height: number): GeometryResult {
        assertPositive(length, "Length");
        assertPositive(width, "Width");
        assertPositive(height, "Height");
        return {
            volume: length * width * height,
            surfaceArea: 2 * (length * width + length * height + width * height),
        };
    }

    pyramid(baseLength: number, baseWidth: number, height: number): GeometryResult {
        assertPositive(baseLength, "Base length");
        assertPositive(baseWidth, "Base width");
        assertPositive(height, "Height");
        const halfLength = baseLength / 2;
        const halfWidth = baseWidth / 2;
        const slantLength = Math.hypot(halfWidth, height);
        const slantWidth = Math.hypot(halfLength, height);
        const base = baseLength * baseWidth;
        return {
            volume: (base * height) / 3,
            surfaceArea: base + baseLength * slantLength + baseWidth * slantWidth,
        };
    }
}
