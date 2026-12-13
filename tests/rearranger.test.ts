import { describe, it, expect } from "vitest";
import { EquationRearranger } from "../src/tools/EquationRearranger.js";

const er = new EquationRearranger();

describe("EquationRearranger", () => {
    it("solves 2x + 3y = 6 for y", () => {
        const r = er.rearrange("2x + 3y = 6", "y");
        expect(r.error).toBeUndefined();
        expect(r.result.startsWith("y =")).toBe(true);
        expect(r.steps.length).toBeGreaterThan(1);
    });

    it("solves 2x + 3y = 6 for x", () => {
        const r = er.rearrange("2x + 3y = 6", "x");
        expect(r.error).toBeUndefined();
        expect(r.result.startsWith("x =")).toBe(true);
    });

    it("treats an expression without '=' as equal to 0", () => {
        const r = er.rearrange("x - 4", "x");
        expect(r.error).toBeUndefined();
        expect(r.result).toBe("x = 4");
    });

    it("returns an error for invalid variable names", () => {
        const r = er.rearrange("x + y = 1", "1y");
        expect(r.result).toBe("");
        expect(r.error).toMatch(/Invalid variable/);
    });

    it("returns an error for empty input", () => {
        const r = er.rearrange("", "x");
        expect(r.result).toBe("");
        expect(r.error).toMatch(/empty/i);
    });

    it("never throws on malformed equations", () => {
        const r = er.rearrange("2 + = )(", "x");
        expect(r.result).toBe("");
        expect(r.error).toBeTruthy();
    });

    it("reports identities instead of a root named 'all'", () => {
        const r = er.rearrange("x = x", "x");
        expect(r.error).toBeUndefined();
        expect(r.result).toContain("any value");
    });
});
