import { FluentUIRenderer } from "../ui/FluentUIRenderer.js";
import type { TypeInput } from "./TypeInput.js";

interface KeyDef {
    label: string;
    insert: string;
    row: number;
    wide?: boolean;
}

const KEYS: KeyDef[] = [
    { label: "x", insert: "x", row: 0 },
    { label: "y", insert: "y", row: 0 },
    { label: "z", insert: "z", row: 0 },
    { label: "n", insert: "n", row: 0 },
    { label: "(", insert: "(", row: 0 },
    { label: ")", insert: ")", row: 0 },
    { label: "|x|", insert: "|", row: 0 },
    { label: "⌫", insert: "BACKSPACE", row: 0 },

    { label: "7", insert: "7", row: 1 },
    { label: "8", insert: "8", row: 1 },
    { label: "9", insert: "9", row: 1 },
    { label: "+", insert: "+", row: 1 },
    { label: "−", insert: "-", row: 1 },
    { label: "^", insert: "^", row: 1 },
    { label: "√", insert: "sqrt()", row: 1 },
    { label: "÷", insert: "/", row: 1 },

    { label: "4", insert: "4", row: 2 },
    { label: "5", insert: "5", row: 2 },
    { label: "6", insert: "6", row: 2 },
    { label: "×", insert: "*", row: 2 },
    { label: "log", insert: "log()", row: 2 },
    { label: "ln", insert: "ln()", row: 2 },
    { label: "sin", insert: "sin()", row: 2 },
    { label: "cos", insert: "cos()", row: 2 },

    { label: "1", insert: "1", row: 3 },
    { label: "2", insert: "2", row: 3 },
    { label: "3", insert: "3", row: 3 },
    { label: "=", insert: "=", row: 3 },
    { label: "π", insert: "pi", row: 3 },
    { label: "e", insert: "e", row: 3 },
    { label: "tan", insert: "tan()", row: 3 },
    { label: "lim", insert: "lim", row: 3 },

    { label: "0", insert: "0", row: 4 },
    { label: ".", insert: ".", row: 4 },
    { label: ",", insert: ",", row: 4 },
    { label: "d/dx", insert: "d/dx", row: 4 },
    { label: "∫", insert: "integral()", row: 4 },
    { label: "∞", insert: "infinity", row: 4 },
    { label: "θ", insert: "theta", row: 4 },
    { label: "Σ", insert: "sum()", row: 4 },
];

export class MathKeyboard {
    #renderer = new FluentUIRenderer();
    #container: HTMLElement;
    #target: TypeInput | null = null;
    #collapsed = true;
    #element: HTMLElement | null = null;

    constructor(container: HTMLElement) {
        this.#container = container;
    }

    attachTo(target: TypeInput): void {
        this.#target = target;
    }

    render(): void {
        this.#element = this.#renderer.el("div", {
            class: "math-keyboard math-keyboard--collapsed",
        });

        const toggle = this.#renderer.el(
            "button",
            {
                class: "math-keyboard__toggle fluent-btn fluent-btn--subtle fluent-btn--small",
            },
            ["⌨ Math Keyboard"],
        );
        toggle.addEventListener("click", () => this.#toggle());

        const grid = this.#renderer.el("div", { class: "math-keyboard__grid" });

        const rows: HTMLElement[][] = [[], [], [], [], []];
        for (const key of KEYS) {
            const btn = this.#renderer.el(
                "button",
                {
                    class: `math-keyboard__key fluent-btn fluent-btn--secondary fluent-btn--medium${key.wide ? " math-keyboard__key--wide" : ""}`,
                },
                [key.label],
            );
            btn.addEventListener("click", () => this.#insert(key.insert));
            rows[key.row]!.push(btn);
        }

        for (const row of rows) {
            const rowEl = this.#renderer.el("div", { class: "math-keyboard__row" });
            for (const btn of row) rowEl.appendChild(btn);
            grid.appendChild(rowEl);
        }

        this.#element.append(toggle, grid);
        this.#container.appendChild(this.#element);
    }

    #toggle(): void {
        this.#collapsed = !this.#collapsed;
        this.#element?.classList.toggle("math-keyboard--collapsed", this.#collapsed);
    }

    #insert(text: string): void {
        if (!this.#target) return;
        const ta = document.querySelector(".type-input__textarea") as HTMLTextAreaElement;
        if (!ta) return;

        if (text === "BACKSPACE") {
            const start = ta.selectionStart;
            if (start > 0) {
                const val = ta.value;
                ta.value = val.slice(0, start - 1) + val.slice(ta.selectionEnd);
                ta.selectionStart = ta.selectionEnd = start - 1;
            }
        } else {
            const start = ta.selectionStart;
            const end = ta.selectionEnd;
            const val = ta.value;
            ta.value = val.slice(0, start) + text + val.slice(end);
            ta.selectionStart = ta.selectionEnd = start + text.length;
        }

        ta.dispatchEvent(new Event("input", { bubbles: true }));
        ta.focus();
    }
}
