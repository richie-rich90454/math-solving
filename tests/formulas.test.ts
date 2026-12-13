import { describe, expect, it } from "vitest";
import katex from "katex";
import {
    FORMULAS,
    FORMULA_CATEGORIES,
    formulaSubcategories,
    getFormula,
    latexToPlainText,
    migrateFormulaId,
    searchFormulas,
    splitCondition,
} from "../src/formulas/index.js";

const GREEK_LATEX: Record<string, string[]> = {
    α: ["\\alpha"],
    β: ["\\beta"],
    γ: ["\\gamma"],
    δ: ["\\delta"],
    ε: ["\\varepsilon", "\\epsilon"],
    ζ: ["\\zeta"],
    η: ["\\eta"],
    θ: ["\\theta"],
    ι: ["\\iota"],
    κ: ["\\kappa"],
    λ: ["\\lambda"],
    μ: ["\\mu"],
    ν: ["\\nu"],
    ξ: ["\\xi"],
    π: ["\\pi"],
    ρ: ["\\rho"],
    σ: ["\\sigma"],
    τ: ["\\tau"],
    υ: ["\\upsilon"],
    φ: ["\\phi", "\\varphi"],
    χ: ["\\chi"],
    ψ: ["\\psi"],
    ω: ["\\omega"],
    Γ: ["\\Gamma"],
    Δ: ["\\Delta"],
    Θ: ["\\Theta"],
    Λ: ["\\Lambda"],
    Ξ: ["\\Xi"],
    Π: ["\\Pi"],
    Σ: ["\\Sigma"],
    Φ: ["\\Phi"],
    Ψ: ["\\Psi"],
    Ω: ["\\Omega"],
    ℏ: ["\\hbar"],
    ℓ: ["\\ell"],
};

function escapeRegExp(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function symbolAppears(latex: string, symbol: string): boolean {
    let pattern = "";
    for (const ch of symbol) {
        const commands = GREEK_LATEX[ch];
        pattern += commands ? `(?:${commands.map(escapeRegExp).join("|")})` : escapeRegExp(ch);
    }
    return new RegExp(pattern).test(latex);
}

function normalizeLatex(latex: string): string {
    return latex
        .replace(/\\left|\\right/g, "")
        .replace(/\\[,;:!]|\\quad|\\qquad|\\ |~/g, "")
        .replace(/\s+/g, "")
        .toLowerCase();
}

describe("formula catalog", () => {
    it("contains at least 300 formulas", () => {
        expect(FORMULAS.length).toBeGreaterThanOrEqual(300);
    });

    it("has unique ids", () => {
        const ids = FORMULAS.map((formula) => formula.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it("keeps every id in kebab-case", () => {
        for (const formula of FORMULAS) {
            expect(formula.id, formula.id).toMatch(/^[a-z0-9]+(?:\.[a-z0-9-]+)+$/);
        }
    });

    it("covers every category", () => {
        for (const category of FORMULA_CATEGORIES) {
            expect(
                FORMULAS.some((formula) => formula.category === category),
                category,
            ).toBe(true);
        }
    });

    it("fills every required field", () => {
        for (const formula of FORMULAS) {
            expect(formula.id, formula.id).toMatch(/^[a-z]+\./);
            expect(formula.name.trim().length, formula.id).toBeGreaterThan(0);
            expect(formula.subcategory.trim().length, formula.id).toBeGreaterThan(0);
            expect(formula.latex.trim().length, formula.id).toBeGreaterThan(0);
            expect(formula.description.trim().length, formula.id).toBeGreaterThan(0);
            expect(formula.conditions.trim().length, formula.id).toBeGreaterThan(0);
            expect(formula.source.trim().length, formula.id).toBeGreaterThan(0);
            expect(formula.variables.length, formula.id).toBeGreaterThan(0);
            for (const variable of formula.variables) {
                expect(variable.symbol.trim().length, `${formula.id} symbol`).toBeGreaterThan(0);
                expect(
                    variable.meaning.trim().length,
                    `${formula.id} ${variable.symbol}`,
                ).toBeGreaterThan(0);
                expect(
                    variable.unit.trim().length,
                    `${formula.id} ${variable.symbol}`,
                ).toBeGreaterThan(0);
            }
        }
    });

    it("parses every formula with KaTeX", () => {
        for (const formula of FORMULAS) {
            expect(
                () => katex.renderToString(formula.latex, { throwOnError: true }),
                formula.id,
            ).not.toThrow();
            for (const variant of formula.variants ?? []) {
                expect(
                    () => katex.renderToString(variant.latex, { throwOnError: true }),
                    `${formula.id} variant ${variant.name}`,
                ).not.toThrow();
            }
        }
    });

    it("contains at least 1580 formulas", () => {
        expect(FORMULAS.length).toBeGreaterThanOrEqual(1580);
    });

    it("has no duplicate equations across files", () => {
        const seen = new Map<string, string>();
        const duplicates: string[] = [];
        for (const formula of FORMULAS) {
            const entries: Array<[string, string]> = [[formula.id, formula.latex]];
            for (const variant of formula.variants ?? []) {
                entries.push([`${formula.id} variant ${variant.name}`, variant.latex]);
            }
            for (const [label, latex] of entries) {
                const key = normalizeLatex(latex);
                const existing = seen.get(key);
                if (existing) duplicates.push(`${existing} == ${label}: ${latex}`);
                else seen.set(key, label);
            }
        }
        expect(duplicates).toEqual([]);
    });

    it("mentions every variable symbol in the LaTeX", () => {
        for (const formula of FORMULAS) {
            for (const variable of formula.variables) {
                expect(
                    symbolAppears(formula.latex, variable.symbol),
                    `${formula.id}: ${variable.symbol} missing from ${formula.latex}`,
                ).toBe(true);
            }
        }
    });

    it("declares each variable symbol only once per formula", () => {
        const duplicates: string[] = [];
        for (const formula of FORMULAS) {
            const seen = new Set<string>();
            for (const variable of formula.variables) {
                if (seen.has(variable.symbol)) {
                    duplicates.push(`${formula.id}: ${variable.symbol} (${variable.meaning})`);
                }
                seen.add(variable.symbol);
            }
        }
        expect(duplicates).toEqual([]);
    });

    it("keeps variant names unique and non-empty", () => {
        for (const formula of FORMULAS) {
            const names = new Set<string>();
            for (const variant of formula.variants ?? []) {
                expect(variant.name.trim().length, formula.id).toBeGreaterThan(0);
                expect(names.has(variant.name), `${formula.id}: ${variant.name}`).toBe(false);
                names.add(variant.name);
            }
        }
    });

    it("prefixes ids with their category", () => {
        const prefixes: Record<string, string> = {
            math: "Mathematics",
            phys: "Physics",
            physics: "Physics",
            chem: "Chemistry",
            stats: "Statistics",
            fin: "Finance",
            eng: "Engineering",
            astro: "Astronomy",
        };
        for (const formula of FORMULAS) {
            const prefix = formula.id.split(".")[0] ?? "";
            expect(prefixes[prefix], formula.id).toBe(formula.category);
        }
    });

    it("renders readable plain text for every formula and variant", () => {
        // Command names that must never survive conversion; function names like
        // \sin and \log are allowed to stay as words.
        const leftoverCommands =
            /\b(frac|dfrac|tfrac|sqrt|binom|hbar|ell|mid|lVert|rVert|pmod|bmod|xrightarrow|ddagger|setminus|odot|rightleftharpoons|infty|partial|cdot|ldots|cdots|varepsilon|varphi)\b/;
        for (const formula of FORMULAS) {
            const entries: Array<[string, string]> = [[formula.id, formula.latex]];
            for (const variant of formula.variants ?? []) {
                entries.push([`${formula.id} variant ${variant.name}`, variant.latex]);
            }
            for (const [label, latex] of entries) {
                const plain = latexToPlainText(latex);
                expect(plain.length, label).toBeGreaterThan(0);
                expect(plain, label).not.toContain("\\");
                expect(plain, label).not.toMatch(leftoverCommands);
                expect(plain, label).not.toMatch(/[_^]\(\)/);
            }
        }
    });
});

describe("formula helpers", () => {
    it("returns every formula for an empty or blank query", () => {
        expect(searchFormulas("")).toHaveLength(FORMULAS.length);
        expect(searchFormulas("   ")).toHaveLength(FORMULAS.length);
    });

    it("matches queries case-insensitively", () => {
        const lower = searchFormulas("pythagorean").map((formula) => formula.id);
        const upper = searchFormulas("PYTHAGOREAN").map((formula) => formula.id);
        expect(lower.length).toBeGreaterThan(0);
        expect(upper).toEqual(lower);
    });

    it("matches variable symbols", () => {
        const results = searchFormulas("γ");
        expect(results.some((formula) => formula.variables.some((v) => v.symbol === "γ"))).toBe(
            true,
        );
    });

    it("lists subcategories without duplicates", () => {
        const subcategories = formulaSubcategories("Mathematics");
        expect(subcategories).toContain("Algebra");
        expect(new Set(subcategories).size).toBe(subcategories.length);
    });

    it("looks formulas up by id", () => {
        expect(getFormula("math.algebra.quadratic")?.name).toBe("Quadratic formula");
        expect(getFormula("no.such.formula")).toBeUndefined();
    });

    it("keeps the radiation energy density in energy-density units", () => {
        const formula = getFormula("astro.cosmo.radiation-density");
        expect(formula?.variables.find((variable) => variable.symbol === "ρ")?.unit).toBe("J/m³");
    });

    it("migrates renamed formula ids", () => {
        expect(migrateFormulaId("phys.momentum.circular-L")).toBe("phys.momentum.circular-l");
        expect(migrateFormulaId("math.algebra.quadratic")).toBe("math.algebra.quadratic");
        expect(getFormula("phys.momentum.circular-l")?.name).toBe("Angular momentum in a circle");
    });

    it("uses one canonical damping-coefficient unit in physics and engineering", () => {
        const damping = FORMULAS.filter(
            (formula) => formula.category === "Physics" || formula.category === "Engineering",
        ).flatMap((formula) =>
            formula.variables
                .filter((variable) => variable.meaning === "Damping coefficient")
                .map((variable) => ({ id: formula.id, unit: variable.unit })),
        );
        expect(damping.length).toBeGreaterThan(0);
        for (const entry of damping) expect(entry.unit, entry.id).toBe("N·s/m");
    });
});

describe("splitCondition", () => {
    it("keeps a fully mathematical condition as one math segment", () => {
        expect(splitCondition("a \\neq 0")).toEqual([{ text: "a \\neq 0", math: true }]);
    });

    it("separates prose from a subscripted symbol", () => {
        expect(splitCondition("T_2 is the hot reservoir")).toEqual([
            { text: "T_2", math: true },
            { text: " is the hot reservoir", math: false },
        ]);
    });

    it("handles a mixed condition", () => {
        const segments = splitCondition("a \\neq 0; real roots when b^2 - 4ac \\geq 0");
        const math = segments
            .filter((segment) => segment.math)
            .map((segment) => segment.text)
            .join("");
        const prose = segments
            .filter((segment) => !segment.math)
            .map((segment) => segment.text)
            .join("");
        expect(math).toContain("\\neq");
        expect(math).toContain("b^2");
        expect(math).toContain("\\geq");
        expect(prose).toContain("real roots when");
    });

    it("keeps hyphenated prose whole and out of math", () => {
        expect(splitCondition("Non-relativistic; small amplitude")).toEqual([
            { text: "Non-relativistic; small amplitude", math: false },
        ]);
        expect(splitCondition("Second-order underdamped system")).toEqual([
            { text: "Second-order underdamped system", math: false },
        ]);
    });
});
