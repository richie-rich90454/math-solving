import { describe, it, expect } from "vitest";
import { compoundInterest, loanPayment, loanSummary } from "../src/tools/Finance.js";

describe("Finance", () => {
    it("computes compound interest", () => {
        const result = compoundInterest(1000, 0.05, 10, 1);
        expect(result.amount).toBeCloseTo(1628.894626777442, 6);
        expect(result.interest).toBeCloseTo(628.894626777442, 6);
    });

    it("compounds more often gives a larger amount", () => {
        const yearly = compoundInterest(1000, 0.05, 10, 1);
        const monthly = compoundInterest(1000, 0.05, 10, 12);
        expect(monthly.amount).toBeGreaterThan(yearly.amount);
    });

    it("handles a zero rate", () => {
        expect(compoundInterest(1000, 0, 3, 12).amount).toBeCloseTo(1000, 8);
    });

    it("computes an amortized loan payment", () => {
        const payment = loanPayment(100000, 0.06, 30);
        expect(payment).toBeCloseTo(599.5505251527567, 4);
    });

    it("handles an interest-free loan", () => {
        expect(loanPayment(1200, 0, 1)).toBeCloseTo(100, 8);
    });

    it("keeps a sub-month loan term finite", () => {
        const summary = loanSummary(1200, 0, 0.01);
        expect(summary.months).toBe(1);
        expect(summary.monthlyPayment).toBe(1200);
        expect(Number.isFinite(loanSummary(1200, 0.05, 0.01).monthlyPayment)).toBe(true);
    });

    it("summarizes the loan", () => {
        const summary = loanSummary(100000, 0.06, 30);
        expect(summary.months).toBe(360);
        expect(summary.totalPaid).toBeCloseTo(summary.monthlyPayment * 360, 4);
        expect(summary.totalInterest).toBeCloseTo(summary.totalPaid - 100000, 4);
        expect(summary.totalInterest).toBeGreaterThan(0);
    });

    it("rejects invalid inputs", () => {
        expect(() => compoundInterest(0, 0.05, 10)).toThrow(/Principal/);
        expect(() => compoundInterest(1000, -0.05, 10)).toThrow(/Rate/);
        expect(() => compoundInterest(1000, 0.05, 10, 0)).toThrow(/Compounds/);
        expect(() => loanSummary(1000, 0.05, 0)).toThrow(/Years/);
    });
});
