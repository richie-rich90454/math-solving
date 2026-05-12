import type { PracticeProblem, SolverCategory } from "../types/index.js";

interface ProblemTemplate {
    generate: (difficulty: 1 | 2 | 3) => {
        question: string;
        questionLatex: string;
        answer: string;
        answerLatex: string;
    };
    category: SolverCategory;
}

const TEMPLATES: ProblemTemplate[] = [
    {
        category: "arithmetic",
        generate: (d) => {
            const max = d === 1 ? 10 : d === 2 ? 50 : 100;
            const ops = d === 1 ? ["+", "-"] : d === 2 ? ["+", "-", "*"] : ["+", "-", "*", "/"];
            const op = ops[Math.floor(Math.random() * ops.length)]!;
            let a = Math.floor(Math.random() * max) + 1;
            let b = Math.floor(Math.random() * max) + 1;
            if (op === "/") b = Math.floor(Math.random() * 10) + 1;
            const expr = `${a} ${op === "*" ? "×" : op === "/" ? "÷" : op} ${b}`;
            const answer = evalOp(a, b, op);
            return {
                question: `What is ${a} ${op === "*" ? "×" : op === "/" ? "÷" : op} ${b}?`,
                questionLatex: `${a} ${op === "*" ? "\\times" : op === "/" ? "\\div" : op} ${b}`,
                answer: String(answer),
                answerLatex: String(answer),
            };
        },
    },
    {
        category: "algebra",
        generate: (d) => {
            const a = randInt(1, d * 5);
            const b = randInt(-10, 10);
            const c = randInt(-20, 20);
            const root = -b / a;
            let question: string, qLatex: string, answer: string;
            if (d === 1) {
                question = `Solve: ${a}x + ${b} = ${c}`;
                qLatex = `${a}x + ${b} = ${c}`;
                answer = `x = ${(c - b) / a}`;
            } else if (d === 2) {
                question = `Solve: ${a}x^2 + ${b}x + ${c} = 0`;
                qLatex = `${a}x^{2} + ${b}x + ${c} = 0`;
                const disc = b * b - 4 * a * c;
                if (disc >= 0) {
                    const sqrtD = Math.sqrt(disc);
                    answer = `x = ${(-b + sqrtD) / (2 * a)} or x = ${(-b - sqrtD) / (2 * a)}`;
                } else {
                    answer = "No real solutions";
                }
            } else {
                const aa = randInt(1, 3);
                const bb = randInt(-5, 5);
                question = `Simplify: (${aa}x + ${bb})^2`;
                qLatex = `(${aa}x + ${bb})^{2}`;
                answer = `${aa * aa}x^2 + ${2 * aa * bb}x + ${bb * bb}`;
            }
            return { question, questionLatex: qLatex, answer, answerLatex: answer };
        },
    },
    {
        category: "trigonometry",
        generate: (d) => {
            const angles = [30, 45, 60, 90];
            const angle = angles[Math.floor(Math.random() * angles.length)]!;
            const funcs = ["sin", "cos", "tan"];
            const fn = funcs[Math.floor(Math.random() * funcs.length)]!;
            const vals: Record<string, Record<string, string>> = {
                sin: { "30": "1/2", "45": "√2/2", "60": "√3/2", "90": "1" },
                cos: { "30": "√3/2", "45": "√2/2", "60": "1/2", "90": "0" },
                tan: { "30": "√3/3", "45": "1", "60": "√3", "90": "undefined" },
            };
            const answer = vals[fn]![String(angle)]!;
            return {
                question: `What is ${fn}(${angle}°)?`,
                questionLatex: `\\${fn}(${angle}^{\\circ})`,
                answer,
                answerLatex: answer,
            };
        },
    },
    {
        category: "calculus",
        generate: (d) => {
            const coeff = randInt(1, d * 3);
            const exp = randInt(1, d);
            const fn =
                d === 1
                    ? "derivative"
                    : d === 2
                      ? "integral"
                      : Math.random() > 0.5
                        ? "derivative"
                        : "integral";
            if (fn === "derivative") {
                return {
                    question: `Find the derivative of ${coeff}x^${exp}`,
                    questionLatex: `\\frac{d}{dx}(${coeff}x^{${exp}})`,
                    answer: `${coeff * exp}x^${exp - 1}`,
                    answerLatex: `${coeff * exp}x^{${exp - 1}}`,
                };
            }
            const ansCoeff = coeff / (exp + 1);
            return {
                question: `Find the integral of ${coeff}x^${exp}`,
                questionLatex: `\\int ${coeff}x^{${exp}} \\,dx`,
                answer: `${Number.isInteger(ansCoeff) ? ansCoeff : `${coeff}/${exp + 1}`}x^${exp + 1} + C`,
                answerLatex: `\\frac{${coeff}}{${exp + 1}}x^{${exp + 1}} + C`,
            };
        },
    },
];

function evalOp(a: number, b: number, op: string): number {
    switch (op) {
        case "+":
            return a + b;
        case "-":
            return a - b;
        case "*":
            return a * b;
        case "/":
            return parseFloat((a / b).toFixed(4));
        default:
            return 0;
    }
}

function randInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export class PracticeGenerator {
    generate(category: SolverCategory, difficulty: 1 | 2 | 3): PracticeProblem {
        const templates = TEMPLATES.filter((t) => t.category === category);
        const t =
            templates.length > 0
                ? templates[Math.floor(Math.random() * templates.length)]!
                : TEMPLATES[0]!;
        const p = t.generate(difficulty);
        return {
            id: `practice-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            question: p.question,
            questionLatex: p.questionLatex,
            answer: p.answer,
            answerLatex: p.answerLatex,
            category: t.category,
            difficulty,
            hints: [],
        };
    }

    generateBatch(
        categories: SolverCategory[],
        difficulty: 1 | 2 | 3,
        count: number,
    ): PracticeProblem[] {
        const problems: PracticeProblem[] = [];
        for (let i = 0; i < count; i++) {
            const cat = categories[Math.floor(Math.random() * categories.length)]!;
            problems.push(this.generate(cat, difficulty));
        }
        return problems;
    }
}
