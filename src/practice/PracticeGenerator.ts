import type { PracticeProblem, SolverCategory } from "../types/index.js";

type Difficulty = 1 | 2 | 3;
type TrigFunction = "sin" | "cos" | "tan";
type ArithmeticOp = "+" | "-" | "*" | "/";

interface GeneratedProblem {
    question: string;
    questionLatex: string;
    answer: string;
    answerLatex: string;
    hints: string[];
}

interface ProblemTemplate {
    category: SolverCategory;
    generate: (difficulty: Difficulty) => GeneratedProblem;
}

function randInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(items: readonly T[]): T {
    return items[Math.floor(Math.random() * items.length)]!;
}

function gcd(a: number, b: number): number {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
        [a, b] = [b, a % b];
    }
    return a || 1;
}

function fraction(numerator: number, denominator: number): string {
    const g = gcd(numerator, denominator);
    const n = numerator / g;
    const d = denominator / g;
    return d === 1 ? String(n) : `${n}/${d}`;
}

function signedTerm(coeff: number, term: string, first: boolean): string {
    const abs = Math.abs(coeff);
    const body = `${abs === 1 && term !== "" ? "" : abs}${term}`;
    if (first) return coeff < 0 ? `-${body}` : body;
    return coeff < 0 ? ` - ${body}` : ` + ${body}`;
}

function formatPoly(terms: { coeff: number; exp: number }[]): string {
    let out = "";
    let first = true;
    for (const t of terms) {
        if (t.coeff === 0) continue;
        const term = t.exp === 0 ? "" : t.exp === 1 ? "x" : `x^${t.exp}`;
        out += signedTerm(t.coeff, term, first);
        first = false;
    }
    return out === "" ? "0" : out;
}

// ─── Arithmetic ───────────────────────────────────────────────────

function opSymbol(op: ArithmeticOp): string {
    return op === "*" ? "×" : op === "/" ? "÷" : op;
}

function opLatex(op: ArithmeticOp): string {
    return op === "*" ? "\\times" : op === "/" ? "\\div" : op;
}

function generateArithmetic(d: Difficulty): GeneratedProblem {
    if (d === 3) {
        const kind = pick(["division", "chain", "grouped"] as const);
        if (kind === "division") {
            const divisor = randInt(2, 12);
            const quotient = randInt(2, 12);
            const dividend = divisor * quotient;
            return {
                question: `What is ${dividend} ÷ ${divisor}?`,
                questionLatex: `${dividend} \\div ${divisor}`,
                answer: String(quotient),
                answerLatex: String(quotient),
                hints: [
                    "Think of division as the inverse of multiplication.",
                    `Look for a number that times ${divisor} equals ${dividend}.`,
                    `Check your answer: quotient × ${divisor} = ${dividend}.`,
                ],
            };
        }
        if (kind === "chain") {
            const a = randInt(2, 12);
            const b = randInt(2, 12);
            const c = randInt(2, 20);
            const product = a * b;
            const result = product - c;
            return {
                question: `What is ${a} × ${b} - ${c}?`,
                questionLatex: `${a} \\times ${b} - ${c}`,
                answer: String(result),
                answerLatex: String(result),
                hints: [
                    "Multiply before subtracting.",
                    `${a} × ${b} = ${product}.`,
                    `Now subtract ${c} from ${product}.`,
                ],
            };
        }
        const a = randInt(2, 20);
        const b = randInt(2, 20);
        const c = randInt(2, 9);
        const plus = Math.random() < 0.5;
        const inner = plus ? a + b : a - b;
        const result = inner * c;
        return {
            question: `What is (${a} ${plus ? "+" : "-"} ${b}) × ${c}?`,
            questionLatex: `(${a} ${plus ? "+" : "-"} ${b}) \\times ${c}`,
            answer: String(result),
            answerLatex: String(result),
            hints: [
                "Evaluate the expression inside the parentheses first.",
                `${a} ${plus ? "+" : "-"} ${b} = ${inner}.`,
                `Then multiply ${inner} by ${c}.`,
            ],
        };
    }

    const max = d === 1 ? 20 : 50;
    const ops: ArithmeticOp[] = d === 1 ? ["+", "-"] : ["+", "-", "*"];
    const op = pick(ops);
    const a = randInt(1, max);
    const b = randInt(1, max);
    const result = op === "+" ? a + b : op === "-" ? a - b : a * b;
    const symbol = opSymbol(op);
    const hints =
        op === "+"
            ? ["Add the two numbers.", "Line up the ones, tens, and hundreds."]
            : op === "-"
              ? ["Subtract the second number from the first.", "The result may be negative."]
              : ["Multiplication is repeated addition.", `Picture ${a} groups of ${b}.`];
    return {
        question: `What is ${a} ${symbol} ${b}?`,
        questionLatex: `${a} ${opLatex(op)} ${b}`,
        answer: String(result),
        answerLatex: String(result),
        hints,
    };
}

// ─── Algebra ──────────────────────────────────────────────────────

function linearProblem(d: Difficulty): GeneratedProblem {
    const a = randInt(1, d * 5);
    const root = randInt(-6, 6);
    const b = randInt(-10, 10);
    const c = a * root + b;
    const bTerm = b === 0 ? "" : b > 0 ? ` + ${b}` : ` - ${Math.abs(b)}`;
    const equation = `${a}x${bTerm} = ${c}`;
    return {
        question: `Solve for x: ${equation}`,
        questionLatex: equation,
        answer: `x = ${root}`,
        answerLatex: `x = ${root}`,
        hints: [
            b === 0
                ? "The x term is already isolated."
                : `Move ${Math.abs(b)} to the other side by ${b > 0 ? "subtracting" : "adding"} it.`,
            `Divide both sides by ${a}.`,
        ],
    };
}

function quadraticProblem(d: Difficulty): GeneratedProblem {
    const a = d === 1 ? 1 : randInt(1, 2);
    const r1 = randInt(-6, 6);
    const r2 = randInt(-6, 6);
    const b = -a * (r1 + r2);
    const c = a * r1 * r2;
    const equation = `${formatPoly([
        { coeff: a, exp: 2 },
        { coeff: b, exp: 1 },
        { coeff: c, exp: 0 },
    ])} = 0`;
    const answer = r1 === r2 ? `x = ${r1}` : `x = ${r1} or x = ${r2}`;
    return {
        question: `Solve for x: ${equation}`,
        questionLatex: equation,
        answer,
        answerLatex: answer,
        hints: [
            "Try factoring, or use the quadratic formula.",
            `The roots add to ${r1 + r2} and multiply to ${r1 * r2}.`,
        ],
    };
}

function signedNonZero(min: number, max: number): number {
    return (Math.random() < 0.5 ? -1 : 1) * randInt(min, max);
}

function expandProblem(): GeneratedProblem {
    const a = randInt(1, 4);
    const b = signedNonZero(1, 6);
    const c = randInt(1, 4);
    const d = signedNonZero(1, 6);
    const expr = `(${a}x ${b >= 0 ? "+" : "-"} ${Math.abs(b)})(${c}x ${d >= 0 ? "+" : "-"} ${Math.abs(d)})`;
    const quad = a * c;
    const lin = a * d + b * c;
    const constant = b * d;
    const answer = formatPoly([
        { coeff: quad, exp: 2 },
        { coeff: lin, exp: 1 },
        { coeff: constant, exp: 0 },
    ]);
    return {
        question: `Expand: ${expr}`,
        questionLatex: expr,
        answer,
        answerLatex: answer,
        hints: [
            "Multiply each term in the first bracket by each term in the second.",
            "Use FOIL: first, outer, inner, last.",
            "Combine the two x terms at the end.",
        ],
    };
}

function generateAlgebra(d: Difficulty): GeneratedProblem {
    if (d === 1) return linearProblem(d);
    if (d === 2) return pick([linearProblem, quadraticProblem])(d);
    const kind = pick(["quadratic", "expand"] as const);
    return kind === "expand" ? expandProblem() : quadraticProblem(d);
}

// ─── Trigonometry ────────────────────────────────────────────────

const TRIG_VALUES: Record<TrigFunction, Record<number, string>> = {
    sin: {
        0: "0",
        30: "1/2",
        45: "√2/2",
        60: "√3/2",
        90: "1",
        120: "√3/2",
        135: "√2/2",
        150: "1/2",
        180: "0",
    },
    cos: {
        0: "1",
        30: "√3/2",
        45: "√2/2",
        60: "1/2",
        90: "0",
        120: "-1/2",
        135: "-√2/2",
        150: "-√3/2",
        180: "-1",
    },
    tan: {
        0: "0",
        30: "√3/3",
        45: "1",
        60: "√3",
        120: "-√3",
        135: "-1",
        150: "-√3/3",
        180: "0",
    },
};

const TRIG_ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180];

function trigTriangleProblem(): GeneratedProblem {
    const [a, b, c] = pick([
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
        [7, 24, 25],
    ] as const);
    const kind = pick(["sinToCos", "cosToSin", "sinToTan"] as const);
    if (kind === "sinToCos") {
        return {
            question: `In a right triangle, sin θ = ${fraction(a, c)}. Find cos θ.`,
            questionLatex: `\\sin\\theta = \\frac{${a}}{${c}},\\ \\cos\\theta = ?`,
            answer: fraction(b, c),
            answerLatex: `\\frac{${b}}{${c}}`,
            hints: [
                "Draw a right triangle and label the known ratio.",
                "Use the Pythagorean theorem to find the missing side.",
                "cos θ = adjacent / hypotenuse.",
            ],
        };
    }
    if (kind === "cosToSin") {
        return {
            question: `In a right triangle, cos θ = ${fraction(b, c)}. Find sin θ.`,
            questionLatex: `\\cos\\theta = \\frac{${b}}{${c}},\\ \\sin\\theta = ?`,
            answer: fraction(a, c),
            answerLatex: `\\frac{${a}}{${c}}`,
            hints: [
                "Draw a right triangle and label the known ratio.",
                "Use the Pythagorean theorem to find the missing side.",
                "sin θ = opposite / hypotenuse.",
            ],
        };
    }
    return {
        question: `In a right triangle, sin θ = ${fraction(a, c)}. Find tan θ.`,
        questionLatex: `\\sin\\theta = \\frac{${a}}{${c}},\\ \\tan\\theta = ?`,
        answer: fraction(a, b),
        answerLatex: `\\frac{${a}}{${b}}`,
        hints: [
            "Draw a right triangle and label the known ratio.",
            "Use the Pythagorean theorem to find the remaining side.",
            "tan θ = opposite / adjacent.",
        ],
    };
}

function generateTrigonometry(d: Difficulty): GeneratedProblem {
    if (d === 3) return trigTriangleProblem();
    const fn = pick<TrigFunction>(["sin", "cos", "tan"]);
    const angles =
        d === 1
            ? [30, 45, 60].filter((angle) => TRIG_VALUES[fn][angle] !== undefined)
            : TRIG_ANGLES.filter((angle) => TRIG_VALUES[fn][angle] !== undefined);
    const angle = pick(angles);
    const answer = TRIG_VALUES[fn][angle]!;
    return {
        question: `What is ${fn}(${angle}°)?`,
        questionLatex: `\\${fn}(${angle}^{\\circ})`,
        answer,
        answerLatex: answer,
        hints: [
            `Recall the exact value of ${fn}(${angle}°) on the unit circle.`,
            angle % 90 === 0
                ? "This angle lies on an axis."
                : "Use the reference angle in the first quadrant, then apply the sign for the quadrant.",
        ],
    };
}

// ─── Calculus ────────────────────────────────────────────────────

function sortTerms(terms: { coeff: number; exp: number }[]): { coeff: number; exp: number }[] {
    return [...terms].sort((x, y) => y.exp - x.exp);
}

function derivativeProblem(d: Difficulty): GeneratedProblem {
    const count = d;
    const exps = new Set<number>();
    while (exps.size < count) exps.add(randInt(1, d + 2));
    const terms = sortTerms([...exps].map((exp) => ({ coeff: randInt(1, d * 3), exp })));
    const poly = formatPoly(terms);
    const answer = formatPoly(
        sortTerms(terms.map((t) => ({ coeff: t.coeff * t.exp, exp: t.exp - 1 }))),
    );
    return {
        question: `Find the derivative of ${poly}`,
        questionLatex: `\\frac{d}{dx}(${poly})`,
        answer,
        answerLatex: answer,
        hints: [
            "Differentiate term by term.",
            "For x^n, the derivative is n·x^(n-1): multiply by the exponent, then reduce it by one.",
        ],
    };
}

function integralProblem(d: Difficulty): GeneratedProblem {
    const n = randInt(1, d + 1);
    const k = randInt(1, 3);
    const a = (n + 1) * k;
    const poly = formatPoly([{ coeff: a, exp: n }]);
    const answer = `${formatPoly([{ coeff: k, exp: n + 1 }])} + C`;
    return {
        question: `Find the integral of ${poly}`,
        questionLatex: `\\int ${poly} \\,dx`,
        answer,
        answerLatex: answer,
        hints: [
            "Integrate term by term.",
            "The antiderivative of x^n is x^(n+1)/(n+1).",
            "Add the constant of integration C.",
        ],
    };
}

function definiteIntegralProblem(): GeneratedProblem {
    const n = randInt(1, 3);
    const k = randInt(1, 3);
    const a = (n + 1) * k;
    const upper = randInt(1, 3);
    const value = k * Math.pow(upper, n + 1);
    const poly = formatPoly([{ coeff: a, exp: n }]);
    return {
        question: `Evaluate the definite integral of ${poly} from 0 to ${upper}`,
        questionLatex: `\\int_{0}^{${upper}} ${poly} \\,dx`,
        answer: String(value),
        answerLatex: String(value),
        hints: [
            "Find an antiderivative first.",
            `The antiderivative is ${formatPoly([{ coeff: k, exp: n + 1 }])}.`,
            `Evaluate it at ${upper} and subtract its value at 0.`,
        ],
    };
}

function generateCalculus(d: Difficulty): GeneratedProblem {
    if (d === 1) return derivativeProblem(d);
    if (d === 2) return pick([derivativeProblem, integralProblem])(d);
    const kind = pick(["definite", "integral", "derivative"] as const);
    return kind === "definite"
        ? definiteIntegralProblem()
        : kind === "integral"
          ? integralProblem(d)
          : derivativeProblem(d);
}

// ─── Templates ──────────────────────────────────────────────────

const TEMPLATES: ProblemTemplate[] = [
    { category: "arithmetic", generate: generateArithmetic },
    { category: "algebra", generate: generateAlgebra },
    { category: "trigonometry", generate: generateTrigonometry },
    { category: "calculus", generate: generateCalculus },
];

export class PracticeGenerator {
    generate(category: SolverCategory, difficulty: Difficulty): PracticeProblem {
        const templates = TEMPLATES.filter((t) => t.category === category);
        const template = templates.length > 0 ? pick(templates) : TEMPLATES[0]!;
        const problem = template.generate(difficulty);
        return {
            id: `practice-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
            question: problem.question,
            questionLatex: problem.questionLatex,
            answer: problem.answer,
            answerLatex: problem.answerLatex,
            // A category without a template falls back to arithmetic; label it honestly so
            // SRS stats and explanations stay attached to the content that was generated.
            category: template.category,
            difficulty,
            hints: problem.hints,
        };
    }

    generateBatch(
        categories: SolverCategory[],
        difficulty: Difficulty,
        count: number,
    ): PracticeProblem[] {
        const problems: PracticeProblem[] = [];
        if (categories.length === 0) return problems;
        const total = Math.max(0, Math.floor(count));
        for (let i = 0; i < total; i++) {
            problems.push(this.generate(pick(categories), difficulty));
        }
        return problems;
    }
}
