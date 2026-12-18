import { useEffect, useRef } from "react";
import { Button, Text } from "@fluentui/react-components";
import type { DetailedHTMLProps, HTMLAttributes } from "react";
import type { MathfieldElement } from "mathlive";
import "mathlive/fonts.css";
import "../styles/equation-editor.css";
import { useI18n } from "../../i18n/I18nProvider.js";

declare module "react" {
    // eslint-disable-next-line @typescript-eslint/no-namespace -- JSX augmentation requires the namespace
    namespace JSX {
        interface IntrinsicElements {
            "math-field": DetailedHTMLProps<
                HTMLAttributes<MathfieldElement> & { value?: string },
                MathfieldElement
            >;
        }
    }
}

const GREEK: Record<string, string> = {
    alpha: "alpha",
    beta: "beta",
    gamma: "gamma",
    delta: "delta",
    epsilon: "epsilon",
    zeta: "zeta",
    eta: "eta",
    theta: "theta",
    iota: "iota",
    kappa: "kappa",
    lambda: "lambda",
    mu: "mu",
    nu: "nu",
    xi: "xi",
    omicron: "omicron",
    pi: "pi",
    rho: "rho",
    sigma: "sigma",
    tau: "tau",
    upsilon: "upsilon",
    phi: "phi",
    chi: "chi",
    psi: "psi",
    omega: "omega",
    Gamma: "Gamma",
    Delta: "Delta",
    Theta: "Theta",
    Lambda: "Lambda",
    Xi: "Xi",
    Pi: "Pi",
    Sigma: "Sigma",
    Phi: "Phi",
    Psi: "Psi",
    Omega: "Omega",
};

const FUNCTIONS = new Set([
    "sin",
    "cos",
    "tan",
    "sec",
    "csc",
    "cot",
    "arcsin",
    "arccos",
    "arctan",
    "sinh",
    "cosh",
    "tanh",
    "log",
    "ln",
    "exp",
    "lim",
    "max",
    "min",
    "gcd",
    "lcm",
    "det",
    "dim",
    "ker",
    "deg",
    "arg",
]);

const SPACING = new Set([
    ",",
    ";",
    ":",
    "!",
    " ",
    "quad",
    "qquad",
    "enspace",
    "thinspace",
    "medspace",
    "thickspace",
    "negthinspace",
]);

function readGroup(latex: string, index: number): { content: string; end: number } | null {
    if (latex[index] !== "{") return null;
    let depth = 0;
    for (let i = index; i < latex.length; i++) {
        const char = latex[i];
        if (char === "\\") {
            i++;
            continue;
        }
        if (char === "{") depth++;
        else if (char === "}") {
            depth--;
            if (depth === 0) return { content: latex.slice(index + 1, i), end: i + 1 };
        }
    }
    return null;
}

function readArgument(latex: string, index: number): { content: string; end: number } {
    const group = readGroup(latex, index);
    if (group) return group;
    if (index >= latex.length) return { content: "", end: index };
    if (latex[index] === "\\") {
        const match = /^\\([a-zA-Z]+|.)/.exec(latex.slice(index));
        if (match) return { content: match[0], end: index + match[0].length };
    }
    return { content: latex[index]!, end: index + 1 };
}

function readDelimiter(latex: string, index: number): { text: string; end: number } {
    if (index >= latex.length) return { text: "", end: index };
    if (latex[index] === "\\") {
        const match = /^\\([a-zA-Z]+|.)/.exec(latex.slice(index));
        if (!match) return { text: "\\", end: index + 1 };
        const name = match[1]!;
        const end = index + match[0].length;
        if (name === "{") return { text: "{", end };
        if (name === "}") return { text: "}", end };
        if (name === "langle") return { text: "<", end };
        if (name === "rangle") return { text: ">", end };
        if (name === "vert" || name === "lvert" || name === "rvert" || name === "|") {
            return { text: "|", end };
        }
        if (name === "lfloor") return { text: "floor(", end };
        if (name === "rfloor") return { text: ")", end };
        if (name === "lceil") return { text: "ceil(", end };
        if (name === "rceil") return { text: ")", end };
        if (name === ".") return { text: "", end };
        return { text: name, end };
    }
    const char = latex[index]!;
    return { text: char === "." ? "" : char, end: index + 1 };
}

function parenthesize(expression: string): string {
    if (!expression) return expression;
    if (expression.startsWith("(") && expression.endsWith(")")) return expression;
    return /[+\-*/^ ]/.test(expression) ? `(${expression})` : expression;
}

function wrapExponent(expression: string): string {
    return /^[A-Za-z0-9.]+$/.test(expression) ? expression : `(${expression})`;
}

function commandToPlain(name: string, latex: string, index: number): { text: string; end: number } {
    switch (name) {
        case "frac": {
            const numerator = readArgument(latex, index);
            const denominator = readArgument(latex, numerator.end);
            return {
                text: `${parenthesize(convert(numerator.content))}/${parenthesize(convert(denominator.content))}`,
                end: denominator.end,
            };
        }
        case "sqrt": {
            let cursor = index;
            let root = "";
            if (latex[cursor] === "[") {
                const close = latex.indexOf("]", cursor + 1);
                if (close !== -1) {
                    root = latex.slice(cursor + 1, close);
                    cursor = close + 1;
                }
            }
            const argument = readArgument(latex, cursor);
            const inner = convert(argument.content);
            return {
                text: root ? `(${inner})^(1/${convert(root)})` : `sqrt(${inner})`,
                end: argument.end,
            };
        }
        case "left":
        case "right":
            return readDelimiter(latex, index);
        case "text":
        case "textrm":
        case "mbox":
        case "mathrm":
        case "mathit":
        case "mathbf": {
            const argument = readArgument(latex, index);
            return { text: argument.content, end: argument.end };
        }
        case "operatorname": {
            const argument = readArgument(latex, index);
            return { text: convert(argument.content), end: argument.end };
        }
        case "cdot":
        case "times":
        case "ast":
            return { text: "*", end: index };
        case "div":
            return { text: "/", end: index };
        case "pm":
            return { text: "+-", end: index };
        case "mp":
            return { text: "-+", end: index };
        case "leq":
        case "le":
            return { text: "<=", end: index };
        case "geq":
        case "ge":
            return { text: ">=", end: index };
        case "neq":
        case "ne":
            return { text: "!=", end: index };
        case "approx":
            return { text: "~=", end: index };
        case "infty":
            return { text: "infinity", end: index };
        case "exponentialE":
            return { text: "e", end: index };
        case "imaginaryI":
            return { text: "i", end: index };
        case "placeholder": {
            const argument = readArgument(latex, index);
            return { text: "", end: argument.end };
        }
        case "displaystyle":
        case "textstyle":
        case "scriptstyle":
        case "limits":
        case "nolimits":
            return { text: "", end: index };
        case "{":
            return { text: "{", end: index };
        case "}":
            return { text: "}", end: index };
        case "%":
            return { text: "%", end: index };
        case "$":
            return { text: "$", end: index };
        case "&":
            return { text: "&", end: index };
        case "_":
            return { text: "_", end: index };
        case "#":
            return { text: "#", end: index };
    }
    if (SPACING.has(name)) return { text: " ", end: index };
    const greek = GREEK[name];
    if (greek) return { text: greek, end: index };
    if (FUNCTIONS.has(name)) return { text: name, end: index };
    return { text: name, end: index };
}

function convert(latex: string): string {
    let out = "";
    let i = 0;
    while (i < latex.length) {
        const char = latex[i]!;
        if (char === "\\") {
            const match = /^\\([a-zA-Z]+|.)/.exec(latex.slice(i));
            if (!match) {
                i++;
                continue;
            }
            const name = match[1]!;
            i += match[0].length;
            const result = commandToPlain(name, latex, i);
            out += result.text;
            i = result.end;
            continue;
        }
        if (char === "^" || char === "_") {
            const argument = readArgument(latex, i + 1);
            const inner = convert(argument.content);
            out += char === "^" ? `^${wrapExponent(inner)}` : `_${inner}`;
            i = argument.end;
            continue;
        }
        if (char === "{") {
            const group = readGroup(latex, i);
            if (group) {
                out += convert(group.content);
                i = group.end;
                continue;
            }
            i++;
            continue;
        }
        if (char === "}" || char === "&") {
            i++;
            continue;
        }
        if (char === "~") {
            out += " ";
            i++;
            continue;
        }
        out += char;
        i++;
    }
    return out;
}

export function latexToPlain(latex: string): string {
    return convert(latex).trim();
}

export function EquationEditor({
    onChange,
    onSolve,
    onClose,
    initialLatex,
}: {
    onChange: (plain: string) => void;
    onSolve: () => void;
    onClose: () => void;
    /** Pasted LaTeX to load into the editor on mount. */
    initialLatex?: string | undefined;
}): React.ReactElement {
    const { t } = useI18n();
    const fieldRef = useRef<MathfieldElement | null>(null);
    const loadedRef = useRef(false);
    const callbacks = useRef({ onChange, onSolve, initialLatex });

    const applySeed = (latex: string): void => {
        const field = fieldRef.current!;
        field.value = latex;
        callbacks.current.onChange(latexToPlain(field.value));
    };

    useEffect(() => {
        callbacks.current = { onChange, onSolve, initialLatex };
    }, [onChange, onSolve, initialLatex]);

    // The seed can also arrive while the editor is already open (another paste).
    useEffect(() => {
        if (initialLatex === undefined || !loadedRef.current) return;
        applySeed(initialLatex);
    }, [initialLatex]);

    useEffect(() => {
        let field: MathfieldElement | null = null;
        let handleInput: (() => void) | null = null;
        let handleKeyDown: ((event: KeyboardEvent) => void) | null = null;
        let disposed = false;

        void import("mathlive")
            .then(() => {
                if (disposed) return;
                loadedRef.current = true;
                const element = fieldRef.current!;
                field = element;
                handleInput = () => {
                    callbacks.current.onChange(latexToPlain(element.value));
                };
                if (callbacks.current.initialLatex) {
                    applySeed(callbacks.current.initialLatex);
                }
                handleKeyDown = (event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        callbacks.current.onSolve();
                    }
                };
                field.addEventListener("input", handleInput);
                field.addEventListener("keydown", handleKeyDown);
            })
            .catch(() => undefined);

        return () => {
            disposed = true;
            if (field && handleInput) field.removeEventListener("input", handleInput);
            if (field && handleKeyDown) field.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    return (
        <div className="equation-editor">
            <math-field
                ref={fieldRef}
                className="equation-editor__field"
                aria-label={t("solve.editorLabel")}
            />
            <div className="equation-editor__actions">
                <Text className="equation-editor__hint">{t("solve.editorHint")}</Text>
                <div className="equation-editor__buttons">
                    <Button appearance="subtle" size="small" onClick={onClose}>
                        {t("solve.editorClose")}
                    </Button>
                    <Button appearance="primary" size="small" onClick={onSolve}>
                        {t("solve.editorSolve")}
                    </Button>
                </div>
            </div>
        </div>
    );
}
