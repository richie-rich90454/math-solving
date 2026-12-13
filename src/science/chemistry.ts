import { elementBySymbol } from "./elements.js";
import { computeMolarMass } from "./molarMass.js";

export interface DilutionInput {
    c1?: number | undefined;
    v1?: number | undefined;
    c2?: number | undefined;
    v2?: number | undefined;
}

export interface DilutionResult {
    c1: number;
    v1: number;
    c2: number;
    v2: number;
}

export interface IdealGasInput {
    p?: number | undefined;
    v?: number | undefined;
    n?: number | undefined;
    t?: number | undefined;
}

export interface IdealGasState {
    p: number;
    v: number;
    n: number;
    t: number;
}

export interface ElementShare {
    symbol: string;
    name: string;
    mass: number;
    percent: number;
}

export interface EmpiricalEntry {
    symbol: string;
    mass: number;
}

export interface EmpiricalRatio {
    symbol: string;
    moles: number;
    ratio: number;
}

export interface EmpiricalFormulaResult {
    formula: string;
    multiplier: number;
    ratios: EmpiricalRatio[];
}

/** Molar gas constant in J/(mol·K), so kPa·L and K give J. */
export const GAS_CONSTANT = 8.31446261815324;

function requirePositive(name: string, value: number): number {
    if (!Number.isFinite(value) || value <= 0) {
        throw new Error(`${name} must be a positive number.`);
    }
    return value;
}

/** Solves C1·V1 = C2·V2 for the one value left empty. */
export function solveDilution(input: DilutionInput): DilutionResult {
    const c1 = input.c1 === undefined ? undefined : requirePositive("C1", input.c1);
    const v1 = input.v1 === undefined ? undefined : requirePositive("V1", input.v1);
    const c2 = input.c2 === undefined ? undefined : requirePositive("C2", input.c2);
    const v2 = input.v2 === undefined ? undefined : requirePositive("V2", input.v2);

    const provided = [c1, v1, c2, v2].filter((value) => value !== undefined).length;
    if (provided !== 3) throw new Error("Fill in exactly three of C1, V1, C2, and V2.");

    if (c1 !== undefined && v1 !== undefined && c2 !== undefined) {
        return { c1, v1, c2, v2: (c1 * v1) / c2 };
    }
    if (c1 !== undefined && v1 !== undefined && v2 !== undefined) {
        return { c1, v1, c2: (c1 * v1) / v2, v2 };
    }
    if (c1 !== undefined && c2 !== undefined && v2 !== undefined) {
        return { c1, v1: (c2 * v2) / c1, c2, v2 };
    }
    if (v1 !== undefined && c2 !== undefined && v2 !== undefined) {
        return { c1: (c2 * v2) / v1, v1, c2, v2 };
    }
    throw new Error("Fill in exactly three of C1, V1, C2, and V2.");
}

/** Solves the ideal gas law p·V = n·R·T for the one value left empty. */
export function idealGas(input: IdealGasInput): IdealGasState {
    const p = input.p === undefined ? undefined : requirePositive("Pressure", input.p);
    const v = input.v === undefined ? undefined : requirePositive("Volume", input.v);
    const n = input.n === undefined ? undefined : requirePositive("Amount", input.n);
    const t = input.t === undefined ? undefined : requirePositive("Temperature", input.t);

    const provided = [p, v, n, t].filter((value) => value !== undefined).length;
    if (provided !== 3) {
        throw new Error("Fill in exactly three of pressure, volume, amount, and temperature.");
    }

    if (p === undefined && v !== undefined && n !== undefined && t !== undefined) {
        return { p: (n * GAS_CONSTANT * t) / v, v, n, t };
    }
    if (v === undefined && p !== undefined && n !== undefined && t !== undefined) {
        return { p, v: (n * GAS_CONSTANT * t) / p, n, t };
    }
    if (n === undefined && p !== undefined && v !== undefined && t !== undefined) {
        return { p, v, n: (p * v) / (GAS_CONSTANT * t), t };
    }
    if (t === undefined && p !== undefined && v !== undefined && n !== undefined) {
        return { p, v, n, t: (p * v) / (n * GAS_CONSTANT) };
    }
    throw new Error("Fill in exactly three of pressure, volume, amount, and temperature.");
}

export function phFromHydrogen(concentration: number): number {
    return -Math.log10(requirePositive("Hydrogen ion concentration", concentration));
}

export function pohFromHydroxide(concentration: number): number {
    return -Math.log10(requirePositive("Hydroxide ion concentration", concentration));
}

/** pH + pOH = 14 at 25 °C. */
export function phFromPoh(poh: number): number {
    if (!Number.isFinite(poh)) throw new Error("pOH must be a number.");
    return 14 - poh;
}

export function hydrogenFromPh(ph: number): number {
    if (!Number.isFinite(ph)) throw new Error("pH must be a number.");
    return Math.pow(10, -ph);
}

/** Mass percent of each element in a compound. */
export function percentComposition(formula: string): ElementShare[] {
    const result = computeMolarMass(formula);
    return result.components.map((component) => ({
        symbol: component.symbol,
        name: component.name,
        mass: component.mass,
        percent: (component.mass / result.molarMass) * 100,
    }));
}

/** Smallest whole-number formula from the masses of each element. */
export function empiricalFormula(entries: readonly EmpiricalEntry[]): EmpiricalFormulaResult {
    if (entries.length === 0) throw new Error("Enter at least one element mass.");

    const masses = new Map<string, number>();
    for (const entry of entries) {
        if (!elementBySymbol(entry.symbol)) {
            throw new Error(`Unknown element "${entry.symbol}".`);
        }
        if (!Number.isFinite(entry.mass) || entry.mass <= 0) {
            throw new Error(`Mass of ${entry.symbol} must be a positive number.`);
        }
        masses.set(entry.symbol, (masses.get(entry.symbol) ?? 0) + entry.mass);
    }

    const moles = [...masses].map(([symbol, mass]) => ({
        symbol,
        moles: mass / elementBySymbol(symbol)!.atomicMass,
    }));
    const smallest = Math.min(...moles.map((item) => item.moles));
    const relative = moles.map((item) => item.moles / smallest);

    let multiplier = 0;
    for (let candidate = 1; candidate <= 12; candidate++) {
        if (
            relative.every(
                (value) => Math.abs(value * candidate - Math.round(value * candidate)) < 0.1,
            )
        ) {
            multiplier = candidate;
            break;
        }
    }
    if (multiplier === 0) {
        throw new Error("These masses do not give a simple whole-number ratio.");
    }

    const ratios: EmpiricalRatio[] = moles.map((item, index) => ({
        symbol: item.symbol,
        moles: item.moles,
        ratio: Math.round(relative[index]! * multiplier),
    }));
    const formula = ratios
        .map((item) => `${item.symbol}${item.ratio > 1 ? item.ratio : ""}`)
        .join("");
    return { formula, multiplier, ratios };
}
