/** Finance helpers. Rates are decimal fractions: 0.05 means 5% per year. */

import { scienceError } from "../science/errors.js";

export interface CompoundResult {
    amount: number;
    interest: number;
}

export interface LoanSummary {
    monthlyPayment: number;
    months: number;
    totalPaid: number;
    totalInterest: number;
}

const assertMoney = (value: number, name: string): void => {
    if (!Number.isFinite(value) || value <= 0)
        throw scienceError("science.finance.positive", { name });
};

const assertRate = (rate: number): void => {
    if (!Number.isFinite(rate) || rate < 0) throw scienceError("science.finance.rate");
};

export function compoundInterest(
    principal: number,
    annualRate: number,
    years: number,
    compoundsPerYear = 12,
): CompoundResult {
    assertMoney(principal, "Principal");
    assertRate(annualRate);
    assertMoney(years, "Years");
    if (!Number.isInteger(compoundsPerYear) || compoundsPerYear <= 0) {
        throw scienceError("science.finance.compounds");
    }
    const amount = principal * (1 + annualRate / compoundsPerYear) ** (compoundsPerYear * years);
    return { amount, interest: amount - principal };
}

export function loanPayment(principal: number, annualRate: number, years: number): number {
    return loanSummary(principal, annualRate, years).monthlyPayment;
}

export function loanSummary(principal: number, annualRate: number, years: number): LoanSummary {
    assertMoney(principal, "Loan amount");
    assertRate(annualRate);
    assertMoney(years, "Years");
    const months = Math.max(1, Math.round(years * 12));
    const monthlyRate = annualRate / 12;
    const monthlyPayment =
        monthlyRate === 0
            ? principal / months
            : (principal * monthlyRate) / (1 - (1 + monthlyRate) ** -months);
    const totalPaid = monthlyPayment * months;
    return {
        monthlyPayment,
        months,
        totalPaid,
        totalInterest: totalPaid - principal,
    };
}
