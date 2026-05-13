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
    { label: "=", insert: "=", row: 0 },
    { label: "(", insert: "(", row: 0 },
    { label: ")", insert: ")", row: 0 },
    { label: "|...|", insert: "|", row: 0 },
    { label: "DEL", insert: "DELETE", row: 0 },

    { label: "7", insert: "7", row: 1 },
    { label: "8", insert: "8", row: 1 },
    { label: "9", insert: "9", row: 1 },
    { label: "+", insert: "+", row: 1 },
    { label: "-", insert: "-", row: 1 },
    { label: "^", insert: "^", row: 1 },
    { label: "sqrt", insert: "sqrt()", row: 1 },
    { label: "/", insert: "/", row: 1 },

    { label: "4", insert: "4", row: 2 },
    { label: "5", insert: "5", row: 2 },
    { label: "6", insert: "6", row: 2 },
    { label: "*", insert: "*", row: 2 },
    { label: "log()", insert: "log()", row: 2 },
    { label: "ln()", insert: "ln()", row: 2 },
    { label: "sin()", insert: "sin()", row: 2 },
    { label: "cos()", insert: "cos()", row: 2 },

    { label: "1", insert: "1", row: 3 },
    { label: "2", insert: "2", row: 3 },
    { label: "3", insert: "3", row: 3 },
    { label: "0", insert: "0", row: 3 },
    { label: "pi", insert: "pi", row: 3 },
    { label: "e", insert: "e", row: 3 },
    { label: "tan()", insert: "tan()", row: 3 },
    { label: "csc()", insert: "csc()", row: 3 },

    { label: ".", insert: ".", row: 4 },
    { label: "dx", insert: "dx", row: 4 },
    { label: "d/dx", insert: "d/dx ", row: 4 },
    { label: "\\int", insert: "integral ", row: 4 },
    { label: "\\infty", insert: "infinity", row: 4 },
    { label: "\\theta", insert: "theta", row: 4 },
    { label: "\\alpha", insert: "alpha", row: 4 },
    { label: "\\beta", insert: "beta", row: 4 },
];

export class MathKeyboard {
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
        this.#element = document.createElement("div");
        this.#element.className = "math-keyboard math-keyboard--collapsed";

        const toggle = document.createElement("fluent-button");
        toggle.setAttribute("appearance", "stealth");
        toggle.setAttribute("size", "small");
        toggle.className = "math-keyboard__toggle";
        toggle.textContent = "Math Keyboard";
        toggle.addEventListener("click", () => this.#toggle());

        const grid = document.createElement("div");
        grid.className = "math-keyboard__grid";

        const rows: HTMLElement[][] = [[], [], [], [], []];
        for (const key of KEYS) {
            const btn = document.createElement("fluent-button");
            btn.setAttribute("appearance", "neutral");
            btn.setAttribute("size", "small");
            btn.className = "math-keyboard__key";
            btn.style.flex = "1";
            btn.style.minWidth = "0";
            btn.textContent = key.label;
            btn.addEventListener("click", () => this.#insert(key.insert));
            rows[key.row]!.push(btn);
        }

        for (const row of rows) {
            const rowEl = document.createElement("div");
            rowEl.className = "math-keyboard__row";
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
        if (text === "DELETE") {
            this.#target.deleteAtCursor();
            return;
        }
        this.#target.insertAtCursor(text);
    }
}
