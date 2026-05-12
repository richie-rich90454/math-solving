import type { UnitCategory } from "../types/index.js";

const LENGTH: UnitCategory = {
    name: "Length",
    units: [
        { name: "Meter", symbol: "m", toBase: (v) => v, fromBase: (v) => v },
        { name: "Kilometer", symbol: "km", toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
        { name: "Centimeter", symbol: "cm", toBase: (v) => v / 100, fromBase: (v) => v * 100 },
        { name: "Millimeter", symbol: "mm", toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
        { name: "Mile", symbol: "mi", toBase: (v) => v * 1609.34, fromBase: (v) => v / 1609.34 },
        { name: "Foot", symbol: "ft", toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
        { name: "Inch", symbol: "in", toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
    ],
};

const MASS: UnitCategory = {
    name: "Mass",
    units: [
        { name: "Kilogram", symbol: "kg", toBase: (v) => v, fromBase: (v) => v },
        { name: "Gram", symbol: "g", toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
        { name: "Milligram", symbol: "mg", toBase: (v) => v / 1e6, fromBase: (v) => v * 1e6 },
        { name: "Pound", symbol: "lb", toBase: (v) => v * 0.453592, fromBase: (v) => v / 0.453592 },
        {
            name: "Ounce",
            symbol: "oz",
            toBase: (v) => v * 0.0283495,
            fromBase: (v) => v / 0.0283495,
        },
    ],
};

const TEMPERATURE: UnitCategory = {
    name: "Temperature",
    units: [
        { name: "Celsius", symbol: "°C", toBase: (v) => v, fromBase: (v) => v },
        {
            name: "Fahrenheit",
            symbol: "°F",
            toBase: (v) => ((v - 32) * 5) / 9,
            fromBase: (v) => (v * 9) / 5 + 32,
        },
        { name: "Kelvin", symbol: "K", toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    ],
};

const SPEED: UnitCategory = {
    name: "Speed",
    units: [
        { name: "m/s", symbol: "m/s", toBase: (v) => v, fromBase: (v) => v },
        { name: "km/h", symbol: "km/h", toBase: (v) => v / 3.6, fromBase: (v) => v * 3.6 },
        { name: "mph", symbol: "mph", toBase: (v) => v * 0.44704, fromBase: (v) => v / 0.44704 },
        { name: "Knot", symbol: "kn", toBase: (v) => v * 0.514444, fromBase: (v) => v / 0.514444 },
    ],
};

const AREA: UnitCategory = {
    name: "Area",
    units: [
        { name: "m²", symbol: "m²", toBase: (v) => v, fromBase: (v) => v },
        { name: "km²", symbol: "km²", toBase: (v) => v * 1e6, fromBase: (v) => v / 1e6 },
        { name: "cm²", symbol: "cm²", toBase: (v) => v / 10000, fromBase: (v) => v * 10000 },
        { name: "Hectare", symbol: "ha", toBase: (v) => v * 10000, fromBase: (v) => v / 10000 },
        { name: "Acre", symbol: "ac", toBase: (v) => v * 4046.86, fromBase: (v) => v / 4046.86 },
    ],
};

export const UNIT_CATEGORIES: UnitCategory[] = [LENGTH, MASS, TEMPERATURE, SPEED, AREA];

export class UnitConverter {
    convert(category: UnitCategory, fromUnit: string, toUnit: string, value: number): number {
        const from = category.units.find((u) => u.symbol === fromUnit);
        const to = category.units.find((u) => u.symbol === toUnit);
        if (!from || !to) return value;
        return to.fromBase(from.toBase(value));
    }
}
