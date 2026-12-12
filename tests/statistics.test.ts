import { describe, it, expect } from "vitest";
import { StatisticsSolver } from "../src/engine/solvers/StatisticsSolver.js";
import { SolverEngine } from "../src/engine/SolverEngine.js";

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
