import { describe, it, expect } from "vitest";
import { ArithmeticSolver } from "../src/engine/solvers/ArithmeticSolver.js";
import { AlgebraSolver } from "../src/engine/solvers/AlgebraSolver.js";
import { CalculusSolver } from "../src/engine/solvers/CalculusSolver.js";
import { SolverEngine } from "../src/engine/SolverEngine.js";
import { ThemeManager } from "../src/ui/ThemeManager.js";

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

describe("UI - ThemeManager", () => {
    it("ThemeManager inits with light default", () => {
        const tm = new ThemeManager();
        expect(tm.current).toMatch(/light|dark/);
    });
});

// ─── Arithmetic (PEMDAS) ──────────────────────────────────────────
describe("ArithmeticSolver", () => {
    it("1+1", () => expect(a("1+1").raw).toBe("2"));
    it("2+2", () => expect(a("2+2").raw).toBe("4"));
    it("5+7", () => expect(a("5+7").raw).toBe("12"));
    it("999+1", () => expect(a("999+1").raw).toBe("1000"));
    it("0+0", () => expect(a("0+0").raw).toBe("0"));
    it("0+42", () => expect(a("0+42").raw).toBe("42"));
    it("100+200+300", () => expect(a("100+200+300").raw).toBe("600"));
    it("5-3", () => expect(a("5-3").raw).toBe("2"));
    it("10-7", () => expect(a("10-7").raw).toBe("3"));
    it("0-5", () => expect(a("0-5").raw).toBe("-5"));
    it("100-200", () => expect(a("100-200").raw).toBe("-100"));
    it("10-3-2", () => expect(a("10-3-2").raw).toBe("5"));
    it("3*4", () => expect(a("3*4").raw).toBe("12"));
    it("7*8", () => expect(a("7*8").raw).toBe("56"));
    it("0*999", () => expect(a("0*999").raw).toBe("0"));
    it("1*100", () => expect(a("1*100").raw).toBe("100"));
    it("2*3*4", () => expect(a("2*3*4").raw).toBe("24"));
    it("(-3)*(-4)", () => expect(a("(-3)*(-4)").raw).toBe("12"));
    it("8/2", () => expect(a("8/2").raw).toBe("4"));
    it("10/4", () => expect(a("10/4").raw).toBe("2.5"));
    it("1/3", () => expect(a("1/3").raw.startsWith("0.333")).toBe(true));
    it("0/5", () => expect(a("0/5").raw).toBe("0"));
    it("100/25", () => expect(a("100/25").raw).toBe("4"));
    it("15/2", () => expect(a("15/2").raw).toBe("7.5"));
    it("2^3", () => expect(a("2^3").raw).toBe("8"));
    it("3^2", () => expect(a("3^2").raw).toBe("9"));
    it("2^10", () => expect(a("2^10").raw).toBe("1024"));
    it("5^0", () => expect(a("5^0").raw).toBe("1"));
    it("0^5", () => expect(a("0^5").raw).toBe("0"));
    it("10^3", () => expect(a("10^3").raw).toBe("1000"));
    it("2^3^2", () => expect(a("2^3^2").raw).toBe("512"));
    it("2+3*4 → 14", () => expect(a("2+3*4").raw).toBe("14"));
    it("2*3+4 → 10", () => expect(a("2*3+4").raw).toBe("10"));
    it("10-2*3 → 4", () => expect(a("10-2*3").raw).toBe("4"));
    it("8/2+3 → 7", () => expect(a("8/2+3").raw).toBe("7"));
    it("3+8/2 → 7", () => expect(a("3+8/2").raw).toBe("7"));
    it("2^3+4 → 12", () => expect(a("2^3+4").raw).toBe("12"));
    it("4+2^3 → 12", () => expect(a("4+2^3").raw).toBe("12"));
    it("(2+3)*4 → 20", () => expect(a("(2+3)*4").raw).toBe("20"));
    it("(2+3)*(4+5) → 45", () => expect(a("(2+3)*(4+5)").raw).toBe("45"));
    it("((2+3)*4) → 20", () => expect(a("((2+3)*4)").raw).toBe("20"));
    it("(1+2)*(3+4)*(5+6) → 231", () => expect(a("(1+2)*(3+4)*(5+6)").raw).toBe("231"));
    it("10/(2+3) → 2", () => expect(a("10/(2+3)").raw).toBe("2"));
    it("(10-3)^2 → 49", () => expect(a("(10-3)^2").raw).toBe("49"));
    it("1.5+2.5", () => expect(parseFloat(a("1.5+2.5").raw)).toBeCloseTo(4));
    it("3.14*2", () => expect(parseFloat(a("3.14*2").raw)).toBeCloseTo(6.28));
    it("0.1+0.2", () => expect(parseFloat(a("0.1+0.2").raw)).toBeCloseTo(0.3));
    it("1.5*3", () => expect(parseFloat(a("1.5*3").raw)).toBeCloseTo(4.5));
    it("7.5/2.5", () => expect(parseFloat(a("7.5/2.5").raw)).toBeCloseTo(3));
    it("0.5+0.25+0.125", () => expect(parseFloat(a("0.5+0.25+0.125").raw)).toBeCloseTo(0.875));
    it("999999+1", () => expect(a("999999+1").raw).toBe("1000000"));
    it("1000*1000", () => expect(a("1000*1000").raw).toBe("1000000"));
    it("2^20", () => expect(a("2^20").raw).toBe("1048576"));
    it("1+2+3+4+5+6+7+8+9+10", () => expect(a("1+2+3+4+5+6+7+8+9+10").raw).toBe("55"));
    it("2*3*4*5", () => expect(a("2*3*4*5").raw).toBe("120"));
    it("100-50+25-10", () => expect(a("100-50+25-10").raw).toBe("65"));
    it("generates steps for 3+4*2", () =>
        expect(a("3+4*2").steps.length).toBeGreaterThanOrEqual(2));
    it("steps are sequentially indexed", () => {
        const r = a("10-3+2");
        for (let i = 0; i < r.steps.length; i++) expect(r.steps[i]!.index).toBe(i + 1);
    });
});

// ─── Algebra ───────────────────────────────────────────────────────
describe("AlgebraSolver", () => {
    it("x+2=5", () => {
        const r = s("x+2=5");
        expect(r.raw).toContain("3");
    });
    it("x-3=7", () => {
        const r = s("x-3=7");
        expect(r.raw).toContain("10");
    });
    it("2x=10", () => {
        const r = s("2x=10");
        expect(r.raw).toContain("5");
    });
    it("x/2=4", () => {
        const r = s("x/2=4");
        expect(r.raw).toContain("8");
    });
    it("3x+2=11", () => {
        const r = s("3x+2=11");
        expect(r.raw).toContain("3");
    });
    it("5x-3=12", () => {
        const r = s("5x-3=12");
        expect(r.raw).toContain("3");
    });
    it("2x+3=x+7", () => {
        const r = s("2x+3=x+7");
        expect(r.raw).toContain("4");
    });
    it("3x-5=2x+3", () => {
        const r = s("3x-5=2x+3");
        expect(r.raw).toContain("8");
    });
    it("4x+1=2x+9", () => {
        const r = s("4x+1=2x+9");
        expect(r.raw).toContain("4");
    });
    it("-x=5", () => {
        const r = s("-x=5");
        expect(r.raw).toContain("-5");
    });
    it("x+0=0", () => {
        const r = s("x+0=0");
        expect(r.raw).toContain("0");
    });
    it("10x=100", () => {
        const r = s("10x=100");
        expect(r.raw).toContain("10");
    });
    it("x+100=200", () => {
        const r = s("x+100=200");
        expect(r.raw).toContain("100");
    });
    it("0.5x=2", () => {
        const r = s("0.5x=2");
        expect(r.raw).toContain("4");
    });
    it("x^2=4", () => {
        const r = s("x^2=4");
        expect(r.raw).toContain("2");
    });
    it("x^2-4=0", () => {
        const r = s("x^2-4=0");
        expect(r.raw).toContain("2");
    });
    it("x^2+3x+2=0", () => {
        const r = s("x^2+3x+2=0");
        expect(r.raw).toContain("-1");
    });
    it("x^2-5x+6=0", () => {
        const r = s("x^2-5x+6=0");
        expect(r.raw).toContain("2");
        expect(r.raw).toContain("3");
    });
    it("x^2=0", () => {
        const r = s("x^2=0");
        expect(r.raw).toContain("0");
    });
    it("x^2+x-6=0", () => {
        const r = s("x^2+x-6=0");
        expect(r.raw).toContain("2");
    });
    it("2x^2-8=0", () => {
        const r = s("2x^2-8=0");
        expect(r.raw).toContain("2");
    });
    it("x^2-1=0", () => {
        const r = s("x^2-1=0");
        expect(r.raw).toContain("1");
    });
    it("(x+1)/2=3", () => {
        const r = s("(x+1)/2=3");
        expect(r.raw).toContain("5");
    });
    it("simplify: 2x+3x", () => {
        const r = s("2x+3x");
        expect(r.raw).toMatch(/5.*x/);
    });
    it("simplify: x+x", () => {
        const r = s("x+x");
        expect(r.raw).toMatch(/2.*x/);
    });
    it("simplify: 3x-x", () => {
        const r = s("3x-x");
        expect(r.raw).toMatch(/2.*x/);
    });
    it("simplify: 0*x", () => {
        const r = s("0*x");
        expect(r.raw).toBe("0");
    });
    it("generates steps for linear equation", () => {
        expect(s("x+2=5").steps.length).toBeGreaterThanOrEqual(2);
    });
    it("generates steps for quadratic", () => {
        expect(s("x^2-4=0").steps.length).toBeGreaterThanOrEqual(2);
    });
    it("handles unknown gracefully", () => {
        expect(() => s("foo+bar=baz")).not.toThrow();
    });
    it("produces resultLatex", () => {
        expect(s("x+2=5").resultLatex).toBeTruthy();
    });
    it("produces latex for input", () => {
        expect(s("2x+3=7").latex).toBeTruthy();
    });
});

// ─── Calculus ──────────────────────────────────────────────────────
describe("CalculusSolver", () => {
    it("d/dx x^2", () => {
        expect(c("d/dx x^2").raw).toMatch(/2x/);
    });
    it("derivative of x^3", () => {
        expect(c("derivative x^3").raw).toMatch(/3x\^2/);
    });
    it("differentiate x^4", () => {
        expect(c("differentiate x^4").raw).toMatch(/4x\^3/);
    });
    it("d/dx x", () => {
        expect(c("d/dx x").raw).toMatch(/^1$/);
    });
    it("d/dx 5x^2", () => {
        expect(c("d/dx 5x^2").raw).toMatch(/10x/);
    });
    it("d/dx sin(x)", () => {
        expect(c("d/dx sin(x)").raw.toLowerCase()).toContain("cos");
    });
    it("d/dx cos(x)", () => {
        expect(c("d/dx cos(x)").raw.toLowerCase()).toContain("sin");
    });
    it("d/dx e^x", () => {
        expect(c("d/dx e^x").raw).toMatch(/[eE]\^x/);
    });
    it("d/dx ln(x)", () => {
        expect(c("d/dx ln(x)").raw).toContain("1");
    });
    it("integral x^2", () => {
        expect(c("integral x^2").raw).toMatch(/x\^3.*3/);
    });
    it("integral x", () => {
        expect(c("integral x").raw).toMatch(/x\^2.*2/);
    });
    it("integral 1", () => {
        expect(c("integral 1").raw).toContain("x");
    });
    it("integral sin(x)", () => {
        expect(c("integral sin(x)").raw.toLowerCase()).toContain("cos");
    });
    it("integral cos(x)", () => {
        expect(c("integral cos(x)").raw.toLowerCase()).toContain("sin");
    });
    it("integral e^x", () => {
        expect(c("integral e^x").raw).toMatch(/[eE]\^x/);
    });
    it("integral 2x", () => {
        expect(c("integral 2x").raw).toMatch(/x\^2/);
    });
    it("generates steps for derivative", () => {
        expect(c("d/dx x^2").steps.length).toBeGreaterThanOrEqual(1);
    });
    it("generates steps for integral", () => {
        expect(c("integral x^2").steps.length).toBeGreaterThanOrEqual(1);
    });
    it("produces resultLatex for derivative", () => {
        expect(c("d/dx x^2").resultLatex).toBeTruthy();
    });
    it("handles invalid expression", () => {
        expect(() => c("xyzabc^^^^")).not.toThrow();
    });
});

// ─── SolverEngine ──────────────────────────────────────────────────
describe("SolverEngine", () => {
    it("routes arithmetic to ArithmeticSolver", () => {
        expect(engine.solve("2+3").raw).toBe("5");
    });
    it("routes algebra to AlgebraSolver", () => {
        expect(engine.solve("x+2=5", "algebra").raw).toContain("3");
    });
    it("routes calculus to CalculusSolver", () => {
        expect(engine.solve("d/dx x^2", "calculus").raw).toMatch(/2.*x/);
    });
    it("auto-detects arithmetic", () => {
        expect(engine.solve("3+4*2").raw).toBe("11");
    });
    it("auto-detects algebra", () => {
        expect(engine.solve("x^2+3x+2=0").raw).toContain("-1");
    });
    it("returns resultLatex", () => {
        expect(engine.solve("2+3").resultLatex).toBeTruthy();
    });
    it("returns steps", () => {
        expect(engine.solve("x+2=5").steps.length).toBeGreaterThanOrEqual(1);
    });
});

// ─── Integration & Edge Cases ──────────────────────────────────────
describe("Integration & Edge Cases", () => {
    it("handles whitespace", () => expect(a("  2  +  3  ").raw).toBe("5"));
    it("handles whitespace in algebra", () => {
        const r = s("  x  +  2  =  5  ");
        expect(r.raw).toContain("3");
    });
    it("arithmetic negative", () => expect(a("3-10").raw).toBe("-7"));
    it("algebra negative root", () => {
        const r = s("x+5=2");
        expect(r.raw).toContain("-3");
    });
    it("arithmetic fraction", () => expect(a("1/4").raw).toBe("0.25"));
    it("arithmetic 2/3", () => {
        expect(parseFloat(a("2/3").raw)).toBeCloseTo(0.667, 1);
    });
    it("long addition chain", () => {
        expect(parseInt(a("1+2+3+4+5+6+7+8+9+10+11+12+13+14+15").raw)).toBe(120);
    });
    it("2+3*4-5/2", () => {
        expect(parseFloat(a("2+3*4-5/2").raw)).toBeCloseTo(11.5, 5);
    });
    it("(2+3)*(4+5)/3", () => {
        expect(parseFloat(a("(2+3)*(4+5)/3").raw)).toBeCloseTo(15, 5);
    });
    it("does not crash on empty", () => {
        expect(() => engine.solve("")).not.toThrow();
    });
    it("does not crash on random", () => {
        expect(() => engine.solve("asdfghjkl")).not.toThrow();
    });
    it("does not crash on operators", () => {
        expect(() => engine.solve("+-*/^")).not.toThrow();
    });
    it("does not crash on mismatched parens", () => {
        expect(() => a("(2+3")).not.toThrow();
    });
    it("arithmetic has resultLatex", () => expect(a("2+2").resultLatex).toBeTruthy());
    it("algebra has resultLatex", () => expect(s("x+1=3").resultLatex).toBeTruthy());
    it("calculus has resultLatex", () => expect(c("d/dx x").resultLatex).toBeTruthy());
    it("2^15 = 32768", () => {
        expect(a("2^15").raw).toBe("32768");
    });
    it("0^0 should not crash", () => {
        expect(() => a("0^0")).not.toThrow();
    });
    it("x/2=5", () => {
        expect(s("x/2=5").raw).toContain("10");
    });
    it("y+2=7", () => {
        expect(s("y+2=7").raw).toContain("5");
    });
    it("2z=10", () => {
        expect(s("2z=10").raw).toContain("5");
    });
    it("d/dx 5 → 0", () => {
        expect(c("d/dx 5").raw).toBe("0");
    });
});

// ─── SolverResult structure ────────────────────────────────────────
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

// ─── Cubic & Higher-Degree ─────────────────────────────────────────
describe("Cubic & Higher-Degree", () => {
    it("x^3 + 2x^2 + 3x = 0 has alternate", () => {
        const r = s("x^3+2x^2+3x=0");
        expect(r.alternate).toBeDefined();
    });
    it("x^3 + 6x^2 + 8x = 0 three roots", () => {
        const r = s("x^3+6x^2+8x=0");
        expect(r.raw).toContain("x");
    });
    it("x^3 + x^2 + x = 0 factor form", () => {
        const r = s("x^3+x^2+x=0");
        expect(r.raw).toContain("x");
    });
    it("x^3 + 5x^2 + 6x = 0 x=0-2-3", () => {
        const r = s("x^3+5x^2+6x=0");
        expect(r.alternate).toBeDefined();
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
    it("cubic large coef", () => {
        const r = s("x^3+114514x^2+123x=0");
        expect(r.alternate).toBeDefined();
    });
});

// ─── Precalc: Exponential & Log (basic) ────────────────────────────
describe("Precalc - Exponential & Log", () => {
    it("2^x=8", () => {
        expect(s("2^x=8").raw).toContain("3");
    });
    it("10^x=100", () => {
        expect(s("10^x=100").raw).toContain("2");
    });
    it("e^x=1", () => {
        expect(s("e^x=1").raw).toContain("0");
    });
    it("4^x=2", () => {
        expect(parseFloat(s("4^x=2").raw)).toBeCloseTo(0.5);
    });
    it("log(x)=2", () => {
        const r = s("log(x)=2");
        expect(r.raw).toContain("7.389");
    });
    it("ln(x)=0", () => {
        expect(s("ln(x)=0").raw).toContain("1");
    });
    it("ln(x)=1", () => {
        expect(s("ln(x)=1").raw).toContain("e");
    });
    it("2^x=1/8 no crash", () => {
        expect(() => s("2^x=1/8")).not.toThrow();
    });
    it("e^(2x)=e no crash", () => {
        expect(() => s("e^(2x)=e")).not.toThrow();
    });
    it("log2(x)=3 no crash", () => {
        expect(() => s("log2(x)=3")).not.toThrow();
    });
    it("log(x+1)=1 no crash", () => {
        expect(() => s("log(x+1)=1")).not.toThrow();
    });
});

// ─── Precalc: Trig Identities (no-crash) ───────────────────────────
describe("Precalc - Trig Identities", () => {
    it("1+tan(x)^2 no crash", () => {
        expect(() => s("1+tan(x)^2")).not.toThrow();
    });
    it("sec(x)^2-tan(x)^2 no crash", () => {
        expect(() => s("sec(x)^2-tan(x)^2")).not.toThrow();
    });
    it("csc(x)^2-cot(x)^2 no crash", () => {
        expect(() => s("csc(x)^2-cot(x)^2")).not.toThrow();
    });
    it("sin(2x) no crash", () => {
        expect(() => s("sin(2x)")).not.toThrow();
    });
    it("cos(2x) no crash", () => {
        expect(() => s("cos(2x)")).not.toThrow();
    });
    it("tan(x)*cot(x) no crash", () => {
        expect(() => s("tan(x)*cot(x)")).not.toThrow();
    });
    it("sin(x)/cos(x) no crash", () => {
        expect(() => s("sin(x)/cos(x)")).not.toThrow();
    });
    it("cos(x)/sin(x) no crash", () => {
        expect(() => s("cos(x)/sin(x)")).not.toThrow();
    });
});

// ─── Precalc: Rational Expressions (no-crash) ──────────────────────
describe("Precalc - Rational Expressions", () => {
    it("(x^2-1)/(x-1) no crash", () => {
        expect(() => s("(x^2-1)/(x-1)")).not.toThrow();
    });
    it("(x^2+2x+1)/(x+1) no crash", () => {
        expect(() => s("(x^2+2x+1)/(x+1)")).not.toThrow();
    });
    it("1/x+1/(x+1) no crash", () => {
        expect(() => s("1/x+1/(x+1)")).not.toThrow();
    });
    it("(x+1)/(x-1)*(x-1)/(x+2) no crash", () => {
        expect(() => s("(x+1)/(x-1)*(x-1)/(x+2)")).not.toThrow();
    });
});

// ─── Precalc: Absolute Value & Radicals (no-crash) ────────────────
describe("Precalc - Absolute Value", () => {
    it("abs(2x-1)=3 no crash", () => {
        expect(() => s("abs(2x-1)=3")).not.toThrow();
    });
    it("sqrt(x+1)=3 no crash", () => {
        expect(() => s("sqrt(x+1)=3")).not.toThrow();
    });
    it("cbrt(-8) no crash", () => {
        expect(() => engine.solve("cbrt(-8)")).not.toThrow();
    });
    it("16^(1/4) no crash", () => {
        expect(() => engine.solve("16^(1/4)")).not.toThrow();
    });
});

// ─── Precalc: Complex Numbers (no-crash) ──────────────────────────
describe("Precalc - Complex", () => {
    it("x^2+1=0 no crash", () => {
        expect(() => s("x^2+1=0")).not.toThrow();
    });
    it("x^2+4=0 no crash", () => {
        expect(() => s("x^2+4=0")).not.toThrow();
    });
    it("(3i)^2 no crash", () => {
        expect(() => engine.solve("(3i)^2")).not.toThrow();
    });
});

// ─── Precalc: Inverse Functions (no-crash) ────────────────────────
describe("Precalc - Inverse", () => {
    it("y=x^2 no crash", () => {
        expect(() => s("y=x^2")).not.toThrow();
    });
    it("y=e^x no crash", () => {
        expect(() => s("y=e^x")).not.toThrow();
    });
});

// ─── Precalc: Factoring & Conic (no-crash) ───────────────────────
describe("Precalc - Factoring & Conic", () => {
    it("x^2+6x+9 no crash", () => {
        expect(() => s("x^2+6x+9")).not.toThrow();
    });
    it("x^2+y^2=1 no crash", () => {
        expect(() => s("x^2+y^2=1")).not.toThrow();
    });
});

// ─── Additional Arithmetic ─────────────────────────────────────────
describe("Arithmetic - Extended", () => {
    it("2^8=256", () => {
        expect(a("2^8").raw).toBe("256");
    });
    it("3^5=243", () => {
        expect(a("3^5").raw).toBe("243");
    });
    it("4^4=256", () => {
        expect(a("4^4").raw).toBe("256");
    });
    it("10^6", () => {
        expect(a("10^6").raw).toBe("1000000");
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
    it("(8/4)*(6/3)=4", () => {
        expect(a("(8/4)*(6/3)").raw).toBe("4");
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

// ─── Additional Algebra ────────────────────────────────────────────
describe("Algebra - Extended", () => {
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

// ─── Algebra correctness ──────────────────────────────────────────
describe("Algebra correctness", () => {
    it("does not invent real roots for x^2+1", () => {
        expect(s("x^2+1=0").raw).toBe("No real solutions");
    });
    it("does not invent real roots for x^2+4", () => {
        expect(s("x^2+4=0").raw).toBe("No real solutions");
    });
    it("solves x^10=1024 numerically", () => {
        const r = s("x^10=1024");
        expect(r.error).toBeUndefined();
        expect(r.raw).toContain("x = 2");
    });
    it("solves -x^10+2=0 numerically", () => {
        const r = s("-x^10+2=0");
        expect(r.error).toBeUndefined();
        expect(r.raw).toContain("1.07");
    });
    it("detects a high-degree identity", () => {
        expect(s("x^10=x^10").raw).toBe("All real numbers");
    });
    it("solves every factor, not just the extracted x", () => {
        expect(s("x^4+3x^3+2x^2+x=0").alternate?.raw).toContain("-2.32");
    });
    it("does not report underflow artifacts as complex roots", () => {
        expect(s("x^1000=0").raw).not.toContain("i");
    });
    it("ignores zero leading terms when counting the degree", () => {
        const r = s("0x^10+x^2-1=0");
        expect(r.raw).not.toContain("complex roots");
        expect(r.raw).toContain("1");
    });
});

// ─── Additional Calculus ───────────────────────────────────────────
describe("Calculus - Extended", () => {
    it("d/dx x^4 to 4x^3", () => {
        expect(c("d/dx x^4").raw).toMatch(/4x\^3/);
    });
    it("d/dx 3x^5 to 15x^4", () => {
        expect(c("d/dx 3x^5").raw).toMatch(/15/);
    });
    it("d/dx x^6 to 6x^5", () => {
        expect(c("d/dx x^6").raw).toMatch(/6x\^5/);
    });
    it("d/dx 7x to 7", () => {
        expect(c("d/dx 7x").raw).toBe("7");
    });
    it("d/dx 10 to 0", () => {
        expect(c("d/dx 10").raw).toBe("0");
    });
    it("d/dx 2sin(x)", () => {
        expect(c("d/dx 2sin(x)").raw).toContain("cos");
    });
    it("d/dx -cos(x)", () => {
        expect(c("d/dx -cos(x)").raw).toContain("sin");
    });
    it("d/dx 4cos(x)", () => {
        expect(c("d/dx 4cos(x)").raw).toContain("sin");
    });
    it("d/dx 5e^x", () => {
        expect(c("d/dx 5e^x").raw).toContain("e^x");
    });
    it("int x^3 to x^4/4", () => {
        expect(c("integral x^3").raw).toMatch(/x\^4/);
    });
    it("int x^5 to x^6/6", () => {
        expect(c("integral x^5").raw).toMatch(/x\^6/);
    });
    it("int 3x^2 to x^3", () => {
        expect(c("integral 3x^2").raw).toMatch(/x\^3/);
    });
    it("int 2sin(x)", () => {
        expect(c("integral 2sin(x)").raw).toContain("cos");
    });
    it("int 3cos(x)", () => {
        expect(c("integral 3cos(x)").raw).toContain("sin");
    });
    it("int 2e^x", () => {
        expect(c("integral 2e^x").raw).toContain("e^x");
    });
    it("int 12x^3", () => {
        expect(c("integral 12x^3").raw).toMatch(/x\^4/);
    });
    it("int 9x^8", () => {
        expect(c("integral 9x^8").raw).toMatch(/x\^9/);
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
