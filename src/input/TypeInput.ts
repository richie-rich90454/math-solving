import katex from "katex";
import "katex/dist/katex.min.css";

export class TypeInput {
    #container: HTMLElement;
    #fluentTA: HTMLElement | null = null;
    #preview: HTMLElement | null = null;
    #changeCallbacks: Array<(expr: string, latex: string) => void> = [];
    #expr = "";
    #latex = "";

    get expression(): string {
        return this.#expr;
    }
    get latex(): string {
        return this.#latex;
    }

    constructor(container: HTMLElement) {
        this.#container = container;
    }

    render(): void {
        const wrapper = document.createElement("div");
        wrapper.className = "type-input";

        const label = document.createElement("label");
        label.className = "type-input__label";
        label.textContent = "Enter a math problem";

        this.#fluentTA = document.createElement("fluent-text-area");
        this.#fluentTA.className = "type-input__textarea";
        this.#fluentTA.setAttribute("placeholder", "e.g. x^2 + 3x + 2 = 0");
        this.#fluentTA.setAttribute("rows", "2");

        this.#fluentTA.addEventListener("input", () => {
            this.#expr = this.#fluentTA!.getAttribute("value") || "";
            this.#latex = this.#toLatex(this.#expr);
            this.#updatePreview();
            for (const cb of this.#changeCallbacks) cb(this.#expr, this.#latex);
        });

        this.#preview = document.createElement("div");
        this.#preview.className = "type-input__preview";

        wrapper.append(label, this.#fluentTA, this.#preview);
        this.#container.appendChild(wrapper);
    }

    insertAtCursor(text: string): void {
        if (!this.#fluentTA) return;
        const ta = this.#getNativeTextarea();
        if (!ta) return;
        const s = ta.selectionStart;
        const e = ta.selectionEnd;
        ta.setRangeText(text, s, e, "select");
        ta.selectionStart = ta.selectionEnd = s + text.length;
        this.#syncFromNative(ta);
        ta.focus();
    }

    deleteAtCursor(): void {
        if (!this.#fluentTA) return;
        const ta = this.#getNativeTextarea();
        if (!ta) return;
        const s = ta.selectionStart;
        if (s > 0) {
            const e = ta.selectionEnd;
            ta.setRangeText("", s - 1, Math.max(e, s), "end");
            ta.selectionStart = ta.selectionEnd = s - 1;
        }
        this.#syncFromNative(ta);
        ta.focus();
    }

    #getNativeTextarea(): HTMLTextAreaElement | null {
        if (!this.#fluentTA) return null;
        const root = (this.#fluentTA as any).shadowRoot;
        if (root) return root.querySelector("textarea");
        // fallback for non-shadow DOM
        return (
            this.#fluentTA.querySelector("textarea") ||
            (this.#fluentTA as unknown as HTMLTextAreaElement)
        );
    }

    #syncFromNative(ta: HTMLTextAreaElement): void {
        this.#expr = ta.value;
        // sync the fluent component's attribute
        if (this.#fluentTA) this.#fluentTA.setAttribute("value", ta.value);
        this.#latex = this.#toLatex(this.#expr);
        this.#updatePreview();
        for (const cb of this.#changeCallbacks) cb(this.#expr, this.#latex);
    }

    setValue(expr: string): void {
        if (this.#fluentTA) {
            this.#fluentTA.setAttribute("value", expr);
            const ta = this.#getNativeTextarea();
            if (ta) ta.value = expr;
        }
        this.#expr = expr;
        this.#latex = this.#toLatex(expr);
        this.#updatePreview();
    }

    focus(): void {
        this.#fluentTA?.focus();
    }

    onChange(cb: (expr: string, latex: string) => void): void {
        this.#changeCallbacks.push(cb);
    }

    #updatePreview(): void {
        if (!this.#preview) return;
        if (!this.#latex.trim()) {
            this.#preview.innerHTML = "";
            return;
        }
        try {
            katex.render(this.#latex, this.#preview, { displayMode: true, throwOnError: false });
        } catch {
            this.#preview.innerHTML = '<span class="type-input__error">Invalid expression</span>';
        }
    }

    #toLatex(expr: string): string {
        return expr
            .replace(/\^(\S+)/g, "^{$1}")
            .replace(/_(\S+)/g, "_{$1}")
            .replace(/sqrt\(/g, "\\sqrt{")
            .replace(/pi/gi, "\\pi")
            .replace(/infinity|infty/gi, "\\infty")
            .replace(/\*/g, " \\cdot ");
    }
}
