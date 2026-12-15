import { describe, expect, it } from "vitest";
import {
    classifyIntent,
    evaluateAt,
    evaluateWith,
    parseUnitExpression,
} from "../src/input/intent.js";

describe("evaluateWith", () => {
    it("evaluates the four operations with precedence", () => {
        expect(evaluateAt("2+3*4", 0)).toBe(14);
        expect(evaluateAt("(2+3)*4", 0)).toBe(20);
        expect(evaluateAt("10-2-3", 0)).toBe(5);
        expect(evaluateAt("8/2/2", 0)).toBe(2);
        expect(evaluateAt("6/2*3", 0)).toBe(9);
    });

    it("supports implicit multiplication", () => {
        expect(evaluateAt("2x", 3)).toBe(6);
        expect(evaluateAt("2(3)", 0)).toBe(6);
        expect(evaluateAt("x sin(0)", 1)).toBe(0);
        expect(evaluateAt("2pi", 0)).toBeCloseTo(2 * Math.PI);
    });

    it("supports unary signs and right-associative powers", () => {
        expect(evaluateAt("-x", 3)).toBe(-3);
        expect(evaluateAt("+x", 3)).toBe(3);
        expect(evaluateAt("--x", 3)).toBe(3);
        expect(evaluateAt("2^3^2", 0)).toBe(512);
        expect(evaluateAt("2^-1", 0)).toBe(0.5);
    });

    it("calls known functions and rejects unknown ones", () => {
        expect(evaluateAt("sin(0)", 0)).toBe(0);
        expect(evaluateAt("cos(0)", 0)).toBe(1);
        expect(evaluateAt("sqrt(9)", 0)).toBe(3);
        expect(evaluateAt("sec(0)", 0)).toBe(1);
        expect(evaluateAt("csc(pi/2)", 0)).toBe(1);
        expect(evaluateAt("cot(pi/4)", 0)).toBeCloseTo(1);
        expect(evaluateAt("arcsin(0)", 0)).toBe(0);
        expect(evaluateAt("arccos(1)", 0)).toBe(0);
        expect(evaluateAt("arctan(0)", 0)).toBe(0);
        expect(evaluateAt("sinh(0)", 0)).toBe(0);
        expect(evaluateAt("cosh(0)", 0)).toBe(1);
        expect(evaluateAt("tanh(0)", 0)).toBe(0);
        expect(evaluateAt("ln(e)", 0)).toBe(1);
        expect(evaluateAt("log(100)", 0)).toBe(2);
        expect(evaluateAt("exp(0)", 0)).toBe(1);
        expect(evaluateAt("abs(-3)", 0)).toBe(3);
        expect(evaluateAt("floor(1.7)", 0)).toBe(1);
        expect(evaluateAt("ceil(1.2)", 0)).toBe(2);
        expect(Number.isNaN(evaluateAt("foo(1)", 0))).toBe(true);
    });

    it("evaluates a bare function name against x", () => {
        expect(evaluateAt("sin", 0)).toBe(0);
        expect(evaluateWith("sin", { x: Math.PI / 2 })).toBe(1);
        expect(evaluateWith("sin", {})).toBe(0);
    });

    it("resolves variables and constants", () => {
        expect(evaluateWith("x+y", { x: 1, y: 2 })).toBe(3);
        expect(evaluateAt("pi", 0)).toBeCloseTo(Math.PI);
        expect(evaluateAt("e", 0)).toBeCloseTo(Math.E);
        expect(Number.isNaN(evaluateAt("z", 0))).toBe(true);
    });

    it("tolerates missing parentheses and empty input", () => {
        expect(evaluateAt("(2+3", 0)).toBe(5);
        expect(evaluateAt("sin(0", 0)).toBe(0);
        expect(Number.isNaN(evaluateAt("", 0))).toBe(true);
    });

    it("reads scientific notation and skips unknown glyphs", () => {
        expect(evaluateAt("1e3", 0)).toBe(1000);
        expect(evaluateAt("2e", 0)).toBeCloseTo(2 * Math.E);
        expect(evaluateAt("2$3", 0)).toBe(6);
        expect(evaluateAt(".5", 0)).toBe(0.5);
    });

    it("returns the finite prefix when trailing tokens remain", () => {
        expect(evaluateAt("2 ) 3", 0)).toBe(2);
        expect(Number.isNaN(evaluateAt(") 2", 0))).toBe(true);
    });
});

describe("parseUnitExpression", () => {
    it("parses simple and mixed conversions", () => {
        expect(parseUnitExpression("5 km in m")?.value).toBe(5000);
        expect(parseUnitExpression("5 km + 300 m in miles")?.unit.symbol).toBe("mi");
        expect(parseUnitExpression("10 m - 3 m in cm")?.value).toBe(700);
        expect(parseUnitExpression("5 km to m")?.value).toBe(5000);
    });

    it("matches unit names and aliases case-insensitively", () => {
        expect(parseUnitExpression("5 km in MILES")?.unit.symbol).toBe("mi");
        expect(parseUnitExpression("5 km in kilometer")?.unit.symbol).toBe("km");
    });

    it("returns null for anything it cannot read", () => {
        expect(parseUnitExpression("5 km")).toBeNull();
        expect(parseUnitExpression("in miles")).toBeNull();
        expect(parseUnitExpression("5 km in")).toBeNull();
        expect(parseUnitExpression("abc in miles")).toBeNull();
        expect(parseUnitExpression("5 km in flurps")).toBeNull();
        expect(parseUnitExpression("5 km + 3 flurps in miles")).toBeNull();
    });
});

describe("classifyIntent", () => {
    it("treats empty input as an empty solve", () => {
        expect(classifyIntent("   ")).toEqual({ kind: "solve", expression: "" });
    });

    it("detects LaTeX", () => {
        expect(classifyIntent("\\frac{1}{2}")).toMatchObject({
            kind: "latex",
            expression: "\\frac{1}{2}",
            editorLatex: "\\frac{1}{2}",
        });
        expect(classifyIntent("x^{2}").kind).toBe("latex");
    });

    it("parses graph requests", () => {
        expect(classifyIntent("graph y=x^2, y=x")).toMatchObject({
            kind: "graph",
            graph: ["y=x^2", "y=x"],
        });
        expect(classifyIntent("GRAPH sin(x)").graph).toEqual(["sin(x)"]);
    });

    it("rewrites percentage phrases", () => {
        expect(classifyIntent("15% of 200")).toMatchObject({
            kind: "solve",
            expression: "0.15*200",
            category: "arithmetic",
            detail: "15% of 200",
        });
        expect(classifyIntent("12.5% of 80").expression).toBe("0.125*80");
    });

    it("computes unit conversions", () => {
        const intent = classifyIntent("5 km + 300 m in miles");
        expect(intent.kind).toBe("convert");
        expect(intent.detail).toMatch(/mi$/);
        expect(intent.result?.raw).toMatch(/mi$/);
        expect(intent.result?.steps).toHaveLength(1);
    });

    it("falls back to a solve when the conversion cannot be read", () => {
        expect(classifyIntent("5 km in flurps").kind).toBe("solve");
        expect(classifyIntent("5 km + 3 flurps in miles").kind).toBe("solve");
    });

    it("formats an infinite conversion value", () => {
        const huge = "9".repeat(309);
        const intent = classifyIntent(`${huge} km in m`);
        expect(intent.kind).toBe("convert");
        expect(intent.detail).toBe("Infinity m");
    });

    it("computes sums and products", () => {
        expect(classifyIntent("sum from k=1 to 5 of k").result?.raw).toBe("15");
        expect(classifyIntent("product from k=1 to 4 of k").result?.raw).toBe("24");
        expect(classifyIntent("sum from x=1 to 3 of x^2").result?.raw).toBe("14");
        expect(classifyIntent("sum from k=1 to 5 of k").result?.resultLatex).toContain("\\sum");
        expect(classifyIntent("product from k=1 to 3 of 2").result?.resultLatex).toContain(
            "\\prod",
        );
        // Regression: the evaluator used to drop addition and subtraction.
        expect(classifyIntent("sum from k=1 to 3 of k+1").result?.raw).toBe("9");
        expect(Number(classifyIntent("integral from 0 to 1 of x+1").result?.raw)).toBeCloseTo(
            1.5,
            3,
        );
    });

    it("declines a series that is too long or cannot be evaluated", () => {
        expect(classifyIntent("sum from k=1 to 20000 of k")).toMatchObject({
            kind: "statistics",
            category: "statistics",
        });
        expect(classifyIntent("sum from k=0 to 2 of 1/k").result).toBeUndefined();
        expect(classifyIntent("product from k=1 to 10000 of k").result).toBeUndefined();
    });

    it("routes statistics phrases", () => {
        expect(classifyIntent("mean of 4, 8, 15").expression).toBe("mean(4, 8, 15)");
        expect(classifyIntent("MIN of 3, 1").expression).toBe("min(3, 1)");
        expect(classifyIntent("std of ,").expression).toBe("std()");
    });

    it("routes derivatives", () => {
        expect(classifyIntent("derivative of x^2")).toMatchObject({
            kind: "derivative",
            expression: "d/dx (x^2)",
            category: "calculus",
        });
        expect(classifyIntent("differentiate x^3").expression).toBe("d/dx (x^3)");
    });

    it("computes bounded integrals and keeps unbounded ones", () => {
        const integral = classifyIntent("integral from 0 to 1 of x^2");
        expect(integral.kind).toBe("integral");
        expect(Number(integral.result?.raw)).toBeCloseTo(1 / 3, 3);
        expect(integral.detail).toContain("\u2248");

        const unbounded = classifyIntent("integral of x^2");
        expect(unbounded.result).toBeUndefined();
        expect(unbounded.expression).toBe("integral (of x^2)");
    });

    it("declines an integral that cannot be evaluated numerically", () => {
        expect(classifyIntent("integral from 0 to 1 of 1/x").result).toBeUndefined();
        expect(classifyIntent("integral from -1 to 1 of 1/x").result).toBeUndefined();
        expect(classifyIntent(`integral from 0 to ${"9".repeat(309)} of x`).result).toBeUndefined();
    });

    it("computes limits", () => {
        const finite = classifyIntent("limit of x as x goes to 2");
        expect(Number(finite.result?.raw)).toBeCloseTo(2, 4);
        expect(finite.detail).toBe("x \u2192 2");

        const atInfinity = classifyIntent("limit of 1/x as x approaches infinity");
        expect(Number(atInfinity.result?.raw)).toBeCloseTo(0, 5);
        expect(atInfinity.detail).toBe("x \u2192 \u221E");

        expect(classifyIntent("limit of 1/x as x \u2192 \u221e").result).toBeDefined();
        expect(classifyIntent("limit of 1/x as x \u2192 inf").result).toBeDefined();
        expect(classifyIntent("limit of 1/x as x \u2192 oo").result).toBeDefined();
    });

    it("declines limits that do not converge", () => {
        expect(classifyIntent("limit of x as x goes to infinity").result).toBeUndefined();
        expect(classifyIntent("limit of x^400 as x goes to infinity").result).toBeUndefined();
        expect(classifyIntent("limit of 1/x as x approaches 0").result).toBeUndefined();
        expect(classifyIntent("limit of sqrt(x) as x goes to 0").result).toBeUndefined();
        expect(classifyIntent("limit of x as x goes to banana").result).toBeUndefined();
    });

    it("routes simplify, solve-for and plain expressions", () => {
        expect(classifyIntent("simplify 2(x+1)")).toEqual({
            kind: "simplify",
            expression: "2(x+1)",
        });
        expect(classifyIntent("simplifies x+x").expression).toBe("x+x");
        expect(classifyIntent("solve 2x+3=7 for x")).toEqual({
            kind: "solve",
            expression: "2x+3=7",
        });
        expect(classifyIntent("2+3")).toEqual({ kind: "solve", expression: "2+3" });
    });
});
