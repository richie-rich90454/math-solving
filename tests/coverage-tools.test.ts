import { describe, expect, it } from "vitest";
import {
    UNIT_CATEGORIES,
    UnitConverter,
    convertMany,
    convertValue,
    evaluateUnitExpression,
    findUnit,
    matchesUnitQuery,
    rat,
} from "../src/tools/UnitConverter.js";
import type { Unit, UnitCategory } from "../src/tools/UnitConverter.js";
import { EquationRearranger } from "../src/tools/EquationRearranger.js";
import {
    chineseRemainder,
    gcd,
    isPrime,
    modInverse,
    modPow,
    primeFactors,
} from "../src/tools/NumberTheory.js";
import { MatrixCalculator } from "../src/tools/MatrixCalculator.js";
import { TriangleSolver } from "../src/tools/TriangleSolver.js";
import { SystemSolver } from "../src/tools/SystemSolver.js";
import {
    binomialCdf,
    binomialPmf,
    normalCdf,
    normalPdf,
    poissonCdf,
    poissonPmf,
} from "../src/tools/Distributions.js";
import {
    CONSTANTS,
    CONSTANT_DOMAINS,
    ELEMENTS,
    balanceEquation,
    computeMolarMass,
    constantsByDomain,
    elementByNumber,
    elementBySymbol,
    empiricalFormula,
    filterElements,
    formulaMass,
    hydrogenFromPh,
    matchesConstantQuery,
    matchesElementQuery,
    sortElements,
    stoichiometry,
} from "../src/science/index.js";
import { CONTENT_PAGES, getContentPage } from "../src/content/index.js";

describe("UnitConverter coverage", () => {
    const length = UNIT_CATEGORIES.find((category) => category.id === "length")!;

    it("builds rationals and rejects a zero denominator", () => {
        expect(rat(6, 4)).toEqual({ num: 3, den: 2 });
        expect(rat(1, -2)).toEqual({ num: -1, den: 2 });
        expect(rat(0, 5)).toEqual({ num: 0, den: 1 });
        expect(() => rat(1, 0)).toThrow(/denominator cannot be zero/);
    });

    it("falls back to the input value when a unit is unknown", () => {
        expect(convertValue(length, "nope", "m", 5)).toBe(5);
        expect(convertValue(length, "m", "nope", 5)).toBe(5);
    });

    it("returns no rows when the source unit is unknown", () => {
        expect(convertMany(length, "nope", 5)).toEqual([]);
    });

    it("finds units by id and by symbol", () => {
        expect(findUnit(length, "m")!.id).toBe("m");
        expect(findUnit(length, "µm")!.id).toBe("um");
        expect(findUnit(length, "zzz")).toBeUndefined();
    });

    it("matches every unit for a blank query", () => {
        expect(matchesUnitQuery(length.units[0]!, "   ")).toBe(true);
    });

    it("falls back to the unit fields for a unit outside the catalog", () => {
        const orphan: Unit = {
            id: "orphan",
            name: "Orphan",
            symbol: "or",
            aliases: ["stray"],
            system: "SI",
            era: "now",
            rarity: "common",
            factor: 1,
        };
        expect(matchesUnitQuery(orphan, "stray")).toBe(true);
        expect(matchesUnitQuery(orphan, "nope")).toBe(false);
    });

    it("rejects malformed arithmetic expressions", () => {
        expect(() => evaluateUnitExpression("5 km + 3 in m")).toThrow(/Unknown unit/);
        expect(() => evaluateUnitExpression("5 km + 3   - 2 m in m")).toThrow(/Unknown unit/);
        expect(() => evaluateUnitExpression(" + in m")).toThrow(/at least one quantity/);
        expect(() => evaluateUnitExpression("1e999 m in m")).toThrow(/Could not read the number/);
        expect(() => evaluateUnitExpression("5 km in zz")).toThrow(/Unknown unit/);
    });

    it("keeps the first unit when two units share a symbol", () => {
        const first: Unit = {
            id: "first",
            name: "First",
            symbol: "shared",
            aliases: [],
            system: "SI",
            era: "now",
            rarity: "common",
            factor: 1,
        };
        const second: Unit = { ...first, id: "second", name: "Second" };
        const category: UnitCategory = { id: "custom", name: "Custom", units: [first, second] };
        expect(findUnit(category, "shared")).toBe(first);
    });

    it("exposes the converter through the class", () => {
        expect(new UnitConverter().convert(length, "m", "km", 1000)).toBeCloseTo(1, 12);
    });
});

describe("EquationRearranger coverage", () => {
    const rearranger = new EquationRearranger();

    it("solves an equation with one root", () => {
        const result = rearranger.rearrange("x^2 - 2x + 1 = 0", "x");
        expect(result.error).toBeUndefined();
        expect(result.result).toBe("x = 1");
        expect(result.steps).toContain("Result: x = 1");
    });

    it("solves an equation with several roots and nested brackets", () => {
        const result = rearranger.rearrange("x^3 - 6x^2 + 11x - 6 = 0", "x");
        expect(result.error).toBeUndefined();
        expect(result.result).toBe("x = 3 or 2 or 1");
    });

    it("keeps commas that sit inside parentheses together", () => {
        const result = rearranger.rearrange("x = log(2, 8)", "x");
        expect(result.error).toBeUndefined();
        expect(result.result).toBe("x = 1/3");
    });

    it("tracks parentheses while splitting the root list", () => {
        const result = rearranger.rearrange("sin(x) = 1", "x");
        expect(result.error).toBeUndefined();
        expect(result.result).toBe("x = (1/2)*pi+2*_n*pi");
    });

    it("reports an identity", () => {
        const result = rearranger.rearrange("x = x", "x");
        expect(result.error).toBeUndefined();
        expect(result.result).toBe("x can be any value");
        expect(result.steps).toContain("The equation is true for every value of x.");
    });

    it("sets a bare expression equal to zero", () => {
        const result = rearranger.rearrange("x + 1", "x");
        expect(result.result).toBe("x = -1");
        expect(result.steps).toContain("Set the expression equal to zero: (x + 1) - (0) = 0");
    });

    it("validates the equation and variable", () => {
        expect(rearranger.rearrange("", "x").error).toBe("Equation is empty.");
        expect(rearranger.rearrange(undefined as unknown as string, "x").error).toBe(
            "Equation is empty.",
        );
        expect(rearranger.rearrange("x = 1", "").error).toMatch(/Invalid variable name/);
        expect(rearranger.rearrange("x = 1", undefined as unknown as string).error).toMatch(
            /Invalid variable name/,
        );
        expect(rearranger.rearrange("x = 1", "1x").error).toMatch(/Invalid variable name/);
        expect(rearranger.rearrange("x = y = 1", "x").error).toMatch(/at most one/);
        expect(rearranger.rearrange("= 3", "x").error).toBe("Left side of the equation is empty.");
    });

    it("treats an empty right side as a bare expression", () => {
        const result = rearranger.rearrange("x =", "x");
        expect(result.error).toBeUndefined();
        expect(result.result).toBe("x = 0");
    });

    it("reports a parser error from the algebra engine", () => {
        const result = rearranger.rearrange("x = )", "x");
        expect(result.error).toMatch(/opening bracket/);
    });

    it("reports no solution", () => {
        const result = rearranger.rearrange("1 = 0", "x");
        expect(result.error).toMatch(/No solution/);
    });
});

describe("NumberTheory coverage", () => {
    it("rejects invalid moduli and oversized CRT results", () => {
        expect(() => chineseRemainder([1], [1])).toThrow(/greater than 1/);
        expect(() =>
            chineseRemainder([999_999_936, 1_000_000_006], [999_999_937, 1_000_000_007]),
        ).toThrow(/safe integer/);
    });

    it("keeps modular helpers exact on negatives and large factors", () => {
        expect(modPow(-2, 5, 7)).toBe(3);
        expect(modInverse(-3, 11)).toBe(7);
        expect(primeFactors(2 * 3 * 5 * 7 * 11 * 13 * 17 * 19 * 23 * 29 * 31 * 37 * 41)).toEqual([
            2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41,
        ]);
        expect(isPrime(41)).toBe(true);
        expect(gcd(-8, -12)).toBe(4);
    });

    it("factors a semiprime whose divisor hides in the batched product", () => {
        // Exercise the retry path of Pollard rho across many semiprimes.
        const semiprimes: [number, number][] = [
            [104729, 104723],
            [1299709, 1299689],
            [15485863, 15485857],
            [32452843, 32452867],
        ];
        for (const [p, q] of semiprimes) {
            expect(primeFactors(p * q)).toEqual([Math.min(p, q), Math.max(p, q)]);
        }
    });

    it("factors prime powers and mixed composites", () => {
        for (const p of [41, 43, 97, 211, 1009, 5003]) {
            expect(primeFactors(p * p)).toEqual([p, p]);
        }
        expect(primeFactors(41 * 43 * 47)).toEqual([41, 43, 47]);
    });
});

describe("MatrixCalculator coverage", () => {
    const mc = new MatrixCalculator();

    it("handles a zero row in the determinant pivot search", () => {
        expect(
            mc.determinant([
                [0, 0],
                [0, 1],
            ]),
        ).toBe(0);
        expect(
            mc.determinant([
                [1, 0],
                [0, 0],
            ]),
        ).toBe(0);
    });

    it("swaps a pivot row and flips the determinant sign", () => {
        expect(
            mc.determinant([
                [0, 1],
                [1, 0],
            ]),
        ).toBe(-1);
    });

    it("inverts a matrix that needs a pivot swap and skips zero factors", () => {
        const inverse = mc.inverse([
            [0, 1],
            [1, 0],
        ]);
        expect(inverse).toEqual([
            [0, 1],
            [1, 0],
        ]);
        expect(
            mc.inverse([
                [1, 0],
                [0, 1],
            ]),
        ).toEqual([
            [1, 0],
            [0, 1],
        ]);
    });

    it("handles a 1x1 eigenvalue and an all-zero matrix", () => {
        expect(mc.eigenvalues([[5]])).toEqual([5]);
        expect(
            mc.eigenvalues([
                [0, 0],
                [0, 0],
            ]),
        ).toEqual([0, 0]);
    });

    it("returns the single real eigenvalue of a 3x3 with a complex pair", () => {
        const values = mc.eigenvalues([
            [0, -1, 0],
            [1, 0, 0],
            [0, 0, 2],
        ]);
        expect(values).toHaveLength(1);
        expect(values[0]!).toBeCloseTo(2, 8);
    });

    it("skips a zero factor in a matrix product", () => {
        expect(
            mc.multiply(
                [
                    [0, 1],
                    [1, 0],
                ],
                [
                    [1, 2],
                    [3, 4],
                ],
            ),
        ).toEqual([
            [3, 4],
            [1, 2],
        ]);
    });

    it("rejects empty-width and non-finite matrices", () => {
        expect(() => mc.determinant([[]])).toThrow(/at least one column/);
        expect(() => mc.determinant([[Number.NaN]])).toThrow(/non-finite/);
        const sparse = [[1, 2], undefined] as unknown as number[][];
        expect(() => mc.determinant(sparse)).toThrow(/ragged/);
    });

    it("handles a zero row while inverting", () => {
        expect(() =>
            mc.inverse([
                [1, 0],
                [0, 0],
            ]),
        ).toThrow(/singular/);
    });

    it("takes the negative Jacobi angle for a decreasing diagonal", () => {
        const values = mc.eigenvalues([
            [3, 1, 0, 0],
            [1, 2, 0, 0],
            [0, 0, 1, 0],
            [0, 0, 0, 1],
        ]);
        expect(values[0]!).toBeCloseTo(1, 8);
        expect(values[1]!).toBeCloseTo(1, 8);
        expect(values[2]!).toBeCloseTo((5 - Math.sqrt(5)) / 2, 8);
        expect(values[3]!).toBeCloseTo((5 + Math.sqrt(5)) / 2, 8);
    });
});

describe("SystemSolver coverage", () => {
    it("handles an all-zero row when equilibrating", () => {
        const solution = new SystemSolver().solve({
            coefficients: [
                [0, 0],
                [0, 1],
            ],
            constants: [1, 1],
            variables: ["x", "y"],
        });
        expect(solution.steps.join(" ")).toMatch(/no solution/);
    });
});

describe("TriangleSolver coverage", () => {
    const ts = new TriangleSolver();

    it("skips undefined fields and rejects non-finite values", () => {
        expect(ts.solve({ sideA: 3, sideB: undefined }).error).toMatch(/not enough information/i);
        expect(ts.solve({ sideA: Number.NaN, sideB: 4, sideC: 5 }).error).toMatch(/Invalid value/);
    });

    it("rejects a completed angle that is not positive", () => {
        expect(ts.solve({ angleA: 100, angleC: 90, sideA: 1 }).error).toMatch(/A and C/);
        expect(ts.solve({ angleB: 100, angleC: 90, sideA: 1 }).error).toMatch(/B and C/);
    });

    it("completes the third angle from B and C", () => {
        const result = ts.solve({ angleB: 50, angleC: 60, sideA: 1 });
        expect(result.error).toBeUndefined();
        expect(result.angleA).toBeCloseTo(70, 6);
    });

    it("solves the remaining SAS side variants", () => {
        expect(ts.solve({ sideA: 3, sideC: 4, angleB: 90 }).error).toBeUndefined();
        expect(ts.solve({ sideB: 4, sideC: 5, angleA: 90 }).error).toBeUndefined();
    });

    it("solves the SSA variants and rejects impossible sines", () => {
        expect(ts.solve({ sideA: 10, sideC: 5, angleA: 130 }).error).toBeUndefined();
        expect(ts.solve({ sideA: 2, sideC: 10, angleA: 30 }).error).toMatch(/greater than 1/);
        expect(ts.solve({ sideA: 10, sideC: 2, angleC: 30 }).error).toMatch(/greater than 1/);
        expect(ts.solve({ sideB: 10, sideC: 5, angleB: 130 }).error).toBeUndefined();
        expect(ts.solve({ sideB: 2, sideC: 10, angleB: 30 }).error).toMatch(/greater than 1/);
        expect(ts.solve({ sideB: 10, sideC: 2, angleC: 30 }).error).toMatch(/greater than 1/);
    });

    it("covers every included-angle alternative", () => {
        expect(ts.solve({ sideA: 3, sideB: 4, angleC: 90 }).error).toBeUndefined();
        expect(ts.solve({ sideA: 3, sideC: 4, angleB: 90 }).error).toBeUndefined();
        expect(ts.solve({ sideB: 4, sideC: 5, angleA: 90 }).error).toBeUndefined();
        expect(ts.solve({ sideA: 3, sideB: 4, angleA: 30 }).error).toBeUndefined();
    });

    it("skips the second solution when it is degenerate", () => {
        expect(ts.solve({ sideA: 20, sideB: 15, angleA: 100 }).alternate).toBeUndefined();
    });
});

describe("Distributions coverage", () => {
    it("handles the degenerate probabilities", () => {
        expect(binomialPmf(0, 4, 0)).toBe(1);
        expect(binomialPmf(1, 4, 0)).toBe(0);
        expect(binomialPmf(4, 4, 1)).toBe(1);
        expect(binomialPmf(1, 4, 1)).toBe(0);
        expect(binomialCdf(1, 4, 1)).toBe(0);
        expect(binomialCdf(1, 4, 0)).toBe(1);
    });

    it("rejects invalid scales and counts", () => {
        expect(() => normalPdf(0, Number.NaN)).toThrow(/Mean/);
        expect(() => normalCdf(0, 0, 0)).toThrow(/Standard deviation/);
        expect(() => binomialPmf(1, -1, 0.5)).toThrow(/n must/);
        expect(() => binomialPmf(1, 4.5, 0.5)).toThrow(/n must/);
        expect(() => poissonPmf(-1, 1)).toThrow(/non-negative/);
        expect(() => poissonCdf(1.5, 1)).toThrow(/non-negative/);
    });

    it("stays accurate for extreme parameters", () => {
        expect(poissonCdf(0, 1e-300)).toBe(1);
        expect(poissonPmf(1000, 745)).toBeGreaterThan(0);
        expect(binomialCdf(0, 1e6, 0.999999)).toBe(0);
        expect(binomialCdf(999999, 1e6, 0.000001)).toBe(1);
    });
});

describe("science data coverage", () => {
    it("filters constants by domain and matches blank queries", () => {
        for (const domain of CONSTANT_DOMAINS) {
            expect(constantsByDomain(domain).every((item) => item.domain === domain)).toBe(true);
        }
        const planck = CONSTANTS.find((constant) => constant.id === "quantum.h")!;
        expect(matchesConstantQuery(planck, "")).toBe(true);
    });

    it("looks elements up by number", () => {
        expect(elementByNumber(26)!.name).toBe("Iron");
        expect(elementByNumber(999)).toBeUndefined();
        expect(elementBySymbol("H")!.number).toBe(1);
        expect(matchesElementQuery(ELEMENTS[0]!, "group 1")).toBe(true);
    });
});

describe("chemical equations coverage", () => {
    it("flips a solution whose coefficients come out negative", () => {
        expect(balanceEquation("H2O -> H2 + O2").balanced).toBe("2 H2O -> 2 H2 + O2");
        // H2O -> H2O2 + O2 has no positive balance, so one coefficient stays negative.
        expect(balanceEquation("H2O -> H2O2 + O2").balanced).toBe("2 H2O -> 2 H2O2 + -1 O2");
    });

    it("rejects equations with no free variable", () => {
        expect(() => balanceEquation("H2O -> H2O2")).toThrow(/trivial all-zero/);
    });

    it("rejects equations with more than one balance", () => {
        expect(() => balanceEquation("H2 + O2 -> H2O + H2O2")).toThrow(/more than one balance/);
    });

    it("rejects non-positive stoichiometric amounts", () => {
        expect(() => stoichiometry("H2 + O2 -> H2O", { species: "H2", mass: 0 })).toThrow(
            /positive/,
        );
        expect(() => stoichiometry("H2 + O2 -> H2O", { species: "H2", moles: -1 })).toThrow(
            /positive/,
        );
    });

    it("exposes the formula-mass lookup", () => {
        expect(formulaMass("H2O").molarMass).toBeCloseTo(computeMolarMass("H2O").molarMass, 10);
    });

    it("sorts by name, category and discovery year", () => {
        const byName = sortElements(ELEMENTS.slice(0, 4), "name");
        expect(byName.map((element) => element.name)).toEqual(
            [...byName.map((element) => element.name)].sort((a, b) => a.localeCompare(b)),
        );
        expect(sortElements(ELEMENTS.slice(0, 3), "category")).toHaveLength(3);
        const byDiscovery = sortElements(ELEMENTS.slice(0, 10), "discovered");
        expect(byDiscovery[0]!.discovered ?? 0).toBe(0);
        expect(sortElements(ELEMENTS.slice(0, 10), "discovered", true)).toHaveLength(10);
        const carbon = ELEMENTS.find((element) => element.symbol === "C")!;
        const gold = ELEMENTS.find((element) => element.symbol === "Au")!;
        expect(sortElements([carbon, gold], "discovered")).toHaveLength(2);
        expect(sortElements([gold, carbon], "discovered")).toHaveLength(2);
    });

    it("filters by phase, block, group and minimum mass", () => {
        expect(filterElements({ phase: "gas" }).every((element) => element.phase === "gas")).toBe(
            true,
        );
        expect(filterElements({ block: "s" }).every((element) => element.block === "s")).toBe(true);
        expect(filterElements({ group: 1 }).every((element) => element.group === 1)).toBe(true);
        expect(filterElements({ minMass: 200 }).every((element) => element.atomicMass >= 200)).toBe(
            true,
        );
    });

    it("converts a pH back to a concentration", () => {
        expect(hydrogenFromPh(2)).toBeCloseTo(0.01, 12);
        expect(() => hydrogenFromPh(Number.NaN)).toThrow(/must be a number/);
    });

    it("rejects masses without a simple whole-number ratio", () => {
        // Ratios 1 : 1.5 : sqrt(7): no single multiplier up to 12 rounds them all.
        expect(() =>
            empiricalFormula([
                { symbol: "C", mass: 12.011 },
                { symbol: "H", mass: 1.008 * 1.5 },
                { symbol: "O", mass: 15.999 * Math.sqrt(7) },
            ]),
        ).toThrow(/whole-number ratio/);
    });
});

describe("content catalog coverage", () => {
    it("finds a page by slug and misses an unknown slug", () => {
        expect(CONTENT_PAGES.length).toBeGreaterThan(0);
        const first = CONTENT_PAGES[0]!;
        expect(getContentPage(first.slug)).toBe(first);
        expect(getContentPage("does-not-exist")).toBeUndefined();
    });
});
