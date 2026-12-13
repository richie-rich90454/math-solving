import { describe, it, expect } from "vitest";
import {
    chineseRemainder,
    gcd,
    isPrime,
    lcm,
    modInverse,
    modPow,
    primeFactors,
} from "../src/tools/NumberTheory.js";

describe("NumberTheory", () => {
    it("tests primality", () => {
        expect(isPrime(2)).toBe(true);
        expect(isPrime(17)).toBe(true);
        expect(isPrime(1)).toBe(false);
        expect(isPrime(0)).toBe(false);
        expect(isPrime(-7)).toBe(false);
        expect(isPrime(9)).toBe(false);
        expect(isPrime(97)).toBe(true);
    });

    it("factorizes numbers", () => {
        expect(primeFactors(12)).toEqual([2, 2, 3]);
        expect(primeFactors(97)).toEqual([97]);
        expect(primeFactors(2)).toEqual([2]);
        expect(primeFactors(360)).toEqual([2, 2, 2, 3, 3, 5]);
    });

    it("rejects factorization below 2", () => {
        expect(() => primeFactors(1)).toThrow(/n >= 2/);
    });

    it("computes gcd and lcm", () => {
        expect(gcd(12, 18)).toBe(6);
        expect(gcd(-12, 18)).toBe(6);
        expect(gcd(0, 5)).toBe(5);
        expect(lcm(4, 6)).toBe(12);
        expect(lcm(0, 5)).toBe(0);
    });

    it("rejects non-integers", () => {
        expect(() => gcd(1.5, 2)).toThrow(/integer/);
        expect(() => isPrime(Number.NaN)).toThrow(/integer/);
    });

    it("computes fast modular powers", () => {
        expect(modPow(2, 10, 1000)).toBe(24);
        expect(modPow(3, 0, 7)).toBe(1);
        expect(modPow(-2, 3, 5)).toBe(2);
        expect(modPow(4, 13, 497)).toBe(445);
    });

    it("keeps modular powers exact for large moduli", () => {
        expect(modPow(2, 100, 1_000_000_007)).toBe(976371285);
        expect(modPow(3, 200, 1_000_000_007)).toBe(136318165);
    });

    it("rejects bad modular powers", () => {
        expect(() => modPow(2, 3, 0)).toThrow(/Modulus/);
        expect(() => modPow(2, -1, 5)).toThrow(/Exponent/);
    });

    it("computes modular inverses", () => {
        expect(modInverse(3, 11)).toBe(4);
        expect(modInverse(-3, 11)).toBe(7);
        expect(modInverse(7, 26)).toBe(15);
    });

    it("rejects non-invertible elements", () => {
        expect(() => modInverse(2, 4)).toThrow(/no inverse/);
        expect(() => modInverse(2, 1)).toThrow(/greater than 1/);
    });

    it("solves the Chinese remainder theorem", () => {
        expect(chineseRemainder([2, 3, 2], [3, 5, 7])).toBe(23);
        expect(chineseRemainder([1, 2], [2, 3])).toBe(5);
        expect(chineseRemainder([0], [7])).toBe(0);
    });

    it("solves the CRT without overflow for larger coprime moduli", () => {
        const m1 = 9_999_991;
        const m2 = 9_999_973;
        const x = chineseRemainder([1_234_567, 7_654_321], [m1, m2]);
        expect(x % m1).toBe(1_234_567 % m1);
        expect(x % m2).toBe(7_654_321 % m2);
        expect(x).toBeLessThan(m1 * m2);
    });

    it("rejects non-coprime CRT moduli", () => {
        expect(() => chineseRemainder([1, 2], [4, 6])).toThrow(/coprime/);
        expect(() => chineseRemainder([1], [])).toThrow(/same length/);
    });
});
