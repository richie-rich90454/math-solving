import Algebrite from 'algebrite';
import type { SolverResult, SolutionStep } from '../../types/index.js';

export class AlgebraSolver {
  solve(expression: string): SolverResult {
    const expr = expression.replace(/\^/g, '^');
    const steps: SolutionStep[] = [];
    let result = '';
    let resultLatex = '';

    const containsEquals = expr.includes('=');

    if (containsEquals) {
      const [left, right] = expr.split('=').map(s => s.trim());
      const moved = `(${left}) - (${right})`;
      steps.push({ index: 0, description: 'Move all terms to one side', expression: moved, latex: `${this.#toLatex(left!)} - (${this.#toLatex(right!)}) = 0` });

      try {
        const simplified = Algebrite.run(`simplify(${left!} - (${right!}))`);
        steps.push({ index: 1, description: 'Simplify expression', expression: String(simplified), latex: this.#toLatex(String(simplified)) });

        const roots = Algebrite.run(`roots(${left!} - (${right!}), x)`);
        result = String(roots);
        resultLatex = this.#toLatex(result);
        steps.push({ index: 2, description: 'Solve for variable', expression: result, latex: resultLatex, rule: 'roots' });
      } catch {
        try {
          const solved = Algebrite.run(`solve(${expr}, x)`);
          result = String(solved);
          resultLatex = this.#toLatex(result);
          steps.push({ index: 2, description: 'Solve equation', expression: result, latex: resultLatex, rule: 'solve' });
        } catch {
          result = 'Could not solve';
          resultLatex = '\\text{Could not solve}';
        }
      }
    } else {
      try {
        const simplified = Algebrite.run(`simplify(${expr})`);
        steps.push({ index: 0, description: 'Simplify expression', expression: String(simplified), latex: this.#toLatex(String(simplified)) });
        result = String(simplified);
        resultLatex = this.#toLatex(result);
      } catch {
        try {
          const factored = Algebrite.run(`factor(${expr})`);
          steps.push({ index: 0, description: 'Factor expression', expression: String(factored), latex: this.#toLatex(String(factored)) });
          result = String(factored);
          resultLatex = this.#toLatex(result);
        } catch {
          result = expr;
          resultLatex = this.#toLatex(expr);
        }
      }
    }

    return { expression: expr, latex: this.#toLatex(expr), steps, raw: result };
  }

  #toLatex(expr: string): string {
    return expr
      .replace(/\^(\S+)/g, '^{$1}')
      .replace(/\*/g, ' \\cdot ')
      .replace(/sqrt\(/g, '\\sqrt{')
      .replace(/pi/gi, '\\pi');
  }
}
