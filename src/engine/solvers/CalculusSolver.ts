import nerdamer from 'nerdamer';
import type { SolverResult, SolutionStep } from '../../types/index.js';

export class CalculusSolver {
  solve(expression: string): SolverResult {
    const steps: SolutionStep[] = [];
    let result = '';
    let resultLatex = '';

    try {
      const e = expression.toLowerCase().replace(/\s+/g, '');

      if (e.startsWith('d/dx') || e.includes('derivative') || e.includes('differentiate')) {
        const fn = expression.replace(/d\/dx|derivative\s*of|differentiate\s*/gi, '').trim();
        const r = nerdamer(`diff(${fn}, x)`).evaluate();
        result = String(r);
        resultLatex = this.#toLatex(`\\frac{d}{dx}(${fn}) = ${result}`);
        steps.push({ index: 0, description: 'Apply derivative rules', expression: `diff(${fn}, x)`, latex: `\\frac{d}{dx}(${this.#toLatex(fn)})` });
        steps.push({ index: 1, description: 'Compute derivative', expression: result, latex: this.#toLatex(result) });
      } else if (e.includes('integral') || e.includes('∫') || e.includes('integrate')) {
        const fn = expression.replace(/integral\s*of|integrate|∫/gi, '').trim();
        const r = nerdamer(`integrate(${fn}, x)`).evaluate();
        result = String(r);
        resultLatex = this.#toLatex(`\\int (${fn}) \\,dx = ${result}`);
        steps.push({ index: 0, description: 'Apply integration rules', expression: `integrate(${fn}, x)`, latex: `\\int (${this.#toLatex(fn)}) \\,dx` });
        steps.push({ index: 1, description: 'Compute integral', expression: result, latex: this.#toLatex(result) });
      } else if (e.includes('limit') || e.includes('lim')) {
        const r = nerdamer(e).evaluate();
        result = String(r);
        resultLatex = this.#toLatex(result);
        steps.push({ index: 0, description: 'Evaluate limit', expression: result, latex: resultLatex });
      } else {
        const r = nerdamer(expression).evaluate();
        result = String(r);
        resultLatex = this.#toLatex(result);
        steps.push({ index: 0, description: 'Evaluate expression', expression: result, latex: resultLatex });
      }
    } catch {
      result = 'Could not evaluate';
      resultLatex = '\\text{Could not evaluate}';
    }

    return { expression, latex: this.#toLatex(expression), steps, raw: result };
  }

  #toLatex(expr: string): string {
    return expr
      .replace(/\^(\S+)/g, '^{$1}')
      .replace(/\*/g, ' \\cdot ');
  }
}
