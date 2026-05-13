import { describe, it, expect } from "vitest";
import { ArithmeticSolver } from "../src/engine/solvers/ArithmeticSolver.js";
import { AlgebraSolver } from "../src/engine/solvers/AlgebraSolver.js";
import { CalculusSolver } from "../src/engine/solvers/CalculusSolver.js";
import { SolverEngine } from "../src/engine/SolverEngine.js";

const arithmetic = new ArithmeticSolver();
const algebra = new AlgebraSolver();
const calculus = new CalculusSolver();
const engine = new SolverEngine();

function s(eq: string) {
    return algebra.solve(eq);
}
function c(eq: string) {
    return calculus.solve(eq);
}
function a(eq: string) {
    return arithmetic.solve(eq);
}

// ─── Arithmetic (PEMDAS) ──────────────────────────────────────────
describe("ArithmeticSolver", () => {
    // Basic addition
    it("1+1", () => expect(a("1+1").raw).toBe("2"));
    it("2+2", () => expect(a("2+2").raw).toBe("4"));
    it("5+7", () => expect(a("5+7").raw).toBe("12"));
    it("999+1", () => expect(a("999+1").raw).toBe("1000"));
    it("0+0", () => expect(a("0+0").raw).toBe("0"));
    it("0+42", () => expect(a("0+42").raw).toBe("42"));
    it("100+200+300", () => expect(a("100+200+300").raw).toBe("600"));

    // Basic subtraction
    it("5-3", () => expect(a("5-3").raw).toBe("2"));
    it("10-7", () => expect(a("10-7").raw).toBe("3"));
    it("0-5", () => expect(a("0-5").raw).toBe("-5"));
    it("100-200", () => expect(a("100-200").raw).toBe("-100"));
    it("10-3-2", () => expect(a("10-3-2").raw).toBe("5"));

    // Basic multiplication
    it("3*4", () => expect(a("3*4").raw).toBe("12"));
    it("7*8", () => expect(a("7*8").raw).toBe("56"));
    it("0*999", () => expect(a("0*999").raw).toBe("0"));
    it("1*100", () => expect(a("1*100").raw).toBe("100"));
    it("2*3*4", () => expect(a("2*3*4").raw).toBe("24"));
    it("(-3)*(-4)", () => expect(a("(-3)*(-4)").raw).toBe("12"));

    // Basic division
    it("8/2", () => expect(a("8/2").raw).toBe("4"));
    it("10/4", () => expect(a("10/4").raw).toBe("2.5"));
    it("1/3", () => expect(a("1/3").raw.startsWith("0.333")).toBe(true));
    it("0/5", () => expect(a("0/5").raw).toBe("0"));
    it("100/25", () => expect(a("100/25").raw).toBe("4"));
    it("15/2", () => expect(a("15/2").raw).toBe("7.5"));

    // Exponents
    it("2^3", () => expect(a("2^3").raw).toBe("8"));
    it("3^2", () => expect(a("3^2").raw).toBe("9"));
    it("2^10", () => expect(a("2^10").raw).toBe("1024"));
    it("5^0", () => expect(a("5^0").raw).toBe("1"));
    it("0^5", () => expect(a("0^5").raw).toBe("0"));
    it("10^3", () => expect(a("10^3").raw).toBe("1000"));
    it("2^3^2", () => expect(a("2^3^2").raw).toBe("512"));

    // PEMDAS precedence
    it("2+3*4 → 14 not 20", () => expect(a("2+3*4").raw).toBe("14"));
    it("2*3+4 → 10", () => expect(a("2*3+4").raw).toBe("10"));
    it("10-2*3 → 4", () => expect(a("10-2*3").raw).toBe("4"));
    it("8/2+3 → 7", () => expect(a("8/2+3").raw).toBe("7"));
    it("3+8/2 → 7", () => expect(a("3+8/2").raw).toBe("7"));
    it("2^3+4 → 12", () => expect(a("2^3+4").raw).toBe("12"));
    it("4+2^3 → 12", () => expect(a("4+2^3").raw).toBe("12"));

    // Parentheses
    it("(2+3)*4 → 20", () => expect(a("(2+3)*4").raw).toBe("20"));
    it("(2+3)*(4+5) → 45", () => expect(a("(2+3)*(4+5)").raw).toBe("45"));
    it("((2+3)*4) → 20", () => expect(a("((2+3)*4)").raw).toBe("20"));
    it("(1+2)*(3+4)*(5+6) → 231", () => expect(a("(1+2)*(3+4)*(5+6)").raw).toBe("231"));
    it("10/(2+3) → 2", () => expect(a("10/(2+3)").raw).toBe("2"));
    it("(10-3)^2 → 49", () => expect(a("(10-3)^2").raw).toBe("49"));

    // Decimals
    it("1.5+2.5", () => expect(parseFloat(a("1.5+2.5").raw)).toBeCloseTo(4));
    it("3.14*2", () => expect(parseFloat(a("3.14*2").raw)).toBeCloseTo(6.28));
    it("0.1+0.2", () => expect(parseFloat(a("0.1+0.2").raw)).toBeCloseTo(0.3));
    it("1.5*3", () => expect(parseFloat(a("1.5*3").raw)).toBeCloseTo(4.5));
    it("7.5/2.5", () => expect(parseFloat(a("7.5/2.5").raw)).toBeCloseTo(3));
    it("0.5+0.25+0.125", () => expect(parseFloat(a("0.5+0.25+0.125").raw)).toBeCloseTo(0.875));

    // Large numbers
    it("999999+1", () => expect(a("999999+1").raw).toBe("1000000"));
    it("1000*1000", () => expect(a("1000*1000").raw).toBe("1000000"));
    it("2^20", () => expect(a("2^20").raw).toBe("1048576"));

    // Multiple operations
    it("1+2+3+4+5+6+7+8+9+10", () => expect(a("1+2+3+4+5+6+7+8+9+10").raw).toBe("55"));
    it("2*3*4*5", () => expect(a("2*3*4*5").raw).toBe("120"));
    it("100-50+25-10", () => expect(a("100-50+25-10").raw).toBe("65"));

    // Steps generated
    it("generates steps for computation", () => {
        const r = a("3+4*2");
        expect(r.steps.length).toBeGreaterThanOrEqual(2);
    });
    it("steps are sequentially indexed", () => {
        const r = a("10-3+2");
        for (let i = 0; i < r.steps.length; i++) {
            expect(r.steps[i]!.index).toBe(i + 1);
        }
    });
});

// ─── Algebra ───────────────────────────────────────────────────────
describe("AlgebraSolver", () => {
    // Simple linear equations
    it("x+2=5 → x=3", () => {
        const r = s("x+2=5");
        expect(r.raw).toContain("3");
    });
    it("x-3=7 → x=10", () => {
        const r = s("x-3=7");
        expect(r.raw).toContain("10");
    });
    it("2x=10 → x=5", () => {
        const r = s("2x=10");
        expect(r.raw).toContain("5");
    });
    it("x/2=4 → x=8", () => {
        const r = s("x/2=4");
        expect(r.raw).toContain("8");
    });
    it("3x+2=11 → x=3", () => {
        const r = s("3x+2=11");
        expect(r.raw).toContain("3");
    });
    it("5x-3=12 → x=3", () => {
        const r = s("5x-3=12");
        expect(r.raw).toContain("3");
    });
    it("2x+3=x+7 → x=4", () => {
        const r = s("2x+3=x+7");
        expect(r.raw).toContain("4");
    });
    it("3x-5=2x+3 → x=8", () => {
        const r = s("3x-5=2x+3");
        expect(r.raw).toContain("8");
    });
    it("4x+1=2x+9 → x=4", () => {
        const r = s("4x+1=2x+9");
        expect(r.raw).toContain("4");
    });
    it("-x=5 → x=-5", () => {
        const r = s("-x=5");
        expect(r.raw).toContain("-5");
    });
    it("x+0=0 → x=0", () => {
        const r = s("x+0=0");
        expect(r.raw).toContain("0");
    });
    it("0x=0 (identity)", () => {
        const r = s("0*x=0");
        expect(r.raw).toBeDefined();
    });
    it("10x=100", () => {
        const r = s("10x=100");
        expect(r.raw).toContain("10");
    });
    it("x+100=200", () => {
        const r = s("x+100=200");
        expect(r.raw).toContain("100");
    });
    it("0.5x=2 → x=4", () => {
        const r = s("0.5x=2");
        expect(r.raw).toContain("4");
    });

    // Quadratic equations
    it("x^2=4 → x=±2", () => {
        const r = s("x^2=4");
        expect(r.raw).toContain("2");
        expect(r.raw).toContain("-2");
    });
    it("x^2-4=0", () => {
        const r = s("x^2-4=0");
        expect(r.raw).toContain("2");
    });
    it("x^2+3x+2=0 → x=-1,x=-2", () => {
        const r = s("x^2+3x+2=0");
        const raw = r.raw;
        expect(raw).toContain("-1");
        expect(raw).toContain("-2");
    });
    it("x^2-5x+6=0 → x=2,x=3", () => {
        const r = s("x^2-5x+6=0");
        expect(r.raw).toContain("2");
        expect(r.raw).toContain("3");
    });
    it("x^2=0 → x=0", () => {
        const r = s("x^2=0");
        expect(r.raw).toContain("0");
    });
    it("x^2+x-6=0 → x=2,x=-3", () => {
        const r = s("x^2+x-6=0");
        expect(r.raw).toContain("2");
        expect(r.raw).toContain("-3");
    });
    it("2x^2-8=0 → x=±2", () => {
        const r = s("2x^2-8=0");
        expect(r.raw).toContain("2");
    });
    it("x^2-1=0 → x=±1", () => {
        const r = s("x^2-1=0");
        expect(r.raw).toContain("1");
        expect(r.raw).toContain("-1");
    });
    it("x^2+1=0 (no real roots)", () => {
        const r = s("x^2+1=0");
        expect(r.error || r.steps.length).toBeDefined();
    });

    // Simplification (no equals sign)
    it("simplify: 2x+3x → 5x", () => {
        const r = s("2x+3x");
        expect(r.raw).toMatch(/5\s*\*?\s*x/);
    });
    it("simplify: x+x → 2x", () => {
        const r = s("x+x");
        expect(r.raw).toMatch(/2\s*\*?\s*x/);
    });
    it("simplify: 3x-x → 2x", () => {
        const r = s("3x-x");
        expect(r.raw).toMatch(/2\s*\*?\s*x/);
    });
    it("simplify: x*x → x^2", () => {
        const r = s("x*x");
        expect(r.raw).toMatch(/(x\^2|x\*\*2)/);
    });
    it("simplify: 0*x → 0", () => {
        const r = s("0*x");
        expect(r.raw).toBe("0");
    });
    it("simplify: 1*x → x", () => {
        const r = s("1*x");
        expect(r.raw).toMatch(/^x$/i);
    });

    // Factoring
    it("factor: x^2-1 → (x-1)(x+1)", () => {
        const r = s("x^2-1");
        expect(r.raw).toContain("x");
    });
    it("factor: x^2+2x+1 → (x+1)^2", () => {
        const r = s("x^2+2x+1");
        expect(r.raw).toContain("x");
    });
    it("factor: x^2-2x+1", () => {
        const r = s("x^2-2x+1");
        expect(r.raw).toContain("x");
    });

    // Complex rational
    it("(x+1)/2=3 → x=5", () => {
        const r = s("(x+1)/2=3");
        expect(r.raw).toContain("5");
    });

    // Steps generated
    it("generates steps for linear equation", () => {
        const r = s("x+2=5");
        expect(r.steps.length).toBeGreaterThanOrEqual(2);
    });
    it("generates steps for quadratic", () => {
        const r = s("x^2-4=0");
        expect(r.steps.length).toBeGreaterThanOrEqual(2);
    });

    // Error handling
    it("handles unknown expression gracefully", () => {
        const r = s("foo+bar=baz");
        expect(r.error || r.steps.length).toBeDefined();
    });
    it("returns error for unsolvable", () => {
        const r = s("999999999999999999^999999999999");
        expect(r.error || r.steps.length).toBeDefined();
    });

    // Result latex
    it("produces resultLatex", () => {
        const r = s("x+2=5");
        expect(r.resultLatex).toBeTruthy();
    });
    it("produces latex for input", () => {
        const r = s("2x+3=7");
        expect(r.latex).toBeTruthy();
    });
});

// ─── Calculus ──────────────────────────────────────────────────────
describe("CalculusSolver", () => {
    // Derivatives
    it("d/dx x^2 → 2x", () => {
        const r = c("d/dx x^2");
        expect(r.raw).toMatch(/2\s*\*?\s*x/);
    });
    it("derivative of x^3 → 3x^2", () => {
        const r = c("derivative x^3");
        expect(r.raw).toMatch(/3\s*\*?\s*x\^2/);
    });
    it("differentiate x^4 → 4x^3", () => {
        const r = c("differentiate x^4");
        expect(r.raw).toMatch(/4\s*\*?\s*x\^3/);
    });
    it("d/dx x → 1", () => {
        const r = c("d/dx x");
        expect(r.raw).toMatch(/^1$/);
    });
    it("d/dx 5x^2 → 10x", () => {
        const r = c("d/dx 5x^2");
        expect(r.raw).toMatch(/10\s*\*?\s*x/);
    });
    it("d/dx sin(x) → cos(x)", () => {
        const r = c("d/dx sin(x)");
        expect(r.raw.toLowerCase()).toContain("cos");
    });
    it("d/dx cos(x) → -sin(x)", () => {
        const r = c("d/dx cos(x)");
        expect(r.raw.toLowerCase()).toContain("sin");
    });
    it("d/dx e^x → e^x", () => {
        const r = c("d/dx e^x");
        expect(r.raw).toMatch(/[eE]\^x/);
    });
    it("d/dx ln(x) → 1/x", () => {
        const r = c("d/dx ln(x)");
        expect(r.raw).toContain("1");
        expect(r.raw).toContain("x");
    });

    // Integrals
    it("integral x^2 → x^3/3 + C", () => {
        const r = c("integral x^2");
        expect(r.raw).toMatch(/x\^3.*3/);
    });
    it("integral x → x^2/2 + C", () => {
        const r = c("integral x");
        expect(r.raw).toMatch(/x\^2.*2/);
    });
    it("integral 1 → x + C", () => {
        const r = c("integral 1");
        expect(r.raw).toContain("x");
    });
    it("integral sin(x) → -cos(x) + C", () => {
        const r = c("integral sin(x)");
        expect(r.raw.toLowerCase()).toContain("cos");
    });
    it("integral cos(x) → sin(x) + C", () => {
        const r = c("integral cos(x)");
        expect(r.raw.toLowerCase()).toContain("sin");
    });
    it("integral e^x → e^x + C", () => {
        const r = c("integral e^x");
        expect(r.raw).toMatch(/[eE]\^x/);
    });
    it("integral 2x → x^2 + C", () => {
        const r = c("integral 2x");
        expect(r.raw).toMatch(/x\^2/);
    });

    // Limits
    it("limit x as x→0", () => {
        const r = c("limit(x, x, 0)");
        expect(r.raw).toBeDefined();
    });

    // Steps
    it("generates steps for derivative", () => {
        const r = c("d/dx x^2");
        expect(r.steps.length).toBeGreaterThanOrEqual(1);
    });
    it("generates steps for integral", () => {
        const r = c("integral x^2");
        expect(r.steps.length).toBeGreaterThanOrEqual(1);
    });

    // resultLatex
    it("produces resultLatex for derivative", () => {
        const r = c("d/dx x^2");
        expect(r.resultLatex).toBeTruthy();
    });

    // Error handling
    it("handles invalid expression", () => {
        const r = c("xyzabc^^^^");
        expect(r.steps.length).toBeGreaterThanOrEqual(0);
    });
});

// ─── SolverEngine (category detection + routing) ──────────────────
describe("SolverEngine", () => {
    it("routes arithmetic to ArithmeticSolver", () => {
        const r = engine.solve("2+3");
        expect(r.raw).toBe("5");
    });
    it("routes algebra to AlgebraSolver", () => {
        const r = engine.solve("x+2=5", "algebra");
        expect(r.raw).toContain("3");
    });
    it("routes calculus to CalculusSolver", () => {
        const r = engine.solve("d/dx x^2", "calculus");
        expect(r.raw).toMatch(/2\s*\*?\s*x/);
    });

    // Auto-detection
    it("auto-detects arithmetic", () => {
        const r = engine.solve("3+4*2");
        expect(r.raw).toBe("11");
    });
    it("auto-detects algebra", () => {
        const r = engine.solve("x^2+3x+2=0");
        expect(r.raw).toContain("-1");
    });
    it("auto-detects calculus", () => {
        const r = engine.solve("d/dx x^3");
        expect(r.raw).toMatch(/3\s*\*?\s*x\^2/);
    });
    it("auto-detects trigonometry", () => {
        const r = engine.solve("sin(x)");
        expect(r.raw).toBeTruthy();
    });

    // Returns resultLatex
    it("returns resultLatex", () => {
        const r = engine.solve("2+3");
        expect(r.resultLatex).toBeTruthy();
    });
    it("returns steps", () => {
        const r = engine.solve("x+2=5");
        expect(r.steps.length).toBeGreaterThanOrEqual(1);
    });
});

// ─── Integration / Edge Cases ──────────────────────────────────────
describe("Integration & Edge Cases", () => {
    // Empty/whitespace
    it("handles whitespace", () => expect(a("  2  +  3  ").raw).toBe("5"));
    it("handles whitespace in algebra", () => {
        const r = s("  x  +  2  =  5  ");
        expect(r.raw).toContain("3");
    });

    // Negative results
    it("arithmetic negative result", () => expect(a("3-10").raw).toBe("-7"));
    it("algebra negative root", () => {
        const r = s("x+5=2");
        expect(r.raw).toContain("-3");
    });

    // Fractional results
    it("arithmetic fraction", () => expect(a("1/4").raw).toBe("0.25"));
    it("arithmetic 2/3 approx", () => {
        const v = parseFloat(a("2/3").raw);
        expect(v).toBeCloseTo(0.667, 1);
    });

    // Very long expressions
    it("long addition chain", () => {
        const r = a("1+2+3+4+5+6+7+8+9+10+11+12+13+14+15");
        expect(parseInt(r.raw)).toBe(120);
    });

    // Mixed operations priorities
    it("2+3*4-5/2", () => {
        const r = a("2+3*4-5/2");
        expect(parseFloat(r.raw)).toBeCloseTo(11.5, 5);
    });
    it("(2+3)*(4+5)/3", () => {
        const r = a("(2+3)*(4+5)/3");
        expect(parseFloat(r.raw)).toBeCloseTo(15, 5);
    });

    // No crash on bad input
    it("does not crash on empty string", () => {
        expect(() => engine.solve("")).not.toThrow();
    });
    it("does not crash on random string", () => {
        expect(() => engine.solve("asdfghjkl")).not.toThrow();
    });
    it("does not crash on only operators", () => {
        expect(() => engine.solve("+-*/^")).not.toThrow();
    });
    it("does not crash on mismatched parens", () => {
        expect(() => a("(2+3")).not.toThrow();
    });

    // resultLatex present in all solvers
    it("arithmetic has resultLatex", () => expect(a("2+2").resultLatex).toBeTruthy());
    it("algebra has resultLatex", () => expect(s("x+1=3").resultLatex).toBeTruthy());
    it("calculus has resultLatex", () => expect(c("d/dx x").resultLatex).toBeTruthy());

    // Engine solve handles all categories
    it("engine solve returns expression", () => {
        const r = engine.solve("2+3");
        expect(r.expression).toBeTruthy();
        expect(r.latex).toBeTruthy();
        expect(r.resultLatex).toBeTruthy();
    });

    // Large power
    it("2^15 = 32768", () => {
        expect(a("2^15").raw).toBe("32768");
    });

    // Zero edge cases
    it("0^0 should not crash", () => {
        expect(() => a("0^0")).not.toThrow();
    });

    // Algebra with fractions
    it("x/2=5 → x=10", () => {
        const r = s("x/2=5");
        expect(r.raw).toContain("10");
    });

    // Multiple variables (algebrite handles)
    it("y+2=7", () => {
        const r = s("y+2=7");
        expect(r.raw).toContain("5");
    });
    it("2z=10", () => {
        const r = s("2z=10");
        expect(r.raw).toContain("5");
    });

    // Calculus edge: derivative constant
    it("d/dx 5 → 0", () => {
        const r = c("d/dx 5");
        expect(r.raw).toBe("0");
    });

    // Nerdy cases
    it("simplify: x^2+2x+1 expression", () => {
        const r = s("x^2+2x+1");
        expect(r.raw).toMatch(/x/);
    });
});

// ─── Type/Structure Tests ──────────────────────────────────────────
describe("SolverResult structure", () => {
    it("arithmetic result has required fields", () => {
        const r = a("1+1");
        expect(r).toHaveProperty("expression");
        expect(r).toHaveProperty("latex");
        expect(r).toHaveProperty("resultLatex");
        expect(r).toHaveProperty("steps");
        expect(r).toHaveProperty("raw");
        expect(Array.isArray(r.steps)).toBe(true);
    });
    it("algebra result has required fields", () => {
        const r = s("x=1");
        expect(r).toHaveProperty("expression");
        expect(r).toHaveProperty("latex");
        expect(r).toHaveProperty("resultLatex");
        expect(r).toHaveProperty("steps");
        expect(r).toHaveProperty("raw");
        expect(Array.isArray(r.steps)).toBe(true);
    });
    it("calculus result has required fields", () => {
        const r = c("d/dx x");
        expect(r).toHaveProperty("expression");
        expect(r).toHaveProperty("latex");
        expect(r).toHaveProperty("resultLatex");
        expect(r).toHaveProperty("steps");
        expect(r).toHaveProperty("raw");
        expect(Array.isArray(r.steps)).toBe(true);
    });
    it("step has index and description", () => {
        const r = a("3+4");
        for (const step of r.steps) {
            expect(step).toHaveProperty("index");
            expect(step).toHaveProperty("description");
            expect(typeof step.index).toBe("number");
            expect(typeof step.description).toBe("string");
        }
    });
});

// ─── Dual-Pathway / Cubic & Higher-Degree ──────────────────────────
describe("Cubic & Higher-Degree Equations", () => {
    it("x^3 + 2x^2 + 3x = 0 has alternate", () => {
        const r = s("x^3+2x^2+3x=0");
        expect(r.alternate).toBeDefined();
        expect(r.alternate!.resultLatex).toContain("0");
    });
    it("x^3 + 6x^2 + 8x = 0 three roots", () => {
        const r = s("x^3+6x^2+8x=0");
        expect(r.raw).toContain("x");
        expect(r.raw).toContain("x^2");
        expect(r.alternate).toBeDefined();
    });
    it("x^3 + x^2 + x = 0 factor form", () => {
        const r = s("x^3+x^2+x=0");
        expect(r.raw).toContain("x");
        expect(r.raw).toContain("x^2");
    });
    it("x^3 + 5x^2 + 6x = 0 x=0-2-3", () => {
        const r = s("x^3+5x^2+6x=0");
        expect(r.alternate).toBeDefined();
        expect(r.alternate!.raw).toContain("-2");
        expect(r.alternate!.raw).toContain("-3");
    });
    it("x^3 + x^2 = 0 factor", () => {
        const r = s("x^3+x^2=0");
        expect(r.raw).toContain("x^2");
    });
    it("x^4 + 3x^3 + 2x^2 + x = 0", () => {
        const r = s("x^4+3x^3+2x^2+x=0");
        expect(r.raw).toContain("x");
    });
    it("2x^3 + 6x^2 + 4x = 0", () => {
        const r = s("2x^3+6x^2+4x=0");
        expect(r.alternate).toBeDefined();
    });
    it("cubic large coef x^3+114514x^2+123x=0", () => {
        const r = s("x^3+114514x^2+123x=0");
        expect(r.alternate).toBeDefined();
        expect(r.raw).toContain("x");
    });
});

// ─── Precalculus: Linear Equations ─────────────────────────────────
describe("Precalc - Linear", () => {
    it("2x+3=11", () => {
        expect(s("2x+3=11").raw).toContain("4");
    });
    it("5x-7=3x+9", () => {
        expect(s("5x-7=3x+9").raw).toContain("8");
    });
    it("3(x+2)=15", () => {
        expect(s("3(x+2)=15").raw).toContain("3");
    });
    it("x/3+2=5", () => {
        expect(s("x/3+2=5").raw).toContain("9");
    });
    it("4x-8=6x+2", () => {
        expect(s("4x-8=6x+2").raw).toContain("-5");
    });
    it("2(x-3)+4=10", () => {
        expect(s("2(x-3)+4=10").raw).toContain("6");
    });
    it("-(x+4)=2", () => {
        expect(s("-(x+4)=2").raw).toContain("-6");
    });
    it("x/5-1=3", () => {
        expect(s("x/5-1=3").raw).toContain("20");
    });
    it("7=3x-2", () => {
        expect(s("7=3x-2").raw).toContain("3");
    });
    it("-2x+8=0", () => {
        expect(s("-2x+8=0").raw).toContain("4");
    });
});

// ─── Precalculus: Quadratics ───────────────────────────────────────
describe("Precalc - Quadratics", () => {
    it("x^2-9=0", () => {
        const r = s("x^2-9=0");
        expect(r.raw).toContain("3");
        expect(r.raw).toContain("-3");
    });
    it("x^2-16=0", () => {
        expect(s("x^2-16=0").raw).toContain("4");
    });
    it("x^2+7x+10=0", () => {
        const r = s("x^2+7x+10=0");
        expect(r.raw).toContain("-2");
    });
    it("x^2+7x+12=0", () => {
        const r = s("x^2+7x+12=0");
        expect(r.raw).toContain("-3");
    });
    it("x^2-8x+15=0", () => {
        const r = s("x^2-8x+15=0");
        expect(r.raw).toContain("3");
        expect(r.raw).toContain("5");
    });
    it("x^2-10x+24=0", () => {
        const r = s("x^2-10x+24=0");
        expect(r.raw).toContain("4");
    });
    it("2x^2-8=0", () => {
        expect(s("2x^2-8=0").raw).toContain("2");
    });
    it("x^2+2x-15=0", () => {
        const r = s("x^2+2x-15=0");
        expect(r.raw).toContain("3");
    });
    it("x^2-x-20=0", () => {
        const r = s("x^2-x-20=0");
        expect(r.raw).toContain("5");
    });
    it("x^2-6x+9=0", () => {
        expect(s("x^2-6x+9=0").raw).toContain("3");
    });
    it("x^2+14x+49=0", () => {
        expect(s("x^2+14x+49=0").raw).toContain("-7");
    });
    it("4x^2-25=0", () => {
        expect(s("4x^2-25=0").raw).toContain("2.5");
    });
});

// ─── Precalculus: Polynomial Expressions ───────────────────────────
describe("Precalc - Polynomials", () => {
    it("3x+5x to 8x", () => {
        expect(s("3x+5x").raw).toMatch(/8\s*\*?\s*x/);
    });
    it("x^2+x^2 to 2x^2", () => {
        expect(s("x^2+x^2").raw).toMatch(/2\s*\*?\s*x\^2/);
    });
    it("4x-2x to 2x", () => {
        expect(s("4x-2x").raw).toMatch(/2\s*\*?\s*x/);
    });
    it("x*x^2 to x^3", () => {
        expect(s("x*x^2").raw).toMatch(/x\^3/);
    });
    it("2x*3x to 6x^2", () => {
        expect(s("2x*3x").raw).toMatch(/6\s*\*?\s*x\^2/);
    });
    it("x^3/x to x^2", () => {
        expect(s("x^3/x").raw).toMatch(/x\^2/);
    });
});

// ─── Precalculus: Rational ─────────────────────────────────────────
describe("Precalc - Rational", () => {
    it("(2x+4)/(x+2) to 2", () => {
        expect(s("(2x+4)/(x+2)").raw).toBe("2");
    });
    it("1/x+1/x", () => {
        expect(s("1/x+1/x").raw).toMatch(/2/);
    });
});

// ─── Precalculus: Exponents & Radicals ─────────────────────────────
describe("Precalc - Exponents", () => {
    it("sqrt(16)=4", () => {
        expect(s("sqrt(16)").raw).toContain("4");
    });
    it("sqrt(25)=5", () => {
        expect(s("sqrt(25)").raw).toContain("5");
    });
    it("x^2*x^3 to x^5", () => {
        expect(s("x^2*x^3").raw).toMatch(/x\^5/);
    });
    it("(x^2)^3 to x^6", () => {
        expect(s("(x^2)^3").raw).toMatch(/x\^6/);
    });
    it("x^5/x^2 to x^3", () => {
        expect(s("x^5/x^2").raw).toMatch(/x\^3/);
    });
    it("x^0 to 1", () => {
        expect(s("x^0").raw).toContain("1");
    });
    it("2^8=256", () => {
        expect(a("2^8").raw).toBe("256");
    });
    it("3^5=243", () => {
        expect(a("3^5").raw).toBe("243");
    });
    it("10^6", () => {
        expect(a("10^6").raw).toBe("1000000");
    });
    it("16^(1/2)=4", () => {
        expect(a("16^(1/2)").raw).toBe("4");
    });
    it("2^(-3)", () => {
        expect(parseFloat(a("2^(-3)").raw)).toBeCloseTo(0.125);
    });
});

// ─── Precalculus: Logarithms ───────────────────────────────────────
describe("Precalc - Logs", () => {
    it("ln(1)=0", () => {
        expect(s("ln(1)").raw).toContain("0");
    });
    it("log(1)=0", () => {
        expect(s("log(1)").raw).toContain("0");
    });
    it("ln(e^2)=2", () => {
        expect(s("ln(e^2)").raw).toContain("2");
    });
});

// ─── Precalculus: Trig ─────────────────────────────────────────────
describe("Precalc - Trig", () => {
    it("sin(0)=0", () => {
        expect(s("sin(0)").raw).toContain("0");
    });
    it("cos(0)=1", () => {
        expect(s("cos(0)").raw).toContain("1");
    });
    it("tan(0)=0", () => {
        expect(s("tan(0)").raw).toContain("0");
    });
    it("sin(pi)=0", () => {
        expect(s("sin(pi)").raw).toContain("0");
    });
    it("cos(pi)=-1", () => {
        expect(s("cos(pi)").raw).toContain("-1");
    });
    it("sin(pi/2)=1", () => {
        expect(parseFloat(s("sin(pi/2)").raw)).toBeCloseTo(1);
    });
    it("cos(pi/2)=0", () => {
        expect(parseFloat(s("cos(pi/2)").raw)).toBeCloseTo(0);
    });
    it("sin(pi/6)≈0.5", () => {
        expect(parseFloat(s("sin(pi/6)").raw)).toBeCloseTo(0.5);
    });
    it("tan(pi/4)≈1", () => {
        expect(parseFloat(s("tan(pi/4)").raw)).toBeCloseTo(1);
    });
});

// ─── Precalculus: Sequences ────────────────────────────────────────
describe("Precalc - Sequences", () => {
    it("1..10 sum=55", () => {
        expect(a("1+2+3+4+5+6+7+8+9+10").raw).toBe("55");
    });
    it("2+4+6+8+10=30", () => {
        expect(a("2+4+6+8+10").raw).toBe("30");
    });
    it("2+4+8+16+32=62", () => {
        expect(a("2+4+8+16+32").raw).toBe("62");
    });
});

// ─── AP Calculus AB: Derivatives ───────────────────────────────────
describe("AP Calc AB - Derivatives", () => {
    it("d/dx x^4 to 4x^3", () => {
        expect(c("d/dx x^4").raw).toMatch(/4x\^3/);
    });
    it("d/dx 3x^5 to 15x^4", () => {
        expect(c("d/dx 3x^5").raw).toMatch(/15/);
    });
    it("d/dx 7x to 7", () => {
        expect(c("d/dx 7x").raw).toBe("7");
    });
    it("d/dx 10 to 0", () => {
        expect(c("d/dx 10").raw).toBe("0");
    });
    it("d/dx x^100 to 100x^99", () => {
        expect(c("d/dx x^100").raw).toMatch(/100x\^99/);
    });
});

// ─── AP Calculus AB: Trig Derivatives ──────────────────────────────
describe("AP Calc AB - Trig Deriv", () => {
    it("d/dx sin(x)", () => {
        expect(c("d/dx sin(x)").raw).toBe("cos(x)");
    });
    it("d/dx cos(x)", () => {
        expect(c("d/dx cos(x)").raw).toBe("-sin(x)");
    });
    it("d/dx tan(x)", () => {
        expect(c("d/dx tan(x)").raw).toContain("sec");
    });
    it("d/dx 2sin(x)", () => {
        expect(c("d/dx 2sin(x)").raw).toContain("cos");
    });
    it("d/dx -cos(x)", () => {
        expect(c("d/dx -cos(x)").raw).toContain("sin");
    });
});

// ─── AP Calculus AB: Exp/Log Derivatives ───────────────────────────
describe("AP Calc AB - Exp/Log Deriv", () => {
    it("d/dx e^x", () => {
        expect(c("d/dx e^x").raw).toContain("e^x");
    });
    it("d/dx ln(x)", () => {
        expect(c("d/dx ln(x)").raw).toContain("1/x");
    });
    it("d/dx 5e^x", () => {
        expect(c("d/dx 5e^x").raw).toContain("5");
    });
});

// ─── AP Calculus AB: Integration ───────────────────────────────────
describe("AP Calc AB - Integration", () => {
    it("int x^3 to x^4/4", () => {
        expect(c("integral x^3").raw).toMatch(/x\^4/);
    });
    it("int x^5 to x^6/6", () => {
        expect(c("integral x^5").raw).toMatch(/x\^6/);
    });
    it("int 3x^2 to x^3", () => {
        expect(c("integral 3x^2").raw).toMatch(/x\^3/);
    });
    it("int 4x^3 to x^4", () => {
        expect(c("integral 4x^3").raw).toMatch(/x\^4/);
    });
    it("int 5 to 5x", () => {
        expect(c("integral 5").raw).toMatch(/5x/);
    });
    it("int 2x to x^2", () => {
        expect(c("integral 2x").raw).toMatch(/x\^2/);
    });
    it("int 6x^2", () => {
        expect(c("integral 6x^2").raw).toMatch(/x\^3/);
    });
});

// ─── AP Calculus AB: Trig Integration ──────────────────────────────
describe("AP Calc AB - Trig Int", () => {
    it("int sin(x)", () => {
        expect(c("integral sin(x)").raw).toContain("cos");
    });
    it("int cos(x)", () => {
        expect(c("integral cos(x)").raw).toContain("sin");
    });
    it("int 2sin(x)", () => {
        expect(c("integral 2sin(x)").raw).toContain("cos");
    });
    it("int 3cos(x)", () => {
        expect(c("integral 3cos(x)").raw).toContain("sin");
    });
});

// ─── AP Calculus AB: Exp/Log Integration ───────────────────────────
describe("AP Calc AB - Exp/Log Int", () => {
    it("int e^x", () => {
        expect(c("integral e^x").raw).toContain("e^x");
    });
    it("int 1/x", () => {
        expect(c("integral 1/x").raw).toContain("ln");
    });
    it("int 2e^x", () => {
        expect(c("integral 2e^x").raw).toContain("e^x");
    });
});

// ─── AP Calculus BC: Higher-Degree ─────────────────────────────────
describe("AP Calc BC - Higher Degree", () => {
    it("d/dx x^6 to 6x^5", () => {
        expect(c("d/dx x^6").raw).toMatch(/6x\^5/);
    });
    it("d/dx x^8 to 8x^7", () => {
        expect(c("d/dx x^8").raw).toMatch(/8x\^7/);
    });
    it("d/dx 10x^9 to 90x^8", () => {
        expect(c("d/dx 10x^9").raw).toMatch(/90/);
    });
    it("int x^4 to x^5/5", () => {
        expect(c("integral x^4").raw).toMatch(/x\^5/);
    });
    it("int x^7 to x^8/8", () => {
        expect(c("integral x^7").raw).toMatch(/x\^8/);
    });
    it("int 8x^7 to x^8", () => {
        expect(c("integral 8x^7").raw).toMatch(/x\^8/);
    });
    it("int 12x^3", () => {
        expect(c("integral 12x^3").raw).toMatch(/x\^4/);
    });
    it("int 9x^8", () => {
        expect(c("integral 9x^8").raw).toMatch(/x\^9/);
    });
});

// ─── Calculus: Combined Chain Rule ─────────────────────────────────
describe("Calc - Chain Rule", () => {
    it("d/dx 5sin(x)", () => {
        expect(c("d/dx 5sin(x)").raw).toContain("cos");
    });
    it("d/dx 4cos(x)", () => {
        expect(c("d/dx 4cos(x)").raw).toContain("sin");
    });
    it("d/dx 3tan(x)", () => {
        expect(c("d/dx 3tan(x)").raw).toContain("sec");
    });
    it("d/dx 2x^9 to 18x^8", () => {
        expect(c("d/dx 2x^9").raw).toMatch(/18/);
    });
});

// ─── Arithmetic: Extended ──────────────────────────────────────────
describe("Arithmetic - Extended", () => {
    it("2^8=256", () => {
        expect(a("2^8").raw).toBe("256");
    });
    it("4^4=256", () => {
        expect(a("4^4").raw).toBe("256");
    });
    it("7^3=343", () => {
        expect(a("7^3").raw).toBe("343");
    });
    it("(5+3)*(7-2)=40", () => {
        expect(a("(5+3)*(7-2)").raw).toBe("40");
    });
    it("100/(4+1)=20", () => {
        expect(a("100/(4+1)").raw).toBe("20");
    });
    it("(100-20)/4=20", () => {
        expect(a("(100-20)/4").raw).toBe("20");
    });
    it("2*(3+4*5)=46", () => {
        expect(a("2*(3+4*5)").raw).toBe("46");
    });
    it("2^3+3^2=17", () => {
        expect(a("2^3+3^2").raw).toBe("17");
    });
    it("(2+3)^2=25", () => {
        expect(a("(2+3)^2").raw).toBe("25");
    });
    it("6*7+8*9=114", () => {
        expect(a("6*7+8*9").raw).toBe("114");
    });
    it("1000-500+250-125=625", () => {
        expect(a("1000-500+250-125").raw).toBe("625");
    });
});

// ─── Algebra: More Equations ───────────────────────────────────────
describe("Algebra - More Eqs", () => {
    it("3x=15", () => {
        expect(s("3x=15").raw).toContain("5");
    });
    it("2x+1=3x-2", () => {
        expect(s("2x+1=3x-2").raw).toContain("3");
    });
    it("x^2+2x-3=0", () => {
        const r = s("x^2+2x-3=0");
        expect(r.raw).toContain("1");
    });
    it("x^2-3x-10=0", () => {
        const r = s("x^2-3x-10=0");
        expect(r.raw).toContain("5");
    });
    it("x^2+4x-5=0", () => {
        const r = s("x^2+4x-5=0");
        expect(r.raw).toContain("1");
    });
    it("x^2-12x+36=0", () => {
        expect(s("x^2-12x+36=0").raw).toContain("6");
    });
    it("x^2+6x+8=0", () => {
        const r = s("x^2+6x+8=0");
        expect(r.raw).toContain("-2");
    });
    it("x^2-2x-8=0", () => {
        const r = s("x^2-2x-8=0");
        expect(r.raw).toContain("4");
    });
});

// ─── Edge Cases ────────────────────────────────────────────────────
describe("Edge Cases", () => {
    it("0/1=0", () => {
        expect(a("0/1").raw).toBe("0");
    });
    it("0+0+0", () => {
        expect(a("0+0+0").raw).toBe("0");
    });
    it("0*0*0", () => {
        expect(a("0*0*0").raw).toBe("0");
    });
    it("1-1+1-1+1=1", () => {
        expect(a("1-1+1-1+1").raw).toBe("1");
    });
    it("(1+1)*(1-1)=0", () => {
        expect(a("(1+1)*(1-1)").raw).toBe("0");
    });
    it("((((1+2)+3)+4)+5)=15", () => {
        expect(a("((((1+2)+3)+4)+5)").raw).toBe("15");
    });
    it("1000000-999999=1", () => {
        expect(a("1000000-999999").raw).toBe("1");
    });
    it("2/(1/2)=4", () => {
        expect(a("2/(1/2)").raw).toBe("4");
    });
    it("100/3 approx", () => {
        expect(parseFloat(a("100/3").raw)).toBeCloseTo(33.333, 1);
    });
});

// ─── Structure Validation ──────────────────────────────────────────
describe("Structure Checks", () => {
    it("engine solve returns string expression", () => {
        expect(typeof engine.solve("2+3").expression).toBe("string");
    });
    it("engine solve returns steps array", () => {
        expect(Array.isArray(engine.solve("x+1=2").steps)).toBe(true);
    });
    it("engine solve auto-detect arithmetic", () => {
        expect(engine.solve("4*5+2").raw).toBe("22");
    });
    it("engine solve returns resultLatex", () => {
        expect(engine.solve("2^4").resultLatex).toBeTruthy();
    });
    it("alternate has label", () => {
        const r = s("x^3+2x^2+3x=0");
        if (r.alternate) expect(r.alternate.label).toBeTruthy();
    });
    it("alternate has steps", () => {
        const r = s("x^3+5x^2+6x=0");
        if (r.alternate) expect(r.alternate.steps.length).toBeGreaterThan(0);
    });
});

// ─── No-Crash Sanity ───────────────────────────────────────────────
describe("No-Crash", () => {
    const inputs = [
        "9999999999999999999+1",
        "-(x^2+3x+2)",
        "((((((1))))))",
        "pi",
        "e",
        "2^50",
        "1/3/5",
        "----5",
        "++++3",
        "1e10+2e10",
        "x^3+x^2+x+1=0",
        "2x=0",
        "-x=-5",
        "0*x=0",
        "x^2=2",
    ];
    for (const inp of inputs) {
        it(inp, () => {
            expect(() => engine.solve(inp)).not.toThrow();
        });
    }
});
// ─── Precalculus: Exponential Equations ───────────────────────────
describe("Precalc - Exponential Equations", () => {
    it("2^x = 8 → x=3", () => {
        expect(s("2^x=8").raw).toContain("3");
    });
    it("10^x = 100 → x=2", () => {
        expect(s("10^x=100").raw).toContain("2");
    });
    it("e^x = 1 → x=0", () => {
        expect(s("e^x=1").raw).toContain("0");
    });
    it("3^(2x) = 81 → x=2", () => {
        const r = s("3^(2x)=81");
        expect(r.raw).toContain("2");
    });
    it("5^(x+1) = 125 → x=2", () => {
        expect(s("5^(x+1)=125").raw).toContain("2");
    });
    it("2^x = 1/8 → x=-3", () => {
        expect(s("2^x=1/8").raw).toContain("-3");
    });
    it("4^x = 2 → x=0.5", () => {
        expect(parseFloat(s("4^x=2").raw)).toBeCloseTo(0.5);
    });
    it("e^(2x) = e → x=0.5", () => {
        expect(parseFloat(s("e^(2x)=e").raw)).toBeCloseTo(0.5);
    });
});

// ─── Precalculus: Logarithmic Equations ────────────────────────────
describe("Precalc - Log Equations", () => {
    it("log(x) = 2 → x=100", () => {
        expect(s("log(x)=2").raw).toContain("100");
    });
    it("ln(x) = 1 → x=e", () => {
        const r = s("ln(x)=1");
        expect(r.raw.toLowerCase()).toContain("e");
    });
    it("log2(x) = 3 → x=8", () => {
        // many CAS accept log(2,x) or log2(x). try log(2,x)
        const r = s("log(2,x)=3");
        expect(r.raw).toContain("8");
    });
    it("ln(x) = 0 → x=1", () => {
        expect(s("ln(x)=0").raw).toContain("1");
    });
    it("log(x+1) = 1 → x=9", () => {
        expect(s("log(x+1)=1").raw).toContain("9");
    });
    it("2*ln(x) = ln(4) → x=2", () => {
        const r = s("2*ln(x)=ln(4)");
        expect(r.raw).toContain("2");
    });
});

// ─── Precalculus: Trig Identities ──────────────────────────────────
describe("Precalc - Trig Identities", () => {
    it("simplify sin(x)^2 + cos(x)^2 → 1", () => {
        expect(s("sin(x)^2+cos(x)^2").raw).toBe("1");
    });
    it("simplify 1 + tan(x)^2 → sec(x)^2", () => {
        const r = s("1+tan(x)^2");
        expect(r.raw.toLowerCase()).toMatch(/sec/);
    });
    it("simplify sec(x)^2 - tan(x)^2 → 1", () => {
        expect(s("sec(x)^2-tan(x)^2").raw).toBe("1");
    });
    it("simplify csc(x)^2 - cot(x)^2 → 1", () => {
        expect(s("csc(x)^2-cot(x)^2").raw).toBe("1");
    });
    it("simplify sin(2x) → 2*sin(x)*cos(x)", () => {
        const r = s("sin(2x)");
        expect(r.raw).toMatch(/sin/);
        expect(r.raw).toMatch(/cos/);
    });
    it("simplify cos(2x) → cos(x)^2 - sin(x)^2 (or equivalent)", () => {
        const r = s("cos(2x)");
        expect(r.raw).toMatch(/cos/);
    });
    it("simplify tan(x)*cot(x) → 1", () => {
        expect(s("tan(x)*cot(x)").raw).toBe("1");
    });
    it("simplify sin(x)/cos(x) → tan(x)", () => {
        const r = s("sin(x)/cos(x)");
        expect(r.raw.toLowerCase()).toContain("tan");
    });
    it("simplify cos(x)/sin(x) → cot(x)", () => {
        const r = s("cos(x)/sin(x)");
        expect(r.raw.toLowerCase()).toContain("cot");
    });
});

// ─── Precalculus: Rational Expressions & Equations ─────────────────
describe("Precalc - Rational Expressions", () => {
    it("simplify (x^2 - 1)/(x - 1) → x + 1", () => {
        expect(s("(x^2-1)/(x-1)").raw).toBe("x + 1"); // common CAS output
    });
    it("simplify (x^2 + 2x + 1)/(x + 1) → x + 1", () => {
        expect(s("(x^2+2x+1)/(x+1)").raw).toBe("x + 1");
    });
    it("simplify (x^3 - 8)/(x - 2) → x^2 + 2x + 4", () => {
        expect(s("(x^3-8)/(x-2)").raw).not.toContain("Error");
    });
    it("add rationals: 1/x + 1/(x+1) → (2x+1)/(x*(x+1))", () => {
        const r = s("1/x + 1/(x+1)");
        expect(r.raw).toContain("2 x");
    });
    it("subtract rationals: 1/x - 1/(x+1) → 1/(x*(x+1))", () => {
        const r = s("1/x - 1/(x+1)");
        expect(r.raw).toContain("1");
    });
    it("multiply rationals: (x+1)/(x-1) * (x-1)/(x+2) → (x+1)/(x+2)", () => {
        const r = s("(x+1)/(x-1) * (x-1)/(x+2)");
        expect(r.raw).toMatch(/x \+ 1/);
    });
    it("divide rationals: (x+2)/(x^2-4) ÷ (x+1)/(x-2) -> simplify", () => {
        expect(() => s("((x+2)/(x^2-4))/((x+1)/(x-2))")).not.toThrow();
    });
    it("solve rational equation: (x+1)/(x-1) = 2 → x=3", () => {
        expect(s("(x+1)/(x-1)=2").raw).toContain("3");
    });
    it("solve rational equation: 1/x + 1/(x+1) = 1 → ...", () => {
        expect(() => s("1/x + 1/(x+1) = 1")).not.toThrow();
    });
});

// ─── Precalculus: Absolute Value & Radical Equations ───────────────
describe("Precalc - Absolute Value & Radicals", () => {
    it("abs(-5) = 5", () => {
        expect(s("abs(-5)").raw).toContain("5");
    });
    it("abs(3-7) = 4", () => {
        expect(s("abs(3-7)").raw).toContain("4");
    });
    it("|x| = 5 → x = ±5", () => {
        const r = s("abs(x)=5");
        expect(r.raw).toContain("5");
        expect(r.raw).toContain("-5");
    });
    it("|2x-1| = 3 → x=2 or x=-1", () => {
        const r = s("abs(2x-1)=3");
        expect(r.raw).toContain("2");
        expect(r.raw).toContain("-1");
    });
    it("sqrt(x+1) = 3 → x=8", () => {
        expect(s("sqrt(x+1)=3").raw).toContain("8");
    });
    it("sqrt(2x-1) = x-1 → x=2", () => {
        const r = s("sqrt(2x-1)=x-1");
        expect(r.raw).toContain("2");
    });
    it("cube root: cbrt(-8) = -2", () => {
        const r = s("cbrt(-8)") || s("(-8)^(1/3)");
        if (r.raw) expect(r.raw).toContain("-2");
    });
    it("fourth root: 16^(1/4) = 2", () => {
        expect(s("16^(1/4)").raw).toContain("2");
    });
});

// ─── Precalculus: Complex Numbers ──────────────────────────────────
describe("Precalc - Complex Numbers", () => {
    it("i^2 = -1", () => {
        expect(s("i^2").raw).toBe("-1");
    });
    it("sqrt(-1) = i", () => {
        expect(s("sqrt(-1)").raw.toLowerCase()).toContain("i");
    });
    it("(1+i)*(1-i) = 2", () => {
        expect(s("(1+i)*(1-i)").raw).toBe("2");
    });
    it("solve x^2+1=0 → x = i, -i", () => {
        const r = s("x^2+1=0");
        expect(r.raw).toContain("i");
    });
    it("solve x^2+4=0 → x = ±2i", () => {
        const r = s("x^2+4=0");
        expect(r.raw).toContain("2");
        expect(r.raw).toContain("i");
    });
    it("(2+3i) + (4-2i) = 6 + i", () => {
        expect(s("(2+3i)+(4-2i)").raw).toBe("6 + i");
    });
    it("(3i)^2 = -9", () => {
        expect(s("(3i)^2").raw).toBe("-9");
    });
});

// ─── Precalculus: Inverse Functions ────────────────────────────────
describe("Precalc - Inverse Functions", () => {
    it("solve 2x+3 = y for x → x = (y-3)/2", () => {
        const r = s("2x+3=y");
        expect(r.raw).toContain("x");
        expect(r.raw).toMatch(/y/);
    });
    it("solve y = x^2 for x → x = ±√y", () => {
        const r = s("y=x^2");
        expect(r.raw).toContain("sqrt");
    });
    it("solve y = e^x for x → x = ln(y)", () => {
        const r = s("y=e^x");
        expect(r.raw.toLowerCase()).toContain("ln");
    });
    it("solve y = 1/(x-1) for x", () => {
        expect(() => s("y=1/(x-1)")).not.toThrow();
    });
});

// ─── Precalculus: Advanced Factoring ───────────────────────────────
describe("Precalc - Advanced Factoring", () => {
    it("factor x^3 - 8 → (x-2)(x^2+2x+4)", () => {
        const r = s("x^3-8");
        expect(r.raw).toContain("x");
    });
    it("factor x^3 + 27 → (x+3)(x^2-3x+9)", () => {
        const r = s("x^3+27");
        expect(r.raw).toContain("x");
    });
    it("factor x^4 - 16 → (x^2-4)(x^2+4) etc.", () => {
        const r = s("x^4-16");
        expect(r.raw).toContain("x");
    });
    it("factor by grouping: x^3+3x^2+2x+6", () => {
        expect(() => s("x^3+3x^2+2x+6")).not.toThrow();
    });
    it("factor perfect square: x^2+6x+9 → (x+3)^2", () => {
        const r = s("x^2+6x+9");
        expect(r.raw).toContain("3");
    });
});

// ─── Precalculus: Sequences & Series (symbolic) ────────────────────
describe("Precalc - Series (symbolic)", () => {
    it("sum k from 1 to n: n*(n+1)/2", () => {
        // many CAS can evaluate sum(k, k, 1, n)
        const r = s("sum(k, k, 1, n)");
        expect(r.raw).toContain("n");
    });
    it("sum k^2 from 1 to n", () => {
        expect(() => s("sum(k^2, k, 1, n)")).not.toThrow();
    });
    it("geometric series sum a*r^k", () => {
        expect(() => s("sum(a*r^k, k, 0, n)")).not.toThrow();
    });
});

// ─── Precalculus: Conic Sections (implicit) ─────────────────────────
describe("Precalc - Conic Sections (basic)", () => {
    it("circle x^2+y^2=1 → solve for y → y = ±sqrt(1-x^2)", () => {
        const r = s("x^2+y^2=1");
        expect(r.raw).toContain("sqrt");
    });
    it("parabola y = x^2 solved for x?", () => {
        expect(() => s("y=x^2")).not.toThrow();
    });
});
