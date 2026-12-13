import { describe, expect, it } from "vitest";
import katex from "katex";
import { FORMULAS, FORMULA_CATEGORIES } from "../src/formulas/index.js";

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
};

function symbolAppears(latex: string, symbol: string): boolean {
    if (symbol.length > 1) return latex.includes(symbol);
    const commands = GREEK_LATEX[symbol];
    if (commands) return commands.some((command) => latex.includes(command));
    return latex.includes(symbol);
}

describe("formula catalog", () => {
    it("contains at least 300 formulas", () => {
        expect(FORMULAS.length).toBeGreaterThanOrEqual(300);
    });

    it("has unique ids", () => {
        const ids = FORMULAS.map((formula) => formula.id);
        expect(new Set(ids).size).toBe(ids.length);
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
            expect(formula.name.length, formula.id).toBeGreaterThan(0);
            expect(formula.subcategory.length, formula.id).toBeGreaterThan(0);
            expect(formula.latex.trim().length, formula.id).toBeGreaterThan(0);
            expect(formula.description.length, formula.id).toBeGreaterThan(0);
            expect(formula.conditions.length, formula.id).toBeGreaterThan(0);
            expect(formula.source.length, formula.id).toBeGreaterThan(0);
            expect(formula.variables.length, formula.id).toBeGreaterThan(0);
            for (const variable of formula.variables) {
                expect(variable.symbol.length, `${formula.id} symbol`).toBeGreaterThan(0);
                expect(variable.meaning.length, `${formula.id} ${variable.symbol}`).toBeGreaterThan(
                    0,
                );
                expect(variable.unit.length, `${formula.id} ${variable.symbol}`).toBeGreaterThan(0);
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
        const normalize = (latex: string): string =>
            latex
                .replace(/\\left|\\right/g, "")
                .replace(/\s+/g, "")
                .toLowerCase();
        const seen = new Map<string, string>();
        const duplicates: string[] = [];
        for (const formula of FORMULAS) {
            const key = normalize(formula.latex);
            const existing = seen.get(key);
            if (existing) duplicates.push(`${existing} == ${formula.id}: ${formula.latex}`);
            else seen.set(key, formula.id);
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
});
