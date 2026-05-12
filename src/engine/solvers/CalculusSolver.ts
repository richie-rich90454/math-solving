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
        const r = this.#safeNerdamer(`diff(${fn}, x)`);
        if (r.err) throw new Error(r.err);
        result = r.value;
        resultLatex = this.#toLatex(`\\frac{d}{dx}(${fn}) = ${result}`);
        steps.push({ index: 0, description: 'Apply derivative rules', expression: `d/dx(${fn})`, latex: `\\frac{d}{dx}(${this.#toLatex(fn)})` });
        steps.push({ index: 1, description: 'Result', expression: result, latex: this.#toLatex(result) });
      } else if (e.includes('integral') || e.includes('∫') || e.includes('integrate')) {
        const fn = expression.replace(/integral\s*of|integrate|∫/gi, '').trim();
        const r = this.#safeNerdamer(`integrate(${fn}, x)`);
        if (r.err) throw new Error(r.err);
        result = r.value;
        resultLatex = this.#toLatex(`\\int (${fn}) \\,dx = ${result}`);
        steps.push({ index: 0, description: 'Apply integration rules', expression: `∫(${fn})dx`, latex: `\\int (${this.#toLatex(fn)}) \\,dx` });
        steps.push({ index: 1, description: 'Result', expression: result, latex: this.#toLatex(result) });
      } else if (e.includes('limit') || e.includes('lim')) {
        const r = this.#safeNerdamer(expression);
        if (r.err) throw new Error(r.err);
        result = r.value;
        resultLatex = this.#toLatex(result);
        steps.push({ index: 0, description: 'Evaluate limit', expression: result, latex: resultLatex });
      } else {
        const r = this.#safeNerdamer(expression);
        if (r.err) throw new Error(r.err);
        result = r.value;
        resultLatex = this.#toLatex(result);
        steps.push({ index: 0, description: 'Evaluate', expression: result, latex: resultLatex });
      }
    } catch (e) {
      steps.push({ index: 0, description: 'Error', expression: String(e), latex: `\\text{${e instanceof Error ? e.message : String(e)}}` });
      resultLatex = `\\text{Could not evaluate}`;
    }

    return { expression, latex: this.#toLatex(expression), resultLatex: resultLatex || this.#toLatex(result || expression), steps, raw: result };
  }

  #safeNerdamer(expr: string): { value: string; err?: string } {
    try {
      const r = nerdamer(expr).evaluate();
      const v = String(r);
      if (!v || v === 'undefined') return { value: v, err: 'Could not evaluate' };
      return { value: v };
    } catch (e) {
      return { value: '', err: e instanceof Error ? e.message : String(e) };
    }
  }

  #toLatex(expr: string): string {
    return String(expr).replace(/\^(\S+)/g, '^{$1}').replace(/\*/g, ' \\cdot ');
  }
}
