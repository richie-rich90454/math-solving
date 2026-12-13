import { describe, it, expect } from "vitest";
import { ArithmeticSolver } from "../src/engine/solvers/ArithmeticSolver.js";

const a = new ArithmeticSolver();

describe("ArithmeticSolver - extended syntax", () => {
    it("implicit multiplication with parentheses", () => expect(a.solve("2(3+4)").raw).toBe("14"));
    it("adjacent parentheses", () => expect(a.solve("(2+3)(4+5)").raw).toBe("45"));
    it("constant pi", () => expect(parseFloat(a.solve("2pi").raw)).toBeCloseTo(2 * Math.PI, 6));
    it("constant e", () => expect(parseFloat(a.solve("2e").raw)).toBeCloseTo(2 * Math.E, 6));
    it("scientific notation", () => expect(a.solve("1e3+2e3").raw).toBe("3000"));
    it("negative exponent", () => expect(a.solve("2.5e-3").raw).toBe("0.0025"));
    it("unary plus", () => expect(a.solve("+5").raw).toBe("5"));
    it("double plus", () => expect(a.solve("2++3").raw).toBe("5"));
    it("trailing decimal point", () => expect(a.solve("2.+1").raw).toBe("3"));
    it("unicode pi", () => expect(parseFloat(a.solve("2π").raw)).toBeCloseTo(2 * Math.PI, 6));
    it("binds unary minus looser than exponentiation", () => {
        expect(a.solve("-2^2").raw).toBe("-4");
        expect(a.solve("-2^-2").raw).toBe("-0.25");
        expect(a.solve("2^-3^2").raw).toBe("0.001953125");
    });
    it("only superscripts the exponent in latex", () => {
        expect(a.solve("2^3+4").latex).toBe("2^{3}+4");
    });
});

describe("ArithmeticSolver - errors", () => {
    it("division by zero", () => {
        const r = a.solve("1/0");
        expect(r.error).toBeDefined();
        expect(r.raw).toBe("");
    });
    it("mismatched parentheses", () => expect(a.solve("(2+3").error).toBeDefined());
    it("extra closing parenthesis", () => expect(a.solve("2+3)").error).toBeDefined());
    it("incomplete expression", () => expect(a.solve("2+").error).toBeDefined());
    it("unsupported term", () => expect(a.solve("2abc").error).toBeDefined());
    it("empty input", () => expect(a.solve("").error).toBeDefined());
    it("does not crash on 0^0", () => expect(() => a.solve("0^0")).not.toThrow());
});
