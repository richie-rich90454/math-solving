import Algebrite from 'algebrite';
import type { SolverResult, SolutionStep } from '../../types/index.js';

export class AlgebraSolver {
  solve(expression: string): SolverResult {
    const expr = expression.trim();
    const steps: SolutionStep[] = [];
    let result = '';
    let resultLatex = '';
    let error: string | undefined;

    const containsEquals = expr.includes('=');
    const latex = this.#toLatex(expr);

    if (containsEquals) {
      const parts = expr.split('=');
      const left = parts[0]?.trim() ?? '0';
      const right = parts[1]?.trim() ?? '0';
      steps.push({
        index: 0, description: 'Move all terms to one side',
        expression: `(${left}) - (${right}) = 0`,
        latex: `${this.#toLatex(left)} - (${this.#toLatex(right)}) = 0`,
      });

      const { value, err } = this.#safeRun(`simplify(${left} - (${right}))`);
      if (!err) {
        steps.push({ index: 1, description: 'Simplify', expression: value, latex: this.#toLatex(value) });
        const roots = this.#safeRun(`roots(${left} - (${right}), x)`);
        if (!roots.err) {
          result = roots.value;
          steps.push({ index: 2, description: 'Find roots', expression: result, latex: this.#toLatex(result) });
        } else {
          const solved = this.#safeRun(`solve(${expr}, x)`);
          if (!solved.err) {
            result = solved.value;
            steps.push({ index: 2, description: 'Solve equation', expression: result, latex: this.#toLatex(result) });
          } else {
            error = solved.err;
          }
        }
      } else {
        error = err;
      }
    } else {
      const sim = this.#safeRun(`simplify(${expr})`);
      if (!sim.err) {
        steps.push({ index: 0, description: 'Simplify', expression: sim.value, latex: this.#toLatex(sim.value) });
        result = sim.value;
      } else {
        const fac = this.#safeRun(`factor(${expr})`);
        if (!fac.err) {
          steps.push({ index: 0, description: 'Factor', expression: fac.value, latex: this.#toLatex(fac.value) });
          result = fac.value;
        } else if (/^[\d+\-*/().^x\s]+$/.test(expr)) {
          const ev = this.#safeRun(`${expr}`);
          if (!ev.err) {
            steps.push({ index: 0, description: 'Evaluate', expression: ev.value, latex: this.#toLatex(ev.value) });
            result = ev.value;
          } else {
            error = ev.err;
          }
        } else {
          error = fac.err;
        }
      }
    }

    if (error && !result) {
      const errLatex = `\\text{${error}}`;
      return { expression: expr, latex, resultLatex: errLatex, steps, raw: result, error };
    }
    return { expression: expr, latex, resultLatex: resultLatex || this.#toLatex(result || expr), steps, raw: result };
  }

  #safeRun(cmd: string): { value: string; err?: string } {
    try {
      const raw = String(Algebrite.run(cmd));
      if (raw.startsWith('Stop:') || raw === 'nil' || raw === '[]' || raw === '' || /^Stop\b/.test(raw)) {
        return { value: raw, err: 'Unable to compute this expression' };
      }
      if (raw.includes('number too big') || raw.includes('too big')) {
        return { value: raw, err: 'Numbers are too large for exact computation' };
      }
      return { value: raw };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return { value: msg, err: this.#formatError(msg) };
    }
  }

  #formatError(msg: string): string {
    if (msg.includes('number too big')) return 'Numbers too large to compute';
    if (msg.includes('Stop:')) return msg.replace(/^Stop:\s*/i, '').replace(/[^a-zA-Z0-9\s]/g, ' ').trim();
    if (msg.includes('TIMESPACE')) return 'Expression too complex';
    if (msg.includes('symbol')) return 'Unrecognized expression';
    return msg.length > 60 ? 'Could not solve this expression' : msg;
  }

  #toLatex(expr: string): string {
    let s = String(expr)
      .replace(/\^(\S+)/g, '^{$1}')
      .replace(/\*/g, ' \\cdot ')
      .replace(/sqrt\(/g, '\\sqrt{')
      .replace(/pi/gi, '\\pi')
      .replace(/infinity|infty/gi, '\\infty');
    if (s.startsWith('[') && s.endsWith(']')) {
      s = s.slice(1, -1).split(',').map((v: string) => `x = ${v.trim()}`).join(',\\ ');
    }
    return s;
  }
}
