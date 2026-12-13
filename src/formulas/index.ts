import type { Formula, FormulaCategory } from "./types.js";
import { MATH_FORMULAS } from "./math.js";
import { PHYSICS_FORMULAS } from "./physics.js";
import { CHEMISTRY_FORMULAS } from "./chemistry.js";
import { STATISTICS_FORMULAS } from "./statistics.js";
import { FINANCE_FORMULAS } from "./finance.js";
import { ENGINEERING_FORMULAS } from "./engineering.js";
import { ASTRONOMY_FORMULAS } from "./astronomy.js";

export type { Formula, FormulaCategory, FormulaVariable, FormulaVariant } from "./types.js";

export const FORMULAS: Formula[] = [
    ...MATH_FORMULAS,
    ...PHYSICS_FORMULAS,
    ...CHEMISTRY_FORMULAS,
    ...STATISTICS_FORMULAS,
    ...FINANCE_FORMULAS,
    ...ENGINEERING_FORMULAS,
    ...ASTRONOMY_FORMULAS,
];

export const FORMULA_CATEGORIES: FormulaCategory[] = [
    "Mathematics",
    "Physics",
    "Chemistry",
    "Statistics",
    "Finance",
    "Engineering",
    "Astronomy",
];

export function formulasByCategory(category: FormulaCategory): Formula[] {
    return FORMULAS.filter((formula) => formula.category === category);
}

export function formulaSubcategories(category: FormulaCategory): string[] {
    const seen = new Set<string>();
    for (const formula of formulasByCategory(category)) seen.add(formula.subcategory);
    return [...seen];
}

export function matchesFormulaQuery(formula: Formula, query: string): boolean {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
        formula.name.toLowerCase().includes(q) ||
        formula.description.toLowerCase().includes(q) ||
        formula.subcategory.toLowerCase().includes(q) ||
        formula.category.toLowerCase().includes(q) ||
        formula.latex.toLowerCase().includes(q) ||
        formula.variables.some(
            (variable) =>
                variable.symbol.toLowerCase().includes(q) ||
                variable.meaning.toLowerCase().includes(q),
        )
    );
}

export function searchFormulas(query: string): Formula[] {
    return FORMULAS.filter((formula) => matchesFormulaQuery(formula, query));
}

export function getFormula(id: string): Formula | undefined {
    return FORMULAS.find((formula) => formula.id === id);
}
