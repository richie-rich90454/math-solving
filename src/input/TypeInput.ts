import MathJax from 'mathjax';
import { FluentUIRenderer } from '../ui/FluentUIRenderer.js';

export class TypeInput {
  #renderer = new FluentUIRenderer();
  #container: HTMLElement;
  #textarea: HTMLTextAreaElement | null = null;
  #preview: HTMLElement | null = null;
  #changeCallbacks: Array<(expr: string, latex: string) => void> = [];
  #mjReady = false;
  #mj: Awaited<ReturnType<typeof MathJax.init>> | null = null;

  #expr = '';
  #latex = '';

  get expression(): string { return this.#expr; }
  get latex(): string { return this.#latex; }

  constructor(container: HTMLElement) {
    this.#container = container;
    this.#initMathJax();
  }

  async #initMathJax(): Promise<void> {
    this.#mj = await MathJax.init({
      loader: { load: ['input/tex', 'output/chtml'] },
      tex: { inlineMath: [['$', '$'], ['\\(', '\\)']] },
    });
    this.#mjReady = true;
  }

  render(): void {
    const wrapper = this.#renderer.el('div', { class: 'type-input' });

    const label = this.#renderer.el('label', { class: 'type-input__label' }, ['Enter a math problem']);

    this.#textarea = this.#renderer.el('textarea', {
      class: 'type-input__textarea fluent-textfield__input',
      placeholder: 'e.g. x^2 + 3x + 2 = 0',
      rows: '2',
    }) as HTMLTextAreaElement;

    this.#textarea.addEventListener('input', () => {
      this.#expr = this.#textarea!.value;
      this.#latex = this.#toLatex(this.#expr);
      this.#updatePreview();
      for (const cb of this.#changeCallbacks) cb(this.#expr, this.#latex);
    });

    this.#preview = this.#renderer.el('div', { class: 'type-input__preview' });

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

  async #updatePreview(): Promise<void> {
    if (!this.#preview || !this.#mjReady || !this.#mj) return;
    if (!this.#latex) { this.#preview.innerHTML = ''; return; }
    try {
      const node = await this.#mj.tex2chtmlPromise(this.#latex, { display: true });
      this.#preview.innerHTML = '';
      this.#preview.appendChild(node);
    } catch {
      this.#preview.innerHTML = `<span class="type-input__error">Invalid expression</span>`;
    }
  }

  #toLatex(expr: string): string {
    let s = expr
      .replace(/\^(\S+)/g, '^{$1}')
      .replace(/_(\S+)/g, '_{$1}')
      .replace(/sqrt\(/g, '\\sqrt{')
      .replace(/\\sqrt\{([^}]*)\}/g, (_, inner) => `\\sqrt{${inner}}`)
      .replace(/pi/gi, '\\pi')
      .replace(/infinity|infty/gi, '\\infty')
      .replace(/\*/g, ' \\cdot ');
    return s;
  }
}
