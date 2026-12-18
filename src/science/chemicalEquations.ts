import { ELEMENTS } from "./elements.js";
import type { ChemicalElement, ElementBlock, ElementCategory, ElementPhase } from "./elements.js";
import { scienceError, scienceStep } from "./errors.js";
import { computeMolarMass } from "./molarMass.js";
import type { MolarMassResult } from "./molarMass.js";

/* ------------------------------------------------------------------ */
/* Balancing chemical equations                                       */
/* ------------------------------------------------------------------ */

export interface BalancedEquation {
    equation: string;
    reactantCoefficients: number[];
    productCoefficients: number[];
    reactants: string[];
    products: string[];
    balanced: string;
    steps: string[];
}

/** Exact rational with a positive denominator, used for the balance RREF. */
interface Fraction {
    n: number;
    d: number;
}

function frac(n: number, d = 1): Fraction {
    if (d < 0) {
        n = -n;
        d = -d;
    }
    const g = gcdInt(Math.abs(n), d);
    return { n: n / g, d: d / g };
}

const fSub = (a: Fraction, b: Fraction): Fraction => frac(a.n * b.d - b.n * a.d, a.d * b.d);
const fMul = (a: Fraction, b: Fraction): Fraction => frac(a.n * b.n, a.d * b.d);
const fDiv = (a: Fraction, b: Fraction): Fraction => frac(a.n * b.d, a.d * b.n);
const fIsZero = (a: Fraction): boolean => a.n === 0;

function gcdInt(a: number, b: number): number {
    while (b) [a, b] = [b, a % b];
    return a;
}

function lcmInt(a: number, b: number): number {
    return Math.abs((a / gcdInt(a, b)) * b);
}

function speciesCounts(species: string): Map<string, number> {
    const counts = new Map<string, number>();
    for (const component of computeMolarMass(species).components) {
        counts.set(component.symbol, component.count);
    }
    return counts;
}

/**
 * Balances an equation such as "H2 + O2 -> H2O" using the integer null space
 * of the element-by-species matrix (exact fraction Gaussian elimination).
 */
export function balanceEquation(equation: string): BalancedEquation {
    const text = equation.trim();
    const match = /^(.*?)\s*(?:->|=>|=|→)\s*(.*)$/.exec(text);
    if (!match) throw scienceError("science.equation.missingArrow");
    const reactantText = match[1]!.trim();
    const productText = match[2]!.trim();
    const split = (side: string): string[] =>
        side
            .split("+")
            .map((part) => part.trim())
            .filter(Boolean);
    const reactants = split(reactantText);
    const products = split(productText);
    if (reactants.length === 0 || products.length === 0) {
        throw scienceError("science.equation.emptySide");
    }

    const species = [...reactants, ...products];
    const counts = species.map(speciesCounts);
    const elements = [...new Set(counts.flatMap((map) => [...map.keys()]))].sort();

    // Column per species: positive for products, negative for reactants.
    const matrix: Fraction[][] = elements.map((element) =>
        species.map((_, index) => {
            const amount = counts[index]!.get(element) ?? 0;
            return frac(index < reactants.length ? -amount : amount);
        }),
    );

    const cols = species.length;
    const rows = matrix.length;
    const pivotCols: number[] = [];
    let pivotRow = 0;
    for (let col = 0; col < cols && pivotRow < rows; col++) {
        let pivot = pivotRow;
        while (pivot < rows && fIsZero(matrix[pivot]![col]!)) pivot++;
        if (pivot === rows) continue;
        [matrix[pivotRow], matrix[pivot]] = [matrix[pivot]!, matrix[pivotRow]!];
        const pv = matrix[pivotRow]![col]!;
        for (let c = 0; c < cols; c++) matrix[pivotRow]![c] = fDiv(matrix[pivotRow]![c]!, pv);
        for (let r = 0; r < rows; r++) {
            if (r === pivotRow) continue;
            const factor = matrix[r]![col]!;
            if (fIsZero(factor)) continue;
            for (let c = 0; c < cols; c++) {
                matrix[r]![c] = fSub(matrix[r]![c]!, fMul(factor, matrix[pivotRow]![c]!));
            }
        }
        pivotCols.push(col);
        pivotRow++;
    }

    const freeCols = Array.from({ length: cols }, (_, i) => i).filter(
        (i) => !pivotCols.includes(i),
    );
    if (freeCols.length !== 1) {
        throw scienceError(
            freeCols.length === 0
                ? "science.equation.trivial"
                : "science.equation.multipleBalances",
        );
    }
    const free = freeCols[0]!;
    const solution: Fraction[] = new Array<Fraction>(cols).fill(frac(0));
    solution[free] = frac(1);
    for (let i = 0; i < pivotCols.length; i++) {
        const col = pivotCols[i]!;
        solution[col] = frac(-matrix[i]![free]!.n, matrix[i]![free]!.d);
    }

    let denominator = 1;
    for (const value of solution) denominator = lcmInt(denominator, value.d);
    let integers = solution.map((value) => (value.n * denominator) / value.d);
    if (integers.some((value) => value < 0)) integers = integers.map((value) => -value);

    const reactCoeffs = integers.slice(0, reactants.length);
    const prodCoeffs = integers.slice(reactants.length);
    const format = (coefficient: number, name: string): string =>
        coefficient === 1 ? name : `${coefficient} ${name}`;
    const balanced = `${reactants
        .map((name, i) => format(reactCoeffs[i]!, name))
        .join(" + ")} -> ${products.map((name, i) => format(prodCoeffs[i]!, name)).join(" + ")}`;

    const steps: string[] = [scienceStep("science.equation.countElements")];
    for (const element of elements) {
        const left = reactants.reduce(
            (sum, name, i) => sum + (counts[i]!.get(element) ?? 0) * reactCoeffs[i]!,
            0,
        );
        const right = products.reduce(
            (sum, name, i) =>
                sum + (counts[reactants.length + i]!.get(element) ?? 0) * prodCoeffs[i]!,
            0,
        );
        steps.push(`${element}: ${left} = ${right}`);
    }
    steps.push(scienceStep("science.equation.balancedStep", { equation: balanced }));

    return {
        equation: text,
        reactantCoefficients: reactCoeffs,
        productCoefficients: prodCoeffs,
        reactants,
        products,
        balanced,
        steps,
    };
}

/* ------------------------------------------------------------------ */
/* Stoichiometry                                                      */
/* ------------------------------------------------------------------ */

export interface StoichiometryInput {
    /** A species from the equation, by formula. */
    species: string;
    /** Exactly one of moles or mass (grams). */
    moles?: number;
    mass?: number;
}

export interface StoichiometryEntry {
    species: string;
    coefficient: number;
    moles: number;
    mass: number;
}

export interface StoichiometryResult {
    balanced: string;
    given: StoichiometryEntry;
    entries: StoichiometryEntry[];
    steps: string[];
}

/**
 * Scales a balanced equation from one known amount (moles or grams) to every
 * other species, using each species' molar mass.
 */
export function stoichiometry(equation: string, input: StoichiometryInput): StoichiometryResult {
    const balanced = balanceEquation(equation);
    const coefficients = new Map<string, number>();
    balanced.reactants.forEach((name, i) =>
        coefficients.set(name, balanced.reactantCoefficients[i]!),
    );
    balanced.products.forEach((name, i) =>
        coefficients.set(name, balanced.productCoefficients[i]!),
    );
    const coefficient = coefficients.get(input.species);
    if (coefficient === undefined) {
        throw scienceError("science.equation.unknownSpecies", { species: input.species });
    }
    const molarMass = computeMolarMass(input.species).molarMass;
    let givenMoles: number;
    if (input.moles !== undefined && input.mass !== undefined) {
        throw scienceError("science.stoichiometry.bothAmounts");
    } else if (input.moles !== undefined) {
        if (!Number.isFinite(input.moles) || input.moles <= 0) {
            throw scienceError("science.stoichiometry.positiveMoles");
        }
        givenMoles = input.moles;
    } else if (input.mass !== undefined) {
        if (!Number.isFinite(input.mass) || input.mass <= 0) {
            throw scienceError("science.stoichiometry.positiveMass");
        }
        givenMoles = input.mass / molarMass;
    } else {
        throw scienceError("science.stoichiometry.missingAmount");
    }

    const steps = [
        scienceStep("science.equation.balancedStep", { equation: balanced.balanced }),
        scienceStep("science.stoichiometry.given", {
            species: input.species,
            moles: String(givenMoles),
            molarMass: String(molarMass),
        }),
    ];
    const entries: StoichiometryEntry[] = [];
    for (const [name, coeff] of coefficients) {
        const moles = (givenMoles * coeff) / coefficient;
        const mass = moles * computeMolarMass(name).molarMass;
        entries.push({ species: name, coefficient: coeff, moles, mass });
        steps.push(
            scienceStep("science.stoichiometry.entry", {
                species: name,
                moles: String(moles),
                mass: String(mass),
                numerator: String(coeff),
                denominator: String(coefficient),
            }),
        );
    }
    const given = entries.find((entry) => entry.species === input.species)!;
    return { balanced: balanced.balanced, given, entries, steps };
}

/* ------------------------------------------------------------------ */
/* Formula mass lookup                                                */
/* ------------------------------------------------------------------ */

/** Molar mass of a formula string, with a per-element breakdown. */
export function formulaMass(formula: string): MolarMassResult {
    return computeMolarMass(formula);
}

/* ------------------------------------------------------------------ */
/* Periodic trends                                                    */
/* ------------------------------------------------------------------ */

export type ElementSortKey =
    | "number"
    | "name"
    | "atomicMass"
    | "group"
    | "period"
    | "discovered"
    | "category";

export interface ElementFilter {
    category?: ElementCategory;
    phase?: ElementPhase;
    block?: ElementBlock;
    period?: number;
    group?: number;
    minMass?: number;
    maxMass?: number;
}

/** Elements sorted by a property; `descending` reverses the order. */
export function sortElements(
    elements: readonly ChemicalElement[],
    key: ElementSortKey,
    descending = false,
): ChemicalElement[] {
    const compare = (a: ChemicalElement, b: ChemicalElement): number => {
        if (key === "name" || key === "category") return a[key].localeCompare(b[key]);
        if (key === "discovered") {
            // Antiquity (null) sorts first as year 0.
            return (a.discovered ?? 0) - (b.discovered ?? 0);
        }
        return a[key] - b[key];
    };
    const sorted = [...elements].sort(compare);
    return descending ? sorted.reverse() : sorted;
}

/** Elements matching every provided filter criterion. */
export function filterElements(criteria: ElementFilter): ChemicalElement[] {
    return ELEMENTS.filter((element) => {
        if (criteria.category !== undefined && element.category !== criteria.category) return false;
        if (criteria.phase !== undefined && element.phase !== criteria.phase) return false;
        if (criteria.block !== undefined && element.block !== criteria.block) return false;
        if (criteria.period !== undefined && element.period !== criteria.period) return false;
        if (criteria.group !== undefined && element.group !== criteria.group) return false;
        if (criteria.minMass !== undefined && element.atomicMass < criteria.minMass) return false;
        if (criteria.maxMass !== undefined && element.atomicMass > criteria.maxMass) return false;
        return true;
    });
}

/** Every sortable key, handy for building the explorer's dropdown. */
export const ELEMENT_SORT_KEYS: ElementSortKey[] = [
    "number",
    "name",
    "atomicMass",
    "group",
    "period",
    "discovered",
    "category",
];
