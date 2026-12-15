import type { SolverResult } from "../../types/index.js";
import { toLatex } from "./toLatex.js";

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function resultLatex(result: SolverResult): string {
    return result.resultLatex || toLatex(result.raw);
}

export function solutionToTex(expression: string, result: SolverResult): string {
    const lines: string[] = [
        "\\documentclass[11pt]{article}",
        "\\usepackage{amsmath}",
        "\\usepackage[margin=1in]{geometry}",
        "\\begin{document}",
        "\\section*{Problem}",
        `\\[ ${toLatex(expression)} \\]`,
        "\\section*{Result}",
        `\\[ ${resultLatex(result)} \\]`,
    ];

    if (result.steps.length > 0) {
        lines.push("\\section*{Steps}", "\\begin{enumerate}");
        for (const step of result.steps) {
            lines.push(`\\item ${step.description}`);
            lines.push(`\\[ ${step.latex || toLatex(step.expression)} \\]`);
        }
        lines.push("\\end{enumerate}");
    }

    lines.push("\\end{document}");
    return `${lines.join("\n")}\n`;
}

export function solutionToMarkdown(expression: string, result: SolverResult): string {
    const lines: string[] = [
        "# Problem",
        "",
        `$$${toLatex(expression)}$$`,
        "",
        "# Result",
        "",
        `$$${resultLatex(result)}$$`,
    ];
    if (result.steps.length > 0) {
        lines.push("", "# Steps", "");
        result.steps.forEach((step, index) => {
            lines.push(`${index + 1}. ${step.description}`);
            const latex = step.latex || toLatex(step.expression);
            if (latex) lines.push("", `   $$${latex}$$`);
        });
    }
    return `${lines.join("\n")}\n`;
}

export interface HtmlExportOptions {
    /** BCP 47 language tag for the document; defaults to "en". */
    locale?: string;
    title?: string;
    /** Translated section headings; English is the fallback. */
    problem?: string;
    result?: string;
    steps?: string;
}

export function solutionToHtml(
    expression: string,
    result: SolverResult,
    titleOrOptions: string | HtmlExportOptions = "Solution",
): string {
    const options = typeof titleOrOptions === "string" ? { title: titleOrOptions } : titleOrOptions;
    const title = options.title ?? "Solution";
    const locale = options.locale ?? "en";
    const problem = options.problem ?? "Problem";
    const resultLabel = options.result ?? "Result";
    const stepsLabel = options.steps ?? "Steps";
    const steps = result.steps
        .map(
            (step) =>
                `<li><p>${escapeHtml(step.description)}</p><pre>${escapeHtml(
                    step.latex || toLatex(step.expression),
                )}</pre></li>`,
        )
        .join("\n");
    return `<!doctype html>
<html lang="${escapeHtml(locale)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
body { font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 60rem; padding: 0 1rem; line-height: 1.5; }
pre { white-space: pre-wrap; overflow-wrap: anywhere; background: #f4f4f4; padding: .75rem; border-radius: .5rem; }
ol { display: grid; gap: 1rem; }
</style>
</head>
<body>
<h1>${escapeHtml(title)}</h1>
<h2>${escapeHtml(problem)}</h2>
<pre>${escapeHtml(toLatex(expression))}</pre>
<h2>${escapeHtml(resultLabel)}</h2>
<pre>${escapeHtml(resultLatex(result))}</pre>
${steps ? `<h2>${escapeHtml(stepsLabel)}</h2>\n<ol>\n${steps}\n</ol>` : ""}
</body>
</html>
`;
}

/** Real MathML from LaTeX, using the KaTeX instance the app already ships. */
export async function toMathML(latex: string): Promise<string> {
    const katex = (await import("katex")).default;
    return katex.renderToString(latex || "\\text{ }", {
        output: "mathml",
        throwOnError: false,
        displayMode: true,
    });
}

export function downloadText(filename: string, content: string, mime: string): void {
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    // Revoking synchronously cancels the download in some browsers.
    setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function downloadTex(filename: string, content: string): void {
    downloadText(filename, content, "application/x-tex");
}
