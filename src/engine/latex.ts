const isTokenChar = (ch: string): boolean => /[0-9a-zA-Z.]/.test(ch);

export function toLatex(expr: string): string {
    let out = "";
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
            } else if (first === "-" || first === "+") {
                content += first;
                j++;
                while (j < expr.length && isTokenChar(expr[j]!)) content += expr[j++];
            } else if (first !== undefined && isTokenChar(first)) {
                while (j < expr.length && isTokenChar(expr[j]!)) content += expr[j++];
            } else {
                out += ch;
                continue;
            }
            out += ch === "^" ? `^{${content}}` : `_{${content}}`;
            i = j - 1;
            continue;
        }
        if (ch === "*") {
            out += " \\cdot ";
            continue;
        }
        out += ch;
    }

    let latex = out;
    latex = convertSqrt(latex);
    return latex
        .replace(/(?<![a-zA-Z])pi(?![a-zA-Z])/gi, "\\pi")
        .replace(/(?<![a-zA-Z])(infinity|infty)(?![a-zA-Z])/gi, "\\infty");
}

function convertSqrt(input: string): string {
    let out = "";
    let i = 0;
    while (i < input.length) {
        if (!/^sqrt\(/i.test(input.slice(i))) {
            out += input[i]!;
            i++;
            continue;
        }
        const start = i + 5;
        let depth = 0;
        let end = -1;
        for (let j = start - 1; j < input.length; j++) {
            if (input[j] === "(") depth++;
            if (input[j] === ")") {
                depth--;
                if (depth === 0) {
                    end = j;
                    break;
                }
            }
        }
        if (end === -1) {
            out += input.slice(i);
            break;
        }
        out += `\\sqrt{${convertSqrt(input.slice(start, end))}}`;
        i = end + 1;
    }
    return out;
}
