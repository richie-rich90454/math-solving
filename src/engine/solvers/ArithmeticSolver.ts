import type { SolverResult, SolutionStep } from '../../types/index.js';

interface Token {
  type: 'number' | 'op' | 'lparen' | 'rparen';
  value: string;
  prec: number;
}

export class ArithmeticSolver {
  solve(expression: string): SolverResult {
    const steps: SolutionStep[] = [];
    const tokens = this.#tokenize(expression);
    const result = this.#evalTokens(tokens, steps);
    return {
      expression,
      latex: this.#toLatex(expression),
      resultLatex: this.#toLatex(String(result)),
      steps,
      raw: String(result),
    };
  }

  #tokenize(expr: string): Token[] {
    const tokens: Token[] = [];
    let i = 0;
    while (i < expr.length) {
      const ch = expr[i]!;
      if (/\s/.test(ch)) { i++; continue; }
      if (/\d|\./.test(ch)) {
        let num = '';
        while (i < expr.length && /[\d.]/.test(expr[i]!)) num += expr[i++];
        tokens.push({ type: 'number', value: num, prec: 0 });
      } else if (ch === '(') {
        tokens.push({ type: 'lparen', value: '(', prec: 0 });
        i++;
      } else if (ch === ')') {
        tokens.push({ type: 'rparen', value: ')', prec: 0 });
        i++;
      } else if ('+-*/^'.includes(ch)) {
        const prec = ch === '^' ? 3 : ch === '*' || ch === '/' ? 2 : 1;
        tokens.push({ type: 'op', value: ch!, prec });
        i++;
      } else {
        i++;
      }
    }
    return tokens;
  }

  #evalTokens(tokens: Token[], steps: SolutionStep[]): number {
    let stepNum = 0;

    const toRPN = (t: Token[]): Token[] => {
      const out: Token[] = [];
      const ops: Token[] = [];
      for (const tok of t) {
        if (tok.type === 'number') { out.push(tok); }
        else if (tok.type === 'lparen') { ops.push(tok); }
        else if (tok.type === 'rparen') {
          while (ops.length && ops[ops.length - 1]!.type !== 'lparen') out.push(ops.pop()!);
          ops.pop();
        } else {
          while (ops.length && ops[ops.length - 1]!.type === 'op' && ops[ops.length - 1]!.prec >= tok.prec) {
            out.push(ops.pop()!);
          }
          ops.push(tok);
        }
      }
      while (ops.length) out.push(ops.pop()!);
      return out;
    };

    const evalRPN = (rpn: Token[]): number => {
      const stack: number[] = [];
      for (const tok of rpn) {
        if (tok.type === 'number') {
          stack.push(parseFloat(tok.value));
        } else {
          const b = stack.pop()!;
          const a = stack.pop()!;
          let result: number;
          switch (tok.value) {
            case '+': result = a + b; break;
            case '-': result = a - b; break;
            case '*': result = a * b; break;
            case '/': result = a / b; break;
            case '^': result = Math.pow(a, b); break;
            default: result = 0;
          }
          const desc = `${this.#format(a)} ${this.#opSymbol(tok.value)} ${this.#format(b)} = ${this.#format(result)}`;
          steps.push({ index: ++stepNum, description: `Compute step ${stepNum}`, expression: desc, latex: this.#toLatex(desc) });
          stack.push(result);
        }
      }
      return stack[0]!;
    };

    const rpn = toRPN(tokens);
    const result = evalRPN(rpn);
    return result;
  }

  #format(n: number): string {
    return Number.isInteger(n) ? String(n) : parseFloat(n.toFixed(10)).toString();
  }

  #opSymbol(op: string): string {
    return { '+': '+', '-': '−', '*': '×', '/': '÷', '^': '^' }[op] ?? op;
  }

  #toLatex(expr: string): string {
    return expr.replace(/\*/g, ' \\times ').replace(/\^(\S+)/g, '^{$1}');
  }
}
