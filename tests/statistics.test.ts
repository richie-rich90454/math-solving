import { describe, it, expect } from "vitest";
import { StatisticsSolver } from "../src/engine/solvers/StatisticsSolver.js";
import { SolverEngine } from "../src/engine/SolverEngine.js";
import {
    binomialCdf,
    binomialPmf,
    erf,
    normalCdf,
    normalPdf,
    poissonCdf,
    poissonPmf,
} from "../src/tools/Distributions.js";

const st = new StatisticsSolver();

describe("StatisticsSolver", () => {
    it("mean", () => expect(st.solve("mean(1,2,3)").raw).toBe("2"));
    it("median odd", () => expect(st.solve("median(1,3,2)").raw).toBe("2"));
    it("median even", () => expect(st.solve("median(1,2,3,4)").raw).toBe("2.5"));
    it("mode", () => expect(st.solve("mode(1,2,2,3)").raw).toBe("2"));
    it("no mode", () => expect(st.solve("mode(1,2,3)").raw).toBe("no mode"));
    it("min", () => expect(st.solve("min(4,2,9)").raw).toBe("2"));
    it("max", () => expect(st.solve("max(4,2,9)").raw).toBe("9"));
    it("sum", () => expect(st.solve("sum(1,2,3)").raw).toBe("6"));
    it("range", () => expect(st.solve("range(4,2,9)").raw).toBe("7"));
    it("variance", () => expect(st.solve("variance(2,4,4,4,5,5,7,9)").raw).toBe("4"));
    it("standard deviation", () => expect(st.solve("std(2,4,4,4,5,5,7,9)").raw).toBe("2"));
    it("space separated input", () => expect(st.solve("sum 1 2 3").raw).toBe("6"));
    it("rejects an empty list", () => expect(st.solve("mean()").error).toBeDefined());
    it("rejects an unknown statistic", () => expect(st.solve("foo(1,2)").error).toBeDefined());
});

describe("SolverEngine - statistics routing", () => {
    const engine = new SolverEngine();
    it("routes mean to statistics", () => expect(engine.solve("mean(2,4)").raw).toBe("3"));
    it("still routes plain arithmetic", () => expect(engine.solve("2+3").raw).toBe("5"));
    it("returns an error for empty input", () => expect(engine.solve("").error).toBeDefined());
});

describe("Distributions", () => {
    it("erf is odd and bounded", () => {
        expect(erf(0)).toBeCloseTo(0, 8);
        expect(erf(-1)).toBeCloseTo(-erf(1), 8);
        expect(erf(1)).toBeCloseTo(0.8427008, 6);
    });

    it("normal pdf peaks at the mean", () => {
        expect(normalPdf(0)).toBeCloseTo(1 / Math.sqrt(2 * Math.PI), 8);
        expect(normalPdf(0, 2, 1)).toBeCloseTo(normalPdf(4, 2, 1), 8);
    });

    it("normal cdf matches known values", () => {
        expect(normalCdf(0)).toBeCloseTo(0.5, 8);
        expect(normalCdf(1.96)).toBeCloseTo(0.975, 3);
        expect(normalCdf(10, 10, 2)).toBeCloseTo(0.5, 8);
    });

    it("binomial pmf and cdf", () => {
        expect(binomialPmf(2, 4, 0.5)).toBeCloseTo(0.375, 8);
        expect(binomialPmf(5, 4, 0.5)).toBe(0);
        expect(binomialCdf(1, 4, 0.5)).toBeCloseTo(0.3125, 8);
        expect(binomialCdf(4, 4, 0.5)).toBeCloseTo(1, 8);
    });

    it("poisson pmf and cdf", () => {
        expect(poissonPmf(0, 1)).toBeCloseTo(Math.exp(-1), 8);
        expect(poissonPmf(2, 3)).toBeCloseTo((Math.exp(-3) * 9) / 2, 8);
        expect(poissonCdf(0, 1)).toBeCloseTo(Math.exp(-1), 8);
    });

    it("keeps binomial and poisson values finite for large counts", () => {
        expect(Number.isFinite(binomialPmf(100, 200, 0.5))).toBe(true);
        expect(binomialPmf(100, 200, 0.5)).toBeGreaterThan(0);
        expect(binomialCdf(200, 200, 0.5)).toBeCloseTo(1, 6);
        expect(Number.isFinite(poissonPmf(171, 100))).toBe(true);
    });

    it("keeps the poisson pmf finite past lambda = 745", () => {
        expect(poissonPmf(1000, 1000)).toBeCloseTo(0.0126, 3);
        expect(poissonPmf(1000, 800)).toBeGreaterThan(0);
    });

    it("poisson cdf sums to one over its support", () => {
        expect(poissonCdf(30, 3)).toBeCloseTo(1, 6);
    });

    it("rejects invalid parameters", () => {
        expect(() => normalPdf(0, 0, 0)).toThrow(/Standard deviation/);
        expect(() => binomialPmf(1, 4, 1.5)).toThrow(/Probability/);
        expect(() => binomialPmf(-1, 4, 0.5)).toThrow(/non-negative/);
        expect(() => poissonPmf(1, 0)).toThrow(/Lambda/);
    });

    it("erf matches high-accuracy reference values", () => {
        expect(erf(0.5)).toBeCloseTo(0.5204998778130465, 12);
        expect(erf(2)).toBeCloseTo(0.9953222650189527, 12);
        expect(erf(-3)).toBeCloseTo(-0.9999779095030014, 10);
    });

    it("normal cdf matches the z-table", () => {
        expect(normalCdf(-1)).toBeCloseTo(0.15865525393145707, 10);
        expect(normalCdf(1)).toBeCloseTo(0.8413447460685429, 10);
        expect(normalCdf(2.5)).toBeCloseTo(0.9937903346742238, 10);
    });

    it("binomial cdf matches direct summation", () => {
        for (const [k, n, p] of [
            [3, 10, 0.3],
            [7, 20, 0.5],
            [0, 5, 0.9],
            [18, 25, 0.4],
        ] as const) {
            let sum = 0;
            for (let i = 0; i <= k; i++) sum += binomialPmf(i, n, p);
            expect(binomialCdf(k, n, p)).toBeCloseTo(sum, 10);
        }
    });

    it("poisson cdf matches direct summation", () => {
        for (const [k, lambda] of [
            [4, 2.5],
            [10, 7],
            [0, 0.5],
        ] as const) {
            let sum = 0;
            for (let i = 0; i <= k; i++) sum += poissonPmf(i, lambda);
            expect(poissonCdf(k, lambda)).toBeCloseTo(sum, 10);
        }
    });
});
