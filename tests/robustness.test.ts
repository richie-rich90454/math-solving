import { describe, it, expect } from "vitest";
import { SolverEngine } from "../src/engine/SolverEngine.js";

function rng(seed: number): () => number {
    let s = seed;
    return () => {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
    };
}

const CHARS =
    "0123456789+-*/^=()., xyzabcdeiopsnrtlqg\u222b\u221a\u03c0\u221e\u03b8\u0394 _#!?[]{|}<>";

describe("SolverEngine robustness", () => {
    it("never throws on random input", () => {
        const rand = rng(42);
        const engine = new SolverEngine();
        const failures: string[] = [];
        for (let n = 0; n < 200; n++) {
            const length = 1 + Math.floor(rand() * 24);
            let input = "";
            for (let i = 0; i < length; i++) input += CHARS[Math.floor(rand() * CHARS.length)];
            try {
                engine.solve(input);
            } catch (e) {
                failures.push(`${JSON.stringify(input)} -> ${String(e)}`);
            }
        }
        expect(failures).toEqual([]);
    });

    it("never throws on a fuzz corpus", () => {
        const engine = new SolverEngine();
        const rand = rng(2024);
        const corpus: string[] = [
            "",
            "=",
            "==",
            "x=",
            "=x",
            "1/",
            "/1",
            "()",
            "((",
            "))",
            "^",
            "x^",
            "x^^2",
            "sin()",
            "log(-1)",
            "sqrt(-4)",
            "0/0",
            "x=x=x",
            "a=b=c",
            "2x=3x",
            "x^0=1",
            "00=0",
            "--x",
            "x--1=0",
            "x+-1=0",
            "1..2",
            ".=.",
            "\u03c0=\u03c0",
            "x!=0",
        ];
        for (let n = 0; n < 200; n++) {
            const length = 1 + Math.floor(rand() * 32);
            let input = "";
            for (let i = 0; i < length; i++) input += CHARS[Math.floor(rand() * CHARS.length)];
            corpus.push(input);
        }
        for (const input of corpus) {
            expect(() => engine.solve(input)).not.toThrow();
        }
    });

    it("never throws and stays fast on pathological input", () => {
        const engine = new SolverEngine();
        const cases: string[] = [
            "(".repeat(500) + "1" + ")".repeat(500),
            "(".repeat(500),
            "9".repeat(500),
            "2^999999999",
            "2^999999999999999999999",
            "1/(x-x)=0",
            "sqrt(".repeat(60) + "x" + ")".repeat(60),
            "sin(".repeat(40) + "x" + ")".repeat(40),
            "x" + "+x".repeat(500) + "=0",
            "1+" + "1/".repeat(200) + "1",
            "d/dx " + "x^2+".repeat(100) + "x",
            "integral " + "sin(x)+".repeat(60) + "x",
            "abs(".repeat(30) + "x-1" + ")=2".repeat(30),
            "e^".repeat(30) + "x=1",
            "0".repeat(300) + "/0",
            "((((((((((((((((((((x))))))))))))))))))))=0",
            "log(".repeat(30) + "x" + ")=2".repeat(30),
            "x=".repeat(200) + "1",
            "-".repeat(300) + "x",
        ];
        for (const input of cases) {
            const start = Date.now();
            expect(() => engine.solve(input)).not.toThrow();
            expect(Date.now() - start).toBeLessThan(5000);
        }
    });

    it("solves high-degree polynomials numerically instead of hanging", () => {
        const engine = new SolverEngine();
        const poly =
            "x^100+" + Array.from({ length: 90 }, (_, i) => `${i + 1}x^${i}`).join("+") + "=0";
        const start = Date.now();
        const result = engine.solve(poly);
        expect(Date.now() - start).toBeLessThan(3000);
        expect(result.error).toBeUndefined();
        expect(result.raw).toBeTruthy();
    });

    it("caps very long input", () => {
        const engine = new SolverEngine();
        const result = engine.solve("1+".repeat(1500) + "1");
        expect(result.error).toMatch(/too long/i);
    });

    it("returns an error result for empty input", () => {
        expect(new SolverEngine().solve("")).toMatchObject({ error: expect.any(String) });
    });

    it("rejects enormous exponents without hanging", () => {
        const engine = new SolverEngine();
        const start = Date.now();
        const result = engine.solve("x^999999999=0");
        expect(Date.now() - start).toBeLessThan(2000);
        expect(result.error).toBeDefined();
    });
});
