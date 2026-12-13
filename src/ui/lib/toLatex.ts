export function toLatex(expr: string): string {
    return expr
        .replace(/\^(\S+)/g, "^{$1}")
        .replace(/_(\S+)/g, "_{$1}")
        .replace(/sqrt\(([^()]*)\)/gi, "\\sqrt{$1}")
        .replace(/pi/gi, "\\pi")
        .replace(/infinity|infty/gi, "\\infty")
        .replace(/\*/g, " \\cdot ");
}
