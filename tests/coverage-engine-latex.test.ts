import { describe, it, expect } from "vitest";
import { toLatex } from "../src/engine/latex.js";

describe("toLatex - nested and unterminated sqrt", () => {
    it("keeps nested parentheses inside a sqrt", () => {
        expect(toLatex("sqrt((1+2))")).toBe("\\sqrt{(1+2)}");
    });

    it("closes an inner parenthesis before the sqrt", () => {
        expect(toLatex("sqrt((x)+1)")).toBe("\\sqrt{(x)+1}");
    });

    it("leaves an unterminated sqrt verbatim", () => {
        expect(toLatex("sqrt(x")).toBe("sqrt(x");
        expect(toLatex("1+sqrt(sqrt(x")).toBe("1+sqrt(sqrt(x");
    });

    it("handles superscripts and subscripts with groups", () => {
        expect(toLatex("x^(n+1)")).toBe("x^{(n+1)}");
        expect(toLatex("a_(-1)")).toBe("a_{(-1)}");
    });

    it("handles a superscript with spaces and a token", () => {
        expect(toLatex("x^ 12")).toBe("x^{12}");
        expect(toLatex("x^-2")).toBe("x^{-2}");
    });

    it("leaves a dangling superscript as a plain character", () => {
        expect(toLatex("x^")).toBe("x^");
        expect(toLatex("x^+")).toBe("x^{+}");
    });
});
