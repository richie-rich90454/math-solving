import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SolverResult } from "../src/types/index.js";
import type { SolverEngine } from "../src/engine/SolverEngine.js";
import {
    downloadTex,
    downloadText,
    solutionToHtml,
    solutionToMarkdown,
    solutionToTex,
    toMathML,
} from "../src/ui/lib/exportSolution.js";
import {
    checkWork,
    decodeSolution,
    decodeSolutionToken,
    encodeSolutionToken,
    shareUrl,
    solutionShareUrl,
    type SharedSolution,
} from "../src/ui/lib/shareSolution.js";

function result(overrides: Partial<SolverResult> = {}): SolverResult {
    return {
        expression: "2+3",
        latex: "2+3",
        resultLatex: "5",
        raw: "5",
        steps: [
            { index: 0, description: "Add <the> numbers & more", expression: "2+3", latex: "" },
            { index: 1, description: "Done", expression: "5", latex: "5" },
        ],
        ...overrides,
    };
}

describe("exportSolution", () => {
    it("writes a TeX document with steps", () => {
        const tex = solutionToTex("sqrt(x) & 2", result());
        expect(tex).toContain("\\documentclass[11pt]{article}");
        expect(tex).toContain("\\section*{Steps}");
        expect(tex).toContain("\\item Add <the> numbers & more");
        expect(tex).toContain("\\[ 2+3 \\]");
        expect(tex.endsWith("\\end{document}\n")).toBe(true);
    });

    it("falls back to the raw result and skips empty steps in TeX", () => {
        const tex = solutionToTex("2+3", result({ resultLatex: "", raw: "5", steps: [] }));
        expect(tex).toContain("\\[ 5 \\]");
        expect(tex).not.toContain("\\section*{Steps}");
    });

    it("writes Markdown with numbered steps", () => {
        const md = solutionToMarkdown("2+3", result());
        expect(md).toContain("# Problem");
        expect(md).toContain("$$2+3$$");
        expect(md).toContain("1. Add <the> numbers & more");
        expect(md).toContain("   $$2+3$$");
        expect(md).toContain("2. Done");
        expect(md).toContain("   $$5$$");
    });

    it("omits empty step latex lines in Markdown", () => {
        const md = solutionToMarkdown(
            "2+3",
            result({
                resultLatex: "",
                raw: "5",
                steps: [{ index: 0, description: "Empty", expression: "", latex: "" }],
            }),
        );
        expect(md.split("\n").filter((line) => line.startsWith("   $"))).toHaveLength(0);
        expect(solutionToMarkdown("2+3", result({ steps: [] }))).not.toContain("# Steps");
    });

    it("escapes HTML in the title, problem, result and steps", () => {
        const html = solutionToHtml(
            "a<b & c",
            result({ resultLatex: "<5>", steps: result().steps }),
            'My "title" & <more>',
        );
        expect(html).toContain("&lt;the&gt; numbers &amp; more");
        expect(html).toContain("a&lt;b &amp; c");
        expect(html).toContain("&lt;5&gt;");
        expect(html).toContain("&quot;title&quot; &amp; &lt;more&gt;");
        expect(html).toContain("<h2>Steps</h2>");
    });

    it("uses the default title and omits an empty step list", () => {
        const html = solutionToHtml("2+3", result({ steps: [] }));
        expect(html).toContain("<title>Solution</title>");
        expect(html).toContain('<html lang="en">');
        expect(html).not.toContain("<h2>Steps</h2>");
    });

    it("localizes the document language and headings from options", () => {
        const html = solutionToHtml("2+3", result(), {
            locale: "de",
            title: "Lösung",
            problem: "Aufgabe",
            result: "Ergebnis",
            steps: "Schritte",
        });
        expect(html).toContain('<html lang="de">');
        expect(html).toContain("<h1>Lösung</h1>");
        expect(html).toContain("<h2>Aufgabe</h2>");
        expect(html).toContain("<h2>Ergebnis</h2>");
        expect(html).toContain("<h2>Schritte</h2>");
    });

    it("keeps English defaults for omitted options", () => {
        const html = solutionToHtml("2+3", result(), { locale: "fr" });
        expect(html).toContain('<html lang="fr">');
        expect(html).toContain("<title>Solution</title>");
        expect(html).toContain("<h2>Problem</h2>");
        expect(html).toContain("<h2>Result</h2>");
        expect(html).toContain("<h2>Steps</h2>");
    });

    it("renders MathML through KaTeX, including the empty fallback", async () => {
        expect(await toMathML("x^2")).toContain("<math");
        expect(await toMathML("")).toContain("<math");
    });
});

describe("downloadText", () => {
    afterEach(() => vi.restoreAllMocks());

    it("clicks a temporary anchor and revokes the url afterwards", async () => {
        const create = vi.fn(() => "blob:test");
        const revoke = vi.fn();
        Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
        const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

        downloadText("solution.md", "# hi", "text/markdown");

        expect(create).toHaveBeenCalledTimes(1);
        const blob = create.mock.calls[0]?.[0] as unknown as Blob;
        expect(await blob.text()).toBe("# hi");
        expect(blob.type).toBe("text/markdown;charset=utf-8");
        expect(click).toHaveBeenCalledTimes(1);
        expect(document.querySelector("a[download]")).toBeNull();

        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(revoke).toHaveBeenCalledWith("blob:test");
    });

    it("uses the TeX mime type", () => {
        const create = vi.fn(() => "blob:tex");
        Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() });
        vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
        downloadTex("solution.tex", "\\documentclass");
        const blob = create.mock.calls[0]?.[0] as unknown as Blob;
        expect(blob.type).toBe("application/x-tex;charset=utf-8");
    });
});

describe("shareSolution extra branches", () => {
    const payload: SharedSolution = {
        q: "x^2 = 4",
        c: "algebra",
        r: "x = 2",
        raw: "2",
        s: [{ d: "Factor", e: "(x-2)(x+2)=0", l: "" }],
    };
    const originalCompression = globalThis.CompressionStream;
    const originalDecompression = globalThis.DecompressionStream;

    afterEach(() => {
        if (originalCompression) globalThis.CompressionStream = originalCompression;
        else Reflect.deleteProperty(globalThis, "CompressionStream");
        if (originalDecompression) globalThis.DecompressionStream = originalDecompression;
        else Reflect.deleteProperty(globalThis, "DecompressionStream");
        Reflect.deleteProperty(Blob.prototype, "stream");
    });

    // jsdom's Blob has no stream(), so the real compression path needs this.
    beforeEach(() => {
        Object.defineProperty(Blob.prototype, "stream", {
            configurable: true,
            writable: true,
            value: function stream(this: Blob): ReadableStream<Uint8Array> {
                return new ReadableStream({
                    start: (controller) => {
                        void this.arrayBuffer().then((buffer) => {
                            controller.enqueue(new Uint8Array(buffer));
                            controller.close();
                        });
                    },
                });
            },
        });
    });

    it("uses the compressed token when the platform supports it", async () => {
        const token = await encodeSolutionToken(payload);
        expect(token.startsWith("c")).toBe(true);
        expect(await decodeSolutionToken(token)).toEqual(payload);
        expect(await decodeSolutionToken(token.replace(/^c/, "j"))).toBeNull();
    });

    it("falls back to plain JSON when compression throws", async () => {
        class Broken {
            constructor() {
                throw new Error("no compression here");
            }
        }
        Object.defineProperty(globalThis, "CompressionStream", {
            value: Broken,
            configurable: true,
            writable: true,
        });
        const token = await encodeSolutionToken(payload);
        expect(token.startsWith("j")).toBe(true);
        expect(await decodeSolutionToken(token)).toEqual(payload);
    });

    it("returns null for a compressed token when decompression is unavailable or throws", async () => {
        const token = await encodeSolutionToken(payload);
        Reflect.deleteProperty(globalThis, "DecompressionStream");
        expect(await decodeSolutionToken(token)).toBeNull();

        class Broken {
            constructor() {
                throw new Error("no decompression here");
            }
        }
        Object.defineProperty(globalThis, "DecompressionStream", {
            value: Broken,
            configurable: true,
            writable: true,
        });
        expect(await decodeSolutionToken(token)).toBeNull();
    });

    it("rejects tokens that decode to something that is not a solution", async () => {
        expect(await decodeSolutionToken("j" + btoa("null"))).toBeNull();
        expect(await decodeSolutionToken("j" + btoa("[1,2]"))).toBeNull();
        expect(await decodeSolutionToken("j" + btoa('{"q":1,"r":"","raw":"","s":[]}'))).toBeNull();
        expect(await decodeSolutionToken("xabc")).toBeNull();
    });

    it("rejects a malformed step, category or field in a shared solution", async () => {
        const encode = (value: unknown): string => "j" + btoa(JSON.stringify(value));
        const valid = { q: "x", c: "algebra", r: "", raw: "", s: [] };
        expect(await decodeSolutionToken(encode({ ...valid, s: [null] }))).toBeNull();
        expect(await decodeSolutionToken(encode({ ...valid, s: [{ d: "a", e: "b" }] }))).toBeNull();
        expect(await decodeSolutionToken(encode({ ...valid, c: "nope" }))).toBeNull();
        expect(await decodeSolutionToken(encode({ ...valid, c: null }))).toBeNull();
        expect(await decodeSolutionToken(encode({ ...valid, raw: 1 }))).toBeNull();
        expect(
            await decodeSolutionToken(encode({ ...valid, s: [{ d: "a", e: "b", l: "c" }] })),
        ).toEqual({ ...valid, s: [{ d: "a", e: "b", l: "c" }] });
    });

    it("builds urls with default and explicit bases", async () => {
        expect(shareUrl("2+3")).toContain("/solve?q=2%2B3");
        expect(shareUrl("2+3", "auto", "https://example.com")).toBe(
            "https://example.com/solve?q=2%2B3",
        );
        expect(await solutionShareUrl(payload)).toContain("/solve?s=");
        expect(await solutionShareUrl(payload, "https://example.com/app")).toContain(
            "https://example.com/app/solve?s=",
        );
    });

    it("decodes a solution straight from the search string", async () => {
        const token = await encodeSolutionToken(payload);
        expect(await decodeSolution(`?other=1&s=${token}`)).toEqual(payload);
    });

    it("falls back to plain JSON without CompressionStream", async () => {
        Reflect.deleteProperty(globalThis, "CompressionStream");
        const token = await encodeSolutionToken(payload);
        expect(token.startsWith("j")).toBe(true);
        expect(await decodeSolutionToken(token)).toEqual(payload);
    });

    it("rejects a compressed token whose content is not a solution", async () => {
        const stream = new Blob(["null"])
            .stream()
            .pipeThrough(new CompressionStream("deflate-raw"));
        const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
        let binary = "";
        for (const byte of bytes) binary += String.fromCharCode(byte);
        const token = "c" + btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        expect(await decodeSolutionToken(token)).toBeNull();
    });
});

describe("checkWork extra branches", () => {
    function engine(map: Record<string, { raw: string; error?: string }>): SolverEngine {
        return {
            solve: (expression: string) => ({
                expression,
                latex: "",
                resultLatex: "",
                raw: "",
                steps: [],
                ...(map[expression] ?? { raw: expression }),
            }),
        } as unknown as SolverEngine;
    }

    it("falls back to comparing both sides when the difference cannot be solved", () => {
        const fake = engine({
            "(x) - (2)": { raw: "", error: "cannot" },
            x: { raw: "x" },
            "2": { raw: "y" },
        });
        expect(checkWork("2", ["x"]).checks[0]?.ok).toBe(false);
        expect(checkWork("2", ["x"], fake).checks[0]?.ok).toBe(false);
    });

    it("accepts values that normalize to the same numbers", () => {
        const fake = engine({
            "(0.50) - (0.5)": { raw: "", error: "cannot" },
            "0.50": { raw: "0.50" },
            "0.5": { raw: "0.5" },
        });
        expect(checkWork("0.5", ["0.50"], fake).checks[0]?.ok).toBe(true);
    });

    it("does not accept different expressions that only share digits", () => {
        expect(checkWork("x * 2", ["x + 2"]).checks[0]?.ok).toBe(false);
        expect(checkWork("x^2", ["2x"]).checks[0]?.ok).toBe(false);
    });

    it("rejects unequal numbers in the numeric fallback", () => {
        const fake = engine({
            "(3) - (4)": { raw: "", error: "cannot" },
            "3": { raw: "3" },
            "4": { raw: "4" },
        });
        expect(checkWork("4", ["3"], fake).checks[0]?.ok).toBe(false);
    });

    it("rejects when one side cannot be solved", () => {
        const fake = engine({
            "(x) - (2)": { raw: "", error: "cannot" },
            x: { raw: "", error: "bad" },
            "2": { raw: "2" },
        });
        expect(checkWork("2", ["x"], fake).checks[0]?.ok).toBe(false);
    });

    it("handles a problem without a right-hand side", () => {
        expect(checkWork("2+3", ["5"]).checks[0]?.ok).toBe(true);
        expect(checkWork("2+3", ["6"]).checks[0]?.ok).toBe(false);
        expect(checkWork("(2+3)", ["5"]).checks[0]?.ok).toBe(true);
        expect(checkWork("2+3", ["(5)"]).checks[0]?.ok).toBe(true);
    });

    it("rejects unbalanced closing parentheses and empty sides", () => {
        expect(checkWork("2+3", ["5)"]).checks[0]?.reason).toBe("Unbalanced parentheses.");
        expect(checkWork("2+3", ["x ="])).toMatchObject({ valid: false });
        expect(checkWork("2+3", ["= 2"]).checks[0]?.reason).toBe(
            "Both sides of the equation need a value.",
        );
    });

    it("reports an engine error for an unsolvable line", () => {
        const fake = engine({
            "2x": { raw: "", error: "bad syntax" },
            "2x = 5": { raw: "", error: "bad equation" },
        });
        expect(checkWork("2x = 4", ["2x"], fake).checks[0]?.reason).toBe("bad syntax");
        expect(checkWork("2x = 4", ["(2"], fake).checks[0]?.reason).toBe("Unbalanced parentheses.");
        expect(checkWork("2x = 4", ["2x = 5"], fake).checks[0]?.reason).toBe("bad equation");
    });

    it("accepts a line equivalent to the problem and rejects a different one", () => {
        expect(checkWork("2x + 3 = 7", ["2x = 4"]).checks[0]?.ok).toBe(true);
        expect(checkWork("2x + 3 = 7", ["2x = 5"]).checks[0]?.ok).toBe(false);
    });

    it("skips blank lines and falls back when an assignment cannot be substituted", () => {
        expect(checkWork("2+3", ["", "5"]).checks).toHaveLength(1);
        expect(checkWork("2+3", ["x = 5"]).checks[0]?.ok).toBe(false);
    });

    it("falls back to the residual when the assignment variable is absent", () => {
        const fake = engine({});
        expect(checkWork("2+3", ["x = 5"], fake).checks[0]?.ok).toBe(false);
        expect(checkWork("y = 2", ["x = 5"], fake).checks[0]?.ok).toBe(false);
    });

    it("rejects when one side of the residual cannot be solved", () => {
        const fake = {
            solve: (expression: string) =>
                expression === "((y ) - ( 2)) - ((2) - (0))" || expression === "(y ) - ( 2)"
                    ? {
                          expression,
                          latex: "",
                          resultLatex: "",
                          raw: "",
                          steps: [],
                          error: "cannot",
                      }
                    : { expression, latex: "", resultLatex: "", raw: expression, steps: [] },
        } as unknown as SolverEngine;
        expect(checkWork("2", ["y = 2"], fake).checks[0]?.ok).toBe(false);
    });

    it("accepts an assignment with an equals sign in the problem", () => {
        expect(checkWork("x + 1 = 3", ["x = 2"]).valid).toBe(true);
    });

    it("gives up when the substituted assignment cannot be solved", () => {
        const fake = {
            solve: (expression: string) =>
                expression.includes("(5)")
                    ? {
                          expression,
                          latex: "",
                          resultLatex: "",
                          raw: "",
                          steps: [],
                          error: "cannot",
                      }
                    : { expression, latex: "", resultLatex: "", raw: expression, steps: [] },
        } as unknown as SolverEngine;
        const result = checkWork("x = 2", ["x = 5"], fake);
        expect(result.checks[0]?.ok).toBe(false);
    });
});
