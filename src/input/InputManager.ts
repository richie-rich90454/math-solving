import { TypeInput } from "./TypeInput.js";
import { MathKeyboard } from "./MathKeyboard.js";
import type { SolverResult } from "../types/index.js";

export class InputManager {
    #typeInput: TypeInput;
    #keyboard: MathKeyboard;
    #onChangeCallbacks: Array<(expr: string, latex: string) => void> = [];

    constructor(container: HTMLElement) {
        this.#typeInput = new TypeInput(container);
        this.#keyboard = new MathKeyboard(container);
        this.#typeInput.onChange((expr, latex) => {
            for (const cb of this.#onChangeCallbacks) cb(expr, latex);
        });
        this.#keyboard.attachTo(this.#typeInput);
    }

    get expression(): string {
        return this.#typeInput.expression;
    }
    get latex(): string {
        return this.#typeInput.latex;
    }

    setExpression(expr: string): void {
        this.#typeInput.setValue(expr);
    }

    onChange(cb: (expr: string, latex: string) => void): void {
        this.#onChangeCallbacks.push(cb);
    }

    focus(): void {
        this.#typeInput.focus();
    }

    render(): void {
        this.#typeInput.render();
        this.#keyboard.render();
    }
}
