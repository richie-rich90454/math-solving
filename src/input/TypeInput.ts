import katex from 'katex';
import 'katex/dist/katex.min.css';

export class TypeInput {
  #container: HTMLElement;
  #textarea: HTMLTextAreaElement | null = null;
  #preview: HTMLElement | null = null;
  #changeCallbacks: Array<(expr: string, latex: string) => void> = [];

  #expr = '';
  #latex = '';

  get expression(): string { return this.#expr; }
  get latex(): string { return this.#latex; }

  constructor(container: HTMLElement) {
    this.#container = container;
  }

  render(): void {
    const wrapper = document.createElement('div');
    wrapper.className = 'type-input';

    const label = document.createElement('label');
    label.className = 'type-input__label';
    label.textContent = 'Enter a math problem';

    this.#textarea = document.createElement('fluent-text-area') as unknown as HTMLTextAreaElement;
    this.#textarea.className = 'type-input__textarea';
    this.#textarea.setAttribute('placeholder', 'e.g. x^2 + 3x + 2 = 0');
    this.#textarea.setAttribute('rows', '2');

    this.#textarea.addEventListener('input', () => {
      this.#expr = this.#textarea!.value;
      this.#latex = this.#toLatex(this.#expr);
      this.#updatePreview();
      for (const cb of this.#changeCallbacks) cb(this.#expr, this.#latex);
    });

    this.#preview = document.createElement('div');
    this.#preview.className = 'type-input__preview';

    wrapper.append(label, this.#textarea, this.#preview);
    this.#container.appendChild(wrapper);
  }

  setValue(expr: string): void {
    if (this.#textarea) this.#textarea.value = expr;
    this.#expr = expr;
    this.#latex = this.#toLatex(expr);
    this.#updatePreview();
  }

  focus(): void { this.#textarea?.focus(); }
  onChange(cb: (expr: string, latex: string) => void): void { this.#changeCallbacks.push(cb); }

  #updatePreview(): void {
    if (!this.#preview) return;
    if (!this.#latex.trim()) { this.#preview.innerHTML = ''; return; }
    try {
      katex.render(this.#latex, this.#preview, { displayMode: true, throwOnError: false });
    } catch {
      this.#preview.innerHTML = `<span class="type-input__error">Invalid expression</span>`;
    }
  }

  #toLatex(expr: string): string {
    return expr
      .replace(/\^(\S+)/g, '^{$1}')
      .replace(/_(\S+)/g, '_{$1}')
      .replace(/sqrt\(/g, '\\sqrt{')
      .replace(/pi/gi, '\\pi')
      .replace(/infinity|infty/gi, '\\infty')
      .replace(/\*/g, ' \\cdot ');
  }
}
