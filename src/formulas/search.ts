import type { Formula, FormulaCategory } from "./types.js";

/**
 * Precomputed search data for the formula catalog. Every field is lowercased
 * once and kept separate, so a query still has to match inside a single field
 * exactly like the original per-field substring check (a match may not span
 * two fields).
 */
export interface SearchDocument {
    formula: Formula;
    fields: readonly string[];
}

export interface FormulaIndex {
    /** Catalog order, so pagination and the sheet stay stable. */
    all: readonly Formula[];
    byId: ReadonlyMap<string, Formula>;
    byCategory: ReadonlyMap<FormulaCategory, Formula[]>;
    bySubcategory: ReadonlyMap<string, Formula[]>;
    documents: ReadonlyMap<string, SearchDocument>;
    matches: (formula: Formula, query: string) => boolean;
    search: (query: string) => Formula[];
}

function searchFields(formula: Formula): string[] {
    const fields = [
        formula.name,
        formula.description,
        formula.subcategory,
        formula.category,
        formula.latex,
    ];
    for (const variable of formula.variables) fields.push(variable.symbol, variable.meaning);
    return fields.map((field) => field.toLowerCase());
}

function push<K>(map: Map<K, Formula[]>, key: K, formula: Formula): void {
    const group = map.get(key);
    if (group) group.push(formula);
    else map.set(key, [formula]);
}

export function buildFormulaIndex(formulas: Formula[]): FormulaIndex {
    const byId = new Map<string, Formula>();
    const byCategory = new Map<FormulaCategory, Formula[]>();
    const bySubcategory = new Map<string, Formula[]>();
    const documents = new Map<string, SearchDocument>();

    for (const formula of formulas) {
        byId.set(formula.id, formula);
        push(byCategory, formula.category, formula);
        push(bySubcategory, formula.subcategory, formula);
        documents.set(formula.id, { formula, fields: searchFields(formula) });
    }

    const matches = (formula: Formula, query: string): boolean => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        const fields = documents.get(formula.id)?.fields ?? searchFields(formula);
        return fields.some((field) => field.includes(q));
    };

    const search = (query: string): Formula[] => {
        if (!query.trim()) return [...formulas];
        return formulas.filter((formula) => matches(formula, query));
    };

    return { all: formulas, byId, byCategory, bySubcategory, documents, matches, search };
}

/**
 * Bounded memoization for the expensive LaTeX conversions. The cache is a FIFO
 * of at most `limit` entries, so a long browsing session cannot grow unbounded.
 */
export function memoize<T>(compute: (input: string) => T, limit: number): (input: string) => T {
    const cache = new Map<string, T>();
    return (input: string): T => {
        const cached = cache.get(input);
        if (cached !== undefined) return cached;
        const value = compute(input);
        cache.set(input, value);
        if (cache.size > limit) {
            const oldest = cache.keys().next().value;
            if (oldest !== undefined) cache.delete(oldest);
        }
        return value;
    };
}
