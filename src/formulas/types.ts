export type FormulaCategory =
    | "Mathematics"
    | "Physics"
    | "Chemistry"
    | "Statistics"
    | "Finance"
    | "Engineering"
    | "Astronomy";

export interface FormulaVariable {
    /** Display symbol. Greek letters are checked against their LaTeX command in tests. */
    symbol: string;
    meaning: string;
    /** SI unit, or "dimensionless" / "varies" when the quantity has none. */
    unit: string;
}

export interface FormulaVariant {
    name: string;
    latex: string;
    note?: string;
}

export interface Formula {
    id: string;
    name: string;
    category: FormulaCategory;
    subcategory: string;
    latex: string;
    description: string;
    variables: FormulaVariable[];
    /** Validity conditions, assumptions and domain restrictions. */
    conditions: string;
    variants?: FormulaVariant[];
    source: string;
}

export const v = (symbol: string, meaning: string, unit: string): FormulaVariable => ({
    symbol,
    meaning,
    unit,
});

export function formula(
    category: FormulaCategory,
    id: string,
    name: string,
    subcategory: string,
    latex: string,
    description: string,
    variables: FormulaVariable[],
    conditions: string,
    source: string,
    variants?: FormulaVariant[],
): Formula {
    const entry: Formula = {
        id,
        name,
        category,
        subcategory,
        latex,
        description,
        variables,
        conditions,
        source,
    };
    if (variants && variants.length > 0) entry.variants = variants;
    return entry;
}
