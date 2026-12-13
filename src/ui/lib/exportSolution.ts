import type { SolverResult } from "../../types/index.js";
import { toLatex } from "./toLatex.js";

export function solutionToTex(expression: string, result: SolverResult): string {
    const lines: string[] = [
        "\\documentclass[11pt]{article}",
        "\\usepackage{amsmath}",
        "\\usepackage[margin=1in]{geometry}",
        "\\begin{document}",
        "\\section*{Problem}",
        `\\[ ${toLatex(expression)} \\]`,
        "\\section*{Result}",
        `\\[ ${result.resultLatex || toLatex(result.raw)} \\]`,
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

export function downloadTex(filename: string, content: string): void {
    const blob = new Blob([content], { type: "application/x-tex;charset=utf-8" });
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
