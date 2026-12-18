import { elementBySymbol } from "./elements.js";
import { ScienceError, type ScienceParams } from "./errors.js";

export interface MolarMassComponent {
    symbol: string;
    name: string;
    count: number;
    /** Total mass of this element in the formula, in g/mol. */
    mass: number;
}

export interface MolarMassResult {
    formula: string;
    molarMass: number;
    components: MolarMassComponent[];
}

export class MolarMassError extends ScienceError {
    constructor(code: string, params?: ScienceParams) {
        super(code, params);
        this.name = "MolarMassError";
    }
}

const isDigit = (char: string): boolean => char >= "0" && char <= "9";
const isLower = (char: string): boolean => char >= "a" && char <= "z";
const isUpper = (char: string): boolean => char >= "A" && char <= "Z";

/**
 * Parses a formula such as H2O, Ca(OH)2 or (NH4)2SO4 and sums the standard
 * atomic masses. Counts default to 1; groups may be nested.
 */
export function computeMolarMass(formula: string): MolarMassResult {
    const text = formula.trim();
    if (!text) throw new MolarMassError("science.molarMass.empty");

    let index = 0;

    const parseCount = (): number => {
        const start = index;
        while (index < text.length && isDigit(text[index]!)) index++;
        if (start === index) return 1;
        const digits = text.slice(start, index);
        const count = Number(digits);
        if (!Number.isInteger(count) || count < 1) {
            throw new MolarMassError("science.molarMass.invalidCount", {
                count: digits,
                formula: text,
            });
        }
        return count;
    };

    const parseGroup = (depth: number): Map<string, number> => {
        const group = new Map<string, number>();
        while (index < text.length) {
            const char = text[index]!;
            if (char === ")") {
                if (depth === 0) {
                    throw new MolarMassError("science.molarMass.unbalanced", { formula: text });
                }
                return group;
            }
            if (char === "(") {
                index++;
                const inner = parseGroup(depth + 1);
                index++;
                const count = parseCount();
                for (const [symbol, amount] of inner) {
                    group.set(symbol, (group.get(symbol) ?? 0) + amount * count);
                }
                continue;
            }
            if (isUpper(char)) {
                const start = index;
                index++;
                while (index < text.length && isLower(text[index]!)) index++;
                const symbol = text.slice(start, index);
                if (!elementBySymbol(symbol)) {
                    throw new MolarMassError("science.molarMass.unknownElement", {
                        symbol,
                        formula: text,
                    });
                }
                const count = parseCount();
                group.set(symbol, (group.get(symbol) ?? 0) + count);
                continue;
            }
            throw new MolarMassError("science.molarMass.unexpected", {
                char,
                formula: text,
            });
        }
        if (depth > 0) throw new MolarMassError("science.molarMass.unbalanced", { formula: text });
        return group;
    };

    const totals = parseGroup(0);
    if (totals.size === 0)
        throw new MolarMassError("science.molarMass.noElements", { formula: text });

    const components: MolarMassComponent[] = [];
    for (const [symbol, count] of totals) {
        const element = elementBySymbol(symbol)!;
        components.push({
            symbol,
            name: element.name,
            count,
            mass: count * element.atomicMass,
        });
    }

    const molarMass = components.reduce((sum, component) => sum + component.mass, 0);
    return { formula: text, molarMass, components };
}
