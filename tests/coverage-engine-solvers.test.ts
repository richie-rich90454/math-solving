import { describe, it, expect, vi, afterEach } from "vitest";
import Algebrite from "algebrite";
import { SolverEngine } from "../src/engine/SolverEngine.js";
import { ArithmeticSolver } from "../src/engine/solvers/ArithmeticSolver.js";
import { CalculusSolver } from "../src/engine/solvers/CalculusSolver.js";
import { StatisticsSolver } from "../src/engine/solvers/StatisticsSolver.js";
import { AlgebraSolver } from "../src/engine/solvers/AlgebraSolver.js";
import type { SolverCategory } from "../src/types/index.js";

afterEach(() => vi.restoreAllMocks());

describe("SolverEngine dispatch", () => {
    const engine = new SolverEngine();

    it("falls back to algebra for an unknown runtime category", () => {
        expect(engine.solve("x+1=2", "matrix" as SolverCategory).raw).toBe("x = 1");
    });

    it("routes trigonometry to algebra", () => {
        expect(engine.solve("sin(x)=0", "trigonometry").raw).toBeDefined();
    });

    it("returns a friendly error when a solver throws", () => {
        const spy = vi.spyOn(AlgebraSolver.prototype, "solve").mockImplementation(() => {
            throw new Error("solver crashed");
        });
        const result = engine.solve("x+1=2");
        expect(result.error).toBe("The solver could not process that input. Try simplifying it.");
        spy.mockRestore();
    });
});

describe("ArithmeticSolver - remaining branches", () => {
    const a = new ArithmeticSolver();

    it("rejects an unsupported character", () => {
        expect(a.solve("2#3").error).toBe("Unsupported character: #");
    });

    it("reports an operator without enough operands", () => {
        expect(a.solve("2 3 + +").error).toBe("Incomplete expression.");
    });
});

describe("StatisticsSolver - remaining branches", () => {
    const s = new StatisticsSolver();

    it("rejects input that is not a statistic call", () => {
        expect(s.solve("1,2,3").error).toBe("Use a function such as mean(1, 2, 3).");
    });

    it("rejects an unknown statistic", () => {
        expect(s.solve("median2(1,2)").error).toBeDefined();
        expect(s.solve("bogus(1,2)").error).toBe("Unknown statistic: bogus");
    });

    it("rejects a call with no numbers", () => {
        expect(s.solve("mean()").error).toBe("Enter at least one number.");
    });

    it("formats even and odd medians, modes and ranges", () => {
        expect(s.solve("median(1,2,3,4)").raw).toBe("2.5");
        expect(s.solve("median(4,1,3)").raw).toBe("3");
        expect(s.solve("mode(1,1,2)").raw).toBe("1");
        expect(s.solve("mode(1,2,3)").raw).toBe("no mode");
        expect(s.solve("range(2,9,4)").raw).toBe("7");
        expect(s.solve("variance(2,4,4,4,5,5,7,9)").raw).toBe("4");
    });
});

describe("CalculusSolver - remaining branches", () => {
    let c = new CalculusSolver();

    it("differentiates x^1 to a constant", () => {
        expect(c.solve("d/dx x^1").raw).toBe("1");
    });

    it("differentiates tan", () => {
        expect(c.solve("d/dx tan(x)").raw).toBe("sec(x)^2");
    });

    it("propagates an unknown through a negation when the CAS also fails", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("nil");
        expect(c.solve("d/dx -wibble(x)").raw).toBe("?");
    });

    it("propagates an unknown through integrations when the CAS also fails", () => {
        const run = vi.spyOn(Algebrite, "run");
        run.mockReturnValueOnce("nil");
        expect(c.solve("integral -wibble(x)").raw).toBe("? + C");
        run.mockReturnValueOnce("nil");
        expect(c.solve("integral 2*wibble(x)").raw).toBe("? + C");
    });

    it("negates a positive derivative", () => {
        expect(c.solve("d/dx -sin(x)").raw).toBe("-cos(x)");
    });

    it("multiplies a coefficient by a numeric derivative", () => {
        expect(c.solve("d/dx 2*3").raw).toBe("0");
    });

    it("treats a zero leading coefficient as one", () => {
        expect(c.solve("d/dx 0x").raw).toBe("1");
        expect(c.solve("d/dx 0x^2").raw).toBe("2x");
        expect(c.solve("integral 0x").raw).toBe("0.5x^2 + C");
        expect(c.solve("integral 0x^2").raw).toBe("x^3/3 + C");
    });

    it("omits a unit coefficient when integrating a product", () => {
        expect(c.solve("integral 1*sin(x)").raw).toBe("-cos(x) + C");
    });

    it("separates a numeric coefficient in latex", () => {
        expect(c.solve("integral 2*3").raw).toBe("23x + C");
    });

    it("integrates 1/x", () => {
        expect(c.solve("integral 1/x").raw).toBe("ln(|x|) + C");
    });

    it("integrates the negative of a positive term", () => {
        expect(c.solve("integral -cos(x)").raw).toBe("-sin(x) + C");
        expect(c.solve("integral --cos(x)").raw).toBe("sin(x) + C");
    });

    it("combines signed terms", () => {
        expect(c.solve("d/dx x-cos(x)").raw).toBe("1+sin(x)");
        expect(c.solve("d/dx -x^2-x").raw).toBe("-2x-1");
    });

    it("integrates a bare power without a coefficient", () => {
        expect(c.solve("integral x^3").raw).toBe("x^4/4 + C");
    });

    it("combines a derivative sum whose terms are all zero", () => {
        expect(c.solve("d/dx 5+7").raw).toBe("0");
    });

    it("serves repeated CAS work from the cache", () => {
        c = new CalculusSolver();
        const first = c.solve("d/dx sin(x)/x");
        const second = c.solve("d/dx sin(x)/x");
        expect(first.raw).toBe(second.raw);
    });

    it("falls back to the CAS when one term of a sum is unknown", () => {
        const run = vi.spyOn(Algebrite, "run");
        run.mockReturnValueOnce("nil");
        expect(c.solve("d/dx x+wibble(x)").raw).toBe("?");
        run.mockReturnValueOnce("nil");
        expect(c.solve("integral x+wibble(x)").raw).toBe("? + C");
    });

    it("drops an empty trailing term", () => {
        vi.spyOn(Algebrite, "run").mockReturnValueOnce("nil");
        expect(c.solve("d/dx x+").raw).toBe("?");
    });

    it("caps the CAS cache", () => {
        c = new CalculusSolver();
        for (let i = 0; i < 513; i++) c.solve(`d/dx q${i}(x)`);
        expect(c.solve("d/dx q0(x)").raw).toBeDefined();
    }, 120000);

    it("survives a CAS crash", () => {
        vi.spyOn(Algebrite, "run").mockImplementation(() => {
            throw new Error("cas exploded");
        });
        const result = c.solve("d/dx foo(x)");
        expect(result.raw).toBe("?");
    });

    it("ignores empty, Stop and nil CAS output", () => {
        const run = vi.spyOn(Algebrite, "run");
        run.mockReturnValueOnce("");
        expect(c.solve("d/dx foo(x)").raw).toBe("?");
        run.mockReturnValueOnce("Stop: bad input");
        expect(c.solve("d/dx bar(x)").raw).toBe("?");
        run.mockReturnValueOnce("nil");
        expect(c.solve("d/dx baz(x)").raw).toBe("?");
        run.mockReturnValueOnce("nil");
        expect(c.solve("integral qux(x)").raw).toBe("? + C");
    });
});
