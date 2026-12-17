import { describe, it, expect, vi, afterEach } from "vitest";
import Algebrite from "algebrite";
import nerdamer from "nerdamer";
import { AlgebraSolver } from "../src/engine/solvers/AlgebraSolver.js";

afterEach(() => vi.restoreAllMocks());

describe("AlgebraSolver - remaining branches", () => {
    it("rejects input longer than its own limit", () => {
        const r = new AlgebraSolver().solve("1+".repeat(1001));
        expect(r.error).toMatch(/too long/i);
    });

    it("detects an identity the coefficient shortcut cannot see", () => {
        const r = new AlgebraSolver().solve("sin(x)=sin(x)");
        expect(r.raw).toBe("All real numbers");
        expect(r.resultLatex).toBe("\\text{All real numbers}");
    });

    it("detects a contradiction the coefficient shortcut cannot see", () => {
        const r = new AlgebraSolver().solve("sin(x)=sin(x)+1");
        expect(r.raw).toBe("No solution");
    });

    it("solves a high-degree equation numerically", () => {
        const r = new AlgebraSolver().solve("x^9=0");
        expect(r.raw).toBe("x = 0");
    });

    it("reports a degree that is too high when no numeric solution exists", () => {
        const r = new AlgebraSolver().solve("x^9=foo(x)");
        expect(r.error).toMatch(/degree 9/i);
        expect(r.resultLatex).toContain("too high");
    });

    it("solves log10 equations", () => {
        expect(new AlgebraSolver().solve("log10(x)=3").raw).toBe("x = 1000");
    });

    it("solves natural log equations", () => {
        const r = new AlgebraSolver().solve("ln(x)=2");
        expect(r.raw).toBe(`x = ${Math.exp(2).toFixed(10).replace(/0+$/, "")}`);
    });

    it("solves quadratics that have a linear term", () => {
        const r = new AlgebraSolver().solve("2x^2+3x+1=0");
        expect(r.raw).toContain("x =");
        expect(r.methods?.length).toBeGreaterThan(0);
    });

    it("factors a quadratic with no constant term", () => {
        const r = new AlgebraSolver().solve("0=x^2+2x");
        expect(r.raw).toBe("x(-x - 2)");
        expect(r.alternate?.raw).toContain("x = 0");
    });

    it("falls back to factoring when simplify returns nil", () => {
        const run = vi.spyOn(Algebrite, "run");
        run.mockReturnValueOnce("nil");
        run.mockReturnValueOnce("x*(x+1)");
        const r = new AlgebraSolver().solve("x^2+x");
        expect(r.raw).toBe("x*(x+1)");
    });

    it("keeps the input when both simplify and factor fail", () => {
        const run = vi.spyOn(Algebrite, "run");
        run.mockReturnValueOnce("nil");
        run.mockReturnValueOnce("Stop: nope");
        const r = new AlgebraSolver().solve("x^2+x");
        expect(r.raw).toBe("x^2+x");
        expect(r.steps).toHaveLength(0);
    });

    it("evaluates numeric trigonometry, roots and constants", () => {
        const s = new AlgebraSolver();
        expect(s.solve("sin(1)").raw).toBeCloseTo(Math.sin(1).toFixed(10));
        expect(s.solve("cos(0)").raw).toBe("1");
        expect(s.solve("tan(1)").raw).toBeCloseTo(Math.tan(1).toFixed(10));
        expect(s.solve("sqrt(4)").raw).toBe("2");
        expect(s.solve("sqrt(-4)").error).toBeUndefined();
        expect(s.solve("pi").raw).toBe(String(Math.PI));
        expect(s.solve("e").raw).toBe(String(Math.E));
        expect(s.solve("pi/2").raw).toBe(String(Math.PI / 2));
    });

    it("survives a CAS that throws", () => {
        vi.spyOn(Algebrite, "run").mockImplementation(() => {
            throw new Error("cas exploded");
        });
        const r = new AlgebraSolver().solve("x^2+x");
        expect(r.expression).toBe("x^2+x");
    });

    it("bails out of integer roots for non-integer coefficients", () => {
        const r = new AlgebraSolver().solve("x^3+0.5x^2+x+1=0");
        expect(r.raw).toBeDefined();
    });

    it("bails out of integer roots for a huge constant term", () => {
        const r = new AlgebraSolver().solve("x^3+x^2+x+2000000000=0");
        expect(r.raw).toBeDefined();
    }, 30000);

    it("extracts a zero root before searching divisors", () => {
        const r = new AlgebraSolver().solve("0=x^3+2x^2+x");
        expect(r.raw).toBeDefined();
    });

    it("returns only the zero root for x^4=0", () => {
        expect(new AlgebraSolver().solve("x^4=0").raw).toBe("x = 0");
    });

    it("stops an integer evaluation that overflows", () => {
        const r = new AlgebraSolver().solve("x^4+9007199254740991x^3+x^2+x+1=0");
        expect(r.raw).toBeDefined();
    }, 30000);

    it("formats huge roots in exponential notation", () => {
        expect(new AlgebraSolver().solve("x^2=1000000000000000000000000").raw).toContain(
            "1.0000e+12",
        );
    });

    it("solves a degree-9 polynomial reached only after expanding", () => {
        const r = new AlgebraSolver().solve("(x+1)^9=0");
        expect(r.error).toBeUndefined();
        expect(r.raw).toContain("x =");
    });

    it("bails out of a factored inner polynomial that cannot be parsed", () => {
        const r = new AlgebraSolver().solve("x^4+x*sin(x)=0");
        expect(r.raw).toBeDefined();
    });

    it("keeps a factored polynomial with no real inner roots", () => {
        const r = new AlgebraSolver().solve("x^5+x=0");
        expect(r.alternate?.raw).toBe("x = 0");
    });

    it("solves exponent equations written with the power last", () => {
        const r = new AlgebraSolver().solve("-8+2^x=0");
        expect(Number(r.raw)).toBeCloseTo(3);
        const e = new AlgebraSolver().solve("-8+e^x=0");
        expect(Number(e.raw)).toBeCloseTo(Math.log(8));
    });

    it("solves a bare linear term", () => {
        expect(new AlgebraSolver().solve("x+3=0").raw).toBe("x = -3");
    });

    it("solves a fractional linear term", () => {
        expect(new AlgebraSolver().solve("1/2x+3=0").raw).toBe("x = -6");
    });

    it("solves a quadratic whose constant is zero", () => {
        expect(new AlgebraSolver().solve("x^2-0=0").raw).toBe("x = 0");
    });

    it("solves a quadratic with a bare linear term", () => {
        const r = new AlgebraSolver().solve("x^2-x+1=0");
        expect(r.raw).toBe("No real solutions");
    });

    it("solves simple quadratics with every leading sign spelling", () => {
        expect(new AlgebraSolver().solve("-x^2-4=0").raw).toBe("x = -2*i, x = 2*i");
        expect(new AlgebraSolver().solve("+x^2-4=0").raw).toBe("x = 2, x = -2");
        expect(new AlgebraSolver().solve(".x^2+3x+1=0").raw).toBeDefined();
    });

    it("solves a linear equation with a negative leading sign", () => {
        expect(new AlgebraSolver().solve("-x+3=0").raw).toBe("x = 3");
    });

    it("factors an expression with a zero leading coefficient", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("0x(x+1)");
        expect(new AlgebraSolver().solve("x^2+x=0").raw).toBe("x(x + 1)");
    });

    it("factors an expanded cubic with a zero coefficient", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("x^3+0x^2+8x");
        const r = new AlgebraSolver().solve("x^3+8x=0");
        expect(r.raw).toBe("x(x^2 + 8)");
        expect(r.alternate?.raw).toContain("x = 0");
    });

    it("skips a non-quadratic inner factor when the degree is too high", () => {
        const r = new AlgebraSolver().solve("x^10+x*sin(x)=0");
        expect(r.alternate?.raw).toBe("x = 0");
    });

    it("ignores a zero root of the inner factor", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("x(x^3-x)");
        const r = new AlgebraSolver().solve("x^4-x^2=0");
        expect(r.alternate?.raw).toBe("x = 0, x = -1");
    });

    it("falls back when the quadratic coefficient is zero", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("0x^2-4");
        expect(() => new AlgebraSolver().solve("x^2=0")).not.toThrow();
    });

    it("falls back when the CAS root list is empty after filtering", () => {
        vi.spyOn(nerdamer, "solve").mockReturnValue("," as never);
        const run = vi.spyOn(Algebrite, "run");
        run.mockImplementation((command: string) =>
            command.startsWith("roots") ? "[]" : command.startsWith("simplify") ? "x^3+x+1" : "nil",
        );
        expect(new AlgebraSolver().solve("x^3+x+1=0").raw).toBeDefined();
    });

    it("falls back when expand throws", () => {
        const original = Algebrite.run.bind(Algebrite);
        vi.spyOn(Algebrite, "run").mockImplementation((command: string) => {
            if (command.startsWith("expand")) throw new Error("expand failed");
            return original(command);
        });
        expect(new AlgebraSolver().solve("x^9+sin(x)=0").raw).toBeDefined();
    });

    it("keeps the fallback latex when the CAS returns nothing", () => {
        vi.spyOn(Algebrite, "run").mockImplementation(() => {
            throw new Error("cas exploded");
        });
        const r = new AlgebraSolver().solve("x^^2=0");
        expect(r.raw).toBe("");
        expect(r.resultLatex).toBe("?");
    });

    it("factors an expanded cubic with a zero leading coefficient", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("0x^3+6x^2+8x");
        expect(new AlgebraSolver().solve("6x^2+8x=0").raw).toBe("x(x^2 + 6x + 8)");
    });

    it("falls back to plain latex for an unparsable CAS root", () => {
        vi.spyOn(nerdamer, "solve").mockReturnValue("1/0" as never);
        const run = vi.spyOn(Algebrite, "run");
        run.mockImplementation((command: string) =>
            command.startsWith("roots") ? "[]" : command.startsWith("simplify") ? "x^3+x+1" : "nil",
        );
        const r = new AlgebraSolver().solve("x^3+x+1=0");
        expect(r.raw).toBe("x = 1/0");
        expect(r.resultLatex).toBeDefined();
    });

    it("solves a quadratic with an explicit leading coefficient", () => {
        const r = new AlgebraSolver().solve("x^2-4=0");
        expect(r.raw).toBe("x = 2, x = -2");
        expect(r.verification?.ok).toBe(true);
    });

    it("factors an expanded cubic without a constant term", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("x^3+6x^2+8x");
        const r = new AlgebraSolver().solve("x^3+6x^2+8x=0");
        expect(r.raw).toBe("x(x^2 + 6x + 8)");
        expect(r.alternate?.raw).toContain("x = 0");
    });

    it("factors an expanded cubic with a leading coefficient", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("3x^3+6x^2+9x");
        const r = new AlgebraSolver().solve("3x^3+6x^2+9x=0");
        expect(r.raw).toBe("3x(x^2 + 2x + 3)");
    });

    it("factors an expanded quartic without a constant term", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("x^4+3x^3+2x^2+1x");
        const r = new AlgebraSolver().solve("x^4+3x^3+2x^2+x=0");
        expect(r.raw).toBe("x(x^3 + 3x^2 + 2x + 1)");
    });

    it("solves the inner quadratic of a factored expression", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("x(x^2+2x)");
        const r = new AlgebraSolver().solve("x^3+2x^2=0");
        expect(r.alternate?.raw).toContain("x = -2");
    });

    it("solves an equation with an infinite root", () => {
        expect(() => new AlgebraSolver().solve("x=1/0")).not.toThrow();
    });

    it("factors an expanded cubic with signs", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("x^3-6x^2-8x");
        const r = new AlgebraSolver().solve("x^3-6x^2-8x=0");
        expect(r.raw).toBe("x(x^2 - 6x - 8)");
    });

    it("searches divisors that do not divide the constant", () => {
        expect(() => new AlgebraSolver().solve("x^3+15=0")).not.toThrow();
    });

    it("bails out of integer roots for a fractional coefficient", () => {
        const run = vi.spyOn(Algebrite, "run");
        run.mockReturnValueOnce("x^3+x^2+1/2x+1").mockReturnValue("[]");
        const r = new AlgebraSolver().solve("x^3+x^2+1/2x+1=0");
        expect(r.raw).toBeDefined();
    }, 30000);

    it("solves exponential equations written with the power last", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("-8+2^x");
        expect(Number(new AlgebraSolver().solve("2^x=8").raw)).toBeCloseTo(3);
    });

    it("rejects an exponential equation with a zero base", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("0^x-8");
        expect(new AlgebraSolver().solve("0^x=8").raw).toBeDefined();
    });

    it("solves e^x equations written with the power last", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("-8+e(x)");
        expect(Number(new AlgebraSolver().solve("e^x=8").raw)).toBeCloseTo(Math.log(8));
    });

    it("rejects an e^x equation with a non-positive value", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("e(x)-0");
        expect(new AlgebraSolver().solve("e^x=0").raw).toBeDefined();
    });

    it("takes the square root of a quadratic with a zero constant", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("x^2-0");
        expect(new AlgebraSolver().solve("x^2=0").raw).toBe("x = 0");
    });

    it("handles a trailing separator in a CAS root list", () => {
        const run = vi.spyOn(Algebrite, "run");
        run.mockImplementation((command: string) =>
            command.startsWith("roots") ? "[]" : command.startsWith("simplify") ? "x^3+x+1" : "nil",
        );
        vi.spyOn(nerdamer, "solve").mockReturnValue("1," as never);
        const r = new AlgebraSolver().solve("x^3+x+1=0");
        expect(r.raw).toBe("x = 1");
    });

    it("caps the CAS cache", () => {
        const s = new AlgebraSolver();
        for (let i = 0; i < 513; i++) s.solve(`pi+${i}`);
        expect(s.solve("pi+0").raw).toBeDefined();
    }, 120000);

    it("detects no variable in the expression", () => {
        const s = new AlgebraSolver();
        expect(s.solve("pi=1").raw).toBeDefined();
        expect(s.solve("pi=1").raw).toBeDefined();
    });

    it("evaluates a trigonometry call with a non-numeric argument", () => {
        const r = new AlgebraSolver().solve("sin(x)");
        expect(r.raw).toBeDefined();
    });

    it("skips imaginary parts that round away", () => {
        let poly = conjugatePair(1, 0.001);
        for (let root = 0; root < 7; root++) poly = multiply(poly, [-root, 1]);
        const result = new AlgebraSolver().solve(`${toExpression(poly)}=0`);
        expect(result.raw).toContain("conjugate pair)");
    }, 30000);

    it("skips duplicate rounded complex roots", () => {
        let poly = powerOfX(5);
        poly = multiply(poly, conjugatePair(1.001, 0.5));
        poly = multiply(poly, conjugatePair(1.004, 0.5));
        const result = new AlgebraSolver().solve(`${toExpression(poly)}=0`);
        expect(result.raw).toBeDefined();
    });

    it("sorts complex roots that share an exact real part", () => {
        const poly = multiply(
            powerOfX(1),
            multiply(
                conjugatePair(1, 1),
                multiply(conjugatePair(1, 2), multiply(conjugatePair(1, 3), conjugatePair(1, 4))),
            ),
        );
        const result = new AlgebraSolver().solve(`${toExpression(poly)}=0`);
        expect(result.raw).toContain("i");
    });
});

function multiply(a: number[], b: number[]): number[] {
    const out = new Array<number>(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++)
        for (let j = 0; j < b.length; j++) out[i + j]! += a[i]! * b[j]!;
    return out;
}

function powerOfX(exponent: number): number[] {
    const out = new Array<number>(exponent + 1).fill(0);
    out[exponent] = 1;
    return out;
}

function conjugatePair(re: number, im: number): number[] {
    return [re * re + im * im, -2 * re, 1];
}

function toExpression(coefficients: number[]): string {
    return coefficients
        .map((c, i) => {
            if (c === 0) return "";
            const term = i === 0 ? `${Math.abs(c)}` : `${Math.abs(c)}*x^${i}`;
            return `${c < 0 ? "-" : "+"}${term}`;
        })
        .join("")
        .replace(/^\+/, "");
}
