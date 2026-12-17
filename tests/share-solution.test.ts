import { describe, expect, it } from "vitest";
import type { SolverEngine } from "../src/engine/SolverEngine.js";
import {
    checkWork,
    decodeShare,
    decodeSolution,
    decodeSolutionToken,
    encodeShare,
    encodeSolutionToken,
    shareUrl,
    solutionShareUrl,
    type SharedSolution,
} from "../src/ui/lib/shareSolution.js";

describe("share links", () => {
    it("round-trips an expression and category", () => {
        const query = encodeShare("x^2 + 1 = 0", "algebra");
        expect(decodeShare(query)).toEqual({ q: "x^2 + 1 = 0", category: "algebra" });
    });

    it("omits the auto category", () => {
        expect(encodeShare("2+3")).toBe("q=2%2B3");
        expect(decodeShare(encodeShare("2+3"))).toEqual({ q: "2+3", category: "auto" });
    });

    it("ignores unknown categories and missing expressions", () => {
        expect(decodeShare("?q=2%2B3&category=banana")).toEqual({ q: "2+3", category: "auto" });
        expect(decodeShare("?category=algebra")).toBeNull();
        expect(decodeShare("?q=%20")).toBeNull();
    });

    it("builds an absolute url under the app base path", () => {
        expect(shareUrl("2+3", "arithmetic", "https://example.com/app/")).toBe(
            "https://example.com/app/solve?q=2%2B3&category=arithmetic",
        );
    });

    it("round-trips unicode and very long expressions", () => {
        const unicode = "∫₀¹ x² dx − √π ≈ 1.5, θ = 30°";
        expect(decodeShare(encodeShare(unicode, "calculus"))).toEqual({
            q: unicode,
            category: "calculus",
        });
        const long = "x+".repeat(4000) + "1";
        const decoded = decodeShare(encodeShare(long));
        expect(decoded?.q).toBe(long);
    });

    it("does not throw on malformed parameters", () => {
        expect(() => decodeShare("?q=%E0%A4%A&category=%")).not.toThrow();
        expect(decodeShare("?q=%E0%A4%A")?.q).toBeTruthy();
        expect(decodeShare("?q=a&q=b")).toEqual({ q: "a", category: "auto" });
        expect(decodeShare("?q=1&category=algebra&category=statistics")).toEqual({
            q: "1",
            category: "algebra",
        });
        expect(decodeShare("")).toBeNull();
        expect(decodeShare("?q=0")).toEqual({ q: "0", category: "auto" });
    });
});

describe("solution exchange", () => {
    const payload: SharedSolution = {
        q: "x^2 = 4",
        c: "algebra",
        r: "x = 2 \\quad x = -2",
        raw: "2, -2",
        s: [{ d: "Factor", e: "(x-2)(x+2)=0", l: "(x-2)(x+2)=0" }],
    };

    it("round-trips a solution token", async () => {
        const token = await encodeSolutionToken(payload);
        expect(token.startsWith("c") || token.startsWith("j")).toBe(true);
        expect(await decodeSolutionToken(token)).toEqual(payload);
    });

    it("round-trips unicode and long text", async () => {
        const unicode: SharedSolution = {
            ...payload,
            q: "∫₀¹ x² dx − √π",
            s: [{ d: "Intégrer", e: "x³/3", l: "\\frac{x^{3}}{3}" }],
        };
        expect(await decodeSolutionToken(await encodeSolutionToken(unicode))).toEqual(unicode);
    });

    it("reads the token from a url and rejects malformed ones", async () => {
        const token = await encodeSolutionToken(payload);
        expect(await decodeSolution(`?s=${token}`)).toEqual(payload);
        expect(await decodeSolution("")).toBeNull();
        expect(await decodeSolutionToken("nope")).toBeNull();
        expect(await decodeSolutionToken("j!!!!")).toBeNull();
        expect(await decodeSolutionToken("j" + btoa("{}"))).toBeNull();
    });

    it("builds a stateless url under the app base path", async () => {
        const url = await solutionShareUrl(payload, "https://example.com/app/");
        expect(url.startsWith("https://example.com/app/solve?s=")).toBe(true);
    });
});

describe("checkWork", () => {
    it("accepts a correct chain and flags the first wrong line", () => {
        const result = checkWork("2x + 3 = 7", ["2x = 4", "x = 2", "x = 3"]);
        expect(result.checks.map((check) => check.ok)).toEqual([true, true, false]);
        expect(result.firstWrong).toBe(2);
        expect(result.valid).toBe(false);
        expect(result.checks[2]?.reason).toContain("not a solution");
    });

    it("flags a malformed line", () => {
        const result = checkWork("2x + 3 = 7", ["2x = 4", "(x = 2"]);
        expect(result.firstWrong).toBe(1);
        expect(result.checks[1]?.reason).toBe("Unbalanced parentheses.");
    });

    it("is valid when every line is correct", () => {
        const result = checkWork("x + 1 = 3", ["x = 2"]);
        expect(result.valid).toBe(true);
        expect(result.firstWrong).toBe(-1);
    });

    it("flags a line that is not equivalent to the problem", () => {
        const result = checkWork("2x + 3 = 7", ["2x = 5"]);
        expect(result.checks[0]?.ok).toBe(false);
        expect(result.firstWrong).toBe(0);
    });

    it("rejects an assignment the problem cannot confirm", () => {
        // No x in the problem: the old code accepted any assignment.
        expect(checkWork("2+3", ["x = 5"]).checks[0]?.ok).toBe(false);
        // The problem solves to an expression, not a number.
        expect(checkWork("x = y", ["x = 5"]).checks[0]?.ok).toBe(false);
        // A wrong root is rejected.
        expect(checkWork("3x = 2", ["x = 2"]).checks[0]?.ok).toBe(false);
    });

    it("accepts every real root of an equation", () => {
        expect(checkWork("x^2 = 4", ["x = 2", "x = -2"]).valid).toBe(true);
    });

    it("accepts equal expressions that normalize to the same text", () => {
        const engine = {
            solve: (expression: string) =>
                expression === "(2x) - (2*x)"
                    ? { expression, raw: "", steps: [], error: "cannot" }
                    : expression === "2x"
                      ? { expression, raw: "2x", steps: [] }
                      : { expression, raw: "2X", steps: [] },
        } as unknown as SolverEngine;
        expect(checkWork("2*x", ["2x"], engine).checks[0]?.ok).toBe(true);
    });

    it("exposes reason keys and localizes them with a translator", () => {
        const translate = (key: string, params?: Record<string, string>): string =>
            params?.line ? `${key}:${params.line}` : key;
        const result = checkWork("2x + 3 = 7", ["(x = 2", "x = 5"], undefined, translate);
        expect(result.checks[0]).toMatchObject({
            reasonKey: "shell.work.unbalanced",
            reason: "shell.work.unbalanced",
        });
        expect(result.checks[1]).toMatchObject({
            reasonKey: "shell.work.notSolution",
            reasonParams: { line: "x = 5" },
            reason: "shell.work.notSolution:x = 5",
        });
        // An engine error has no static key, so it is shown as-is.
        const engine = {
            solve: () => ({ raw: "", steps: [], error: "bad syntax" }),
        } as unknown as SolverEngine;
        expect(checkWork("2", ["x"], engine, translate).checks[0]?.reason).toBe("bad syntax");
    });
});
