import MathJax from 'mathjax';
import { FluentUIRenderer } from '../ui/FluentUIRenderer.js';
import type { SolutionStep } from '../types/index.js';

export class StepRenderer {
  #renderer = new FluentUIRenderer();
  #mj: Awaited<ReturnType<typeof MathJax.init>> | null = null;
  #ready = false;

  async init(): Promise<void> {
    this.#mj = await MathJax.init({
      loader: { load: ['input/tex', 'output/chtml'] },
      tex: { inlineMath: [['$', '$'], ['\\(', '\\)']] },
    });
    this.#ready = true;
  }

  render(steps: SolutionStep[], resultLatex: string): HTMLElement {
    const container = this.#renderer.el('div', { class: 'step-renderer' });

    const resultSection = this.#renderer.el('div', { class: 'step-renderer__result' });
    const resultLabel = this.#renderer.el('span', { class: 'step-renderer__result-label' }, ['Result:']);
    resultSection.appendChild(resultLabel);

    if (this.#ready && this.#mj) {
      const resultEl = this.#renderer.el('div', { class: 'step-renderer__math' });
      this.#mj.tex2chtmlPromise(resultLatex, { display: true }).then(node => {
        resultEl.innerHTML = '';
        resultEl.appendChild(node);
      });
      resultSection.appendChild(resultEl);
    } else {
      resultSection.appendChild(this.#renderer.el('span', {}, [resultLatex]));
    }

    container.appendChild(resultSection);

    if (steps.length === 0) return container;

    const stepsList = this.#renderer.el('ol', { class: 'step-renderer__list' });
    for (const step of steps) {
      const li = this.#renderer.el('li', { class: 'step-renderer__step' });

      const desc = this.#renderer.el('span', { class: 'step-renderer__desc' }, [`${step.index + 1}. ${step.description}`]);
      li.appendChild(desc);

      if (step.latex && this.#ready && this.#mj) {
        const mathEl = this.#renderer.el('div', { class: 'step-renderer__math' });
        this.#mj.tex2chtmlPromise(step.latex, { display: true }).then(node => {
          mathEl.innerHTML = '';
          mathEl.appendChild(node);
        });
        li.appendChild(mathEl);
      } else if (step.expression) {
        li.appendChild(this.#renderer.el('code', { class: 'step-renderer__expr' }, [step.expression]));
      }

      stepsList.appendChild(li);
    }
    container.appendChild(stepsList);

    return container;
  }
}
