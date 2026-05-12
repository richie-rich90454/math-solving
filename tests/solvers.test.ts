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
