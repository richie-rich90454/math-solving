export function toLatex(expr: string): string {
    const parts: string[] = [];
    for (let i = 0; i < expr.length; i++) {
        const ch = expr[i]!;
        if (ch === "^" || ch === "_") {
            let j = i + 1;
            while (expr[j] === " ") j++;
            let content = "";
            const first = expr[j];
            if (first === "(") {
                let depth = 0;
                for (; j < expr.length; j++) {
                    const c = expr[j]!;
                    if (c === "(") depth++;
                    if (c === ")") depth--;
                    content += c;
                    if (depth === 0) {
                        j++;
                        break;
                    }
                }
            } else {
                if (first === "-" || first === "+") {
                    content += first;
                    j++;
                }
                const head = expr[j];
                if (head !== undefined && /[0-9.]/.test(head)) {
                    // A numeric exponent is a single factor: in x^2y the y is
                    // a new factor, not part of the exponent.
                    while (j < expr.length && /[0-9.]/.test(expr[j]!)) content += expr[j++];
                } else if (head !== undefined && /[a-zA-Z]/.test(head)) {
                    while (j < expr.length && /[a-zA-Z]/.test(expr[j]!)) content += expr[j++];
                    // A function name keeps its balanced argument list: x^sin(2).
                    if (expr[j] === "(") {
                        let depth = 0;
                        do {
                            const c = expr[j]!;
                            if (c === "(") depth++;
                            if (c === ")") depth--;
                            content += c;
                            j++;
                        } while (j < expr.length && depth > 0);
                    }
                }
            }
            if (!content) {
                parts.push(ch);
                continue;
            }
            parts.push(ch === "^" ? `^{${content}}` : `_{${content}}`);
            i = j - 1;
            continue;
        }
        if (ch === "*") {
            parts.push(" \\cdot ");
            continue;
        }
        parts.push(ch);
    }

    return convertSqrt(parts.join(""))
        .replace(/(?<![a-zA-Z])pi(?![a-zA-Z])/gi, "\\pi")
        .replace(/(?<![a-zA-Z])(infinity|infty)(?![a-zA-Z])/gi, "\\infty");
}

function convertSqrt(input: string): string {
    // ASCII-only lowercasing keeps indices aligned with `input`.
    const lower = input.replace(/[A-Z]/g, (c) => c.toLowerCase());
    const out: string[] = [];
    // Each frame tracks the paren depth opened by its own `sqrt(`; plain
    // parentheses inside a frame adjust that depth so only the matching
    // close ends the sqrt.
    const stack: { start: number; depth: number; parts: string[] }[] = [];
    const emit = (s: string): void => {
        const top = stack[stack.length - 1];
        if (top) top.parts.push(s);
        else out.push(s);
    };

    let i = 0;
    while (i < input.length) {
        if (lower.startsWith("sqrt(", i)) {
            stack.push({ start: i, depth: 1, parts: [] });
            i += 5;
            continue;
        }
        const ch = input[i]!;
        const top = stack[stack.length - 1];
        if (ch === "(" && top) {
            top.depth++;
            top.parts.push(ch);
        } else if (ch === ")" && top) {
            top.depth--;
            if (top.depth === 0) {
                stack.pop();
                emit(`\\sqrt{${top.parts.join("")}}`);
            } else {
                top.parts.push(ch);
            }
        } else {
            emit(ch);
        }
        i++;
    }

    if (stack.length > 0) {
        // Unterminated sqrt: the outermost open one emits the rest verbatim,
        // leaving any inner conversions undone (matching the recursive form).
        out.push(input.slice(stack[0]!.start));
    }
    return out.join("");
}
