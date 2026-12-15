import type { PracticeProblem, SolverCategory } from "../types/index.js";
import englishCatalog from "../i18n/messages/practice/en.js";

type Difficulty = 1 | 2 | 3;
type TrigFunction = "sin" | "cos" | "tan";
type ArithmeticOp = "+" | "-" | "*" | "/";

export type ProblemParams = Record<string, string | number>;
export type ProblemTranslator = (key: string, params?: ProblemParams) => string;

/** Key plus placeholders for text that can be re-rendered in another locale. */
export interface LocalizedProblemText {
    key: string;
    params: ProblemParams;
}

/**
 * PracticeProblem with optional localization metadata. The extra fields are
 * additive, so stored SRS cards written before this existed still load and old
 * readers simply ignore them.
 */
export interface PracticeProblemText extends PracticeProblem {
    questionText?: LocalizedProblemText;
    hintTexts?: LocalizedProblemText[];
}

interface RenderedText {
    text: string;
    meta: LocalizedProblemText;
}

interface GeneratedProblem {
    question: RenderedText;
    questionLatex: string;
    answer: string;
    answerLatex: string;
    hints: RenderedText[];
}

interface ProblemTemplate {
    category: SolverCategory;
    generate: (difficulty: Difficulty) => GeneratedProblem;
}

const ENGLISH: Record<string, string> = englishCatalog;

function interpolate(template: string, params: ProblemParams): string {
    return template.replace(/\{(\w+)\}/g, (whole, name: string) => {
        const value = params[name];
        return value === undefined ? whole : String(value);
    });
}

/** English fallback used for the canonical stored text; the page re-renders via i18n. */
const englishTranslate: ProblemTranslator = (key, params = {}) => {
    const local = key.startsWith("practice.") ? key.slice("practice.".length) : key;
    const template = ENGLISH[local];
    return template === undefined ? key : interpolate(template, params);
};

function render(key: string, params: ProblemParams = {}): RenderedText {
    return { text: englishTranslate(key, params), meta: { key, params } };
}

function isLocalizedText(value: unknown): value is LocalizedProblemText {
    if (!value || typeof value !== "object") return false;
    const entry = value as Partial<LocalizedProblemText>;
    return typeof entry.key === "string" && !!entry.params && typeof entry.params === "object";
}

/**
 * Question and hints in the requested locale. Problems generated before the
 * localization metadata existed fall back to their stored English strings.
 */
export function localizedProblem(
    problem: PracticeProblem,
    t: ProblemTranslator,
): { question: string; hints: string[] } {
    const extra = problem as PracticeProblemText;
    return {
        question: isLocalizedText(extra.questionText)
            ? t(extra.questionText.key, extra.questionText.params)
            : problem.question,
        hints:
            Array.isArray(extra.hintTexts) && extra.hintTexts.every(isLocalizedText)
                ? extra.hintTexts.map((entry) => t(entry.key, entry.params))
                : problem.hints,
    };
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
                question: render("practice.q.arithmetic.divide", { dividend, divisor }),
                questionLatex: `${dividend} \\div ${divisor}`,
                answer: String(quotient),
                answerLatex: String(quotient),
                hints: [
                    render("practice.h.arithmetic.divide.1"),
                    render("practice.h.arithmetic.divide.2", { divisor, dividend }),
                    render("practice.h.arithmetic.divide.3", { divisor, dividend }),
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
                question: render("practice.q.arithmetic.chain", { a, b, c }),
                questionLatex: `${a} \\times ${b} - ${c}`,
                answer: String(result),
                answerLatex: String(result),
                hints: [
                    render("practice.h.arithmetic.chain.1"),
                    render("practice.h.arithmetic.chain.2", { a, b, product }),
                    render("practice.h.arithmetic.chain.3", { c, product }),
                ],
            };
        }
        const a = randInt(2, 20);
        const b = randInt(2, 20);
        const c = randInt(2, 9);
        const plus = Math.random() < 0.5;
        const sign = plus ? "+" : "-";
        const inner = plus ? a + b : a - b;
        const result = inner * c;
        return {
            question: render("practice.q.arithmetic.grouped", { a, sign, b, c }),
            questionLatex: `(${a} ${sign} ${b}) \\times ${c}`,
            answer: String(result),
            answerLatex: String(result),
            hints: [
                render("practice.h.arithmetic.grouped.1"),
                render("practice.h.arithmetic.grouped.2", { a, sign, b, inner }),
                render("practice.h.arithmetic.grouped.3", { inner, c }),
            ],
        };
    }

    const max = d === 1 ? 20 : 50;
    const ops: ArithmeticOp[] = d === 1 ? ["+", "-"] : ["+", "-", "*"];
    const op = pick(ops);
    let a = randInt(1, max);
    let b = randInt(1, max);
    // Avoid a trivial 0 difference and a meaningless ×1 factor.
    if (op === "-" && a === b) b = b === 1 ? 2 : b - 1;
    if (op === "*" && d >= 2) {
        if (a === 1) a = randInt(2, max);
        if (b === 1) b = randInt(2, max);
    }
    const result = op === "+" ? a + b : op === "-" ? a - b : a * b;
    const hints =
        op === "+"
            ? [render("practice.h.arithmetic.add.1"), render("practice.h.arithmetic.add.2")]
            : op === "-"
              ? [
                    render("practice.h.arithmetic.subtract.1"),
                    render("practice.h.arithmetic.subtract.2"),
                ]
              : [
                    render("practice.h.arithmetic.multiply.1"),
                    render("practice.h.arithmetic.multiply.2", { a, b }),
                ];
    return {
        question: render(
            op === "+"
                ? "practice.q.arithmetic.add"
                : op === "-"
                  ? "practice.q.arithmetic.subtract"
                  : "practice.q.arithmetic.multiply",
            { a, b },
        ),
        questionLatex: `${a} ${opLatex(op)} ${b}`,
        answer: String(result),
        answerLatex: String(result),
        hints,
    };
}

// ─── Algebra ──────────────────────────────────────────────────────

function linearProblem(d: Difficulty): GeneratedProblem {
    const a = randInt(d === 1 ? 1 : 2, d * 5);
    let root = randInt(-6, 6);
    if (root === 0) root = (Math.random() < 0.5 ? -1 : 1) * randInt(1, 6);
    const b = randInt(-10, 10);
    const c = a * root + b;
    const bTerm = b === 0 ? "" : b > 0 ? ` + ${b}` : ` - ${Math.abs(b)}`;
    const equation = `${a}x${bTerm} = ${c}`;
    return {
        question: render("practice.q.algebra.linear", { equation }),
        questionLatex: equation,
        answer: `x = ${root}`,
        answerLatex: `x = ${root}`,
        hints: [
            b === 0
                ? render("practice.h.algebra.linear.isolated")
                : b > 0
                  ? render("practice.h.algebra.linear.movePositive", { b })
                  : render("practice.h.algebra.linear.moveNegative", { b: Math.abs(b) }),
            render("practice.h.algebra.linear.divide", { a }),
        ],
    };
}

function nonZeroRoot(): number {
    return (Math.random() < 0.5 ? -1 : 1) * randInt(1, 6);
}

function quadraticProblem(d: Difficulty): GeneratedProblem {
    const a = d === 1 ? 1 : randInt(1, 3);
    const r1 = nonZeroRoot();
    let r2 = nonZeroRoot();
    // Distinct roots keep the answer a balanced pair instead of a repeated value.
    for (let guard = 0; r2 === r1 && guard < 12; guard++) r2 = nonZeroRoot();
    const b = -a * (r1 + r2);
    const c = a * r1 * r2;
    const equation = `${formatPoly([
        { coeff: a, exp: 2 },
        { coeff: b, exp: 1 },
        { coeff: c, exp: 0 },
    ])} = 0`;
    const answer = r1 === r2 ? `x = ${r1}` : `x = ${r1} or x = ${r2}`;
    return {
        question: render("practice.q.algebra.quadratic", { equation }),
        questionLatex: equation,
        answer,
        answerLatex: answer,
        hints: [
            render("practice.h.algebra.quadratic.1"),
            render("practice.h.algebra.quadratic.2", { sum: r1 + r2, product: r1 * r2 }),
            render("practice.h.algebra.quadratic.3"),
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
        question: render("practice.q.algebra.expand", { expression: expr }),
        questionLatex: expr,
        answer,
        answerLatex: answer,
        hints: [
            render("practice.h.algebra.expand.1"),
            render("practice.h.algebra.expand.2"),
            render("practice.h.algebra.expand.3"),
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
            question: render("practice.q.trig.triangle", {
                given: "sin",
                value: fraction(a, c),
                target: "cos",
            }),
            questionLatex: `\\sin\\theta = \\frac{${a}}{${c}},\\ \\cos\\theta = ?`,
            answer: fraction(b, c),
            answerLatex: `\\frac{${b}}{${c}}`,
            hints: [
                render("practice.h.trig.triangle.1"),
                render("practice.h.trig.triangle.2"),
                render("practice.h.trig.triangle.cos"),
            ],
        };
    }
    if (kind === "cosToSin") {
        return {
            question: render("practice.q.trig.triangle", {
                given: "cos",
                value: fraction(b, c),
                target: "sin",
            }),
            questionLatex: `\\cos\\theta = \\frac{${b}}{${c}},\\ \\sin\\theta = ?`,
            answer: fraction(a, c),
            answerLatex: `\\frac{${a}}{${c}}`,
            hints: [
                render("practice.h.trig.triangle.1"),
                render("practice.h.trig.triangle.2"),
                render("practice.h.trig.triangle.sin"),
            ],
        };
    }
    return {
        question: render("practice.q.trig.triangle", {
            given: "sin",
            value: fraction(a, c),
            target: "tan",
        }),
        questionLatex: `\\sin\\theta = \\frac{${a}}{${c}},\\ \\tan\\theta = ?`,
        answer: fraction(a, b),
        answerLatex: `\\frac{${a}}{${b}}`,
        hints: [
            render("practice.h.trig.triangle.1"),
            render("practice.h.trig.triangle.2"),
            render("practice.h.trig.triangle.tan"),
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
        question: render("practice.q.trig.value", { fn, angle }),
        questionLatex: `\\${fn}(${angle}^{\\circ})`,
        answer,
        answerLatex: answer,
        hints: [
            render("practice.h.trig.value.1", { fn, angle }),
            angle % 90 === 0
                ? render("practice.h.trig.value.axis")
                : render("practice.h.trig.value.reference"),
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
        question: render("practice.q.calculus.derivative", { expression: poly }),
        questionLatex: `\\frac{d}{dx}(${poly})`,
        answer,
        answerLatex: answer,
        hints: [
            render("practice.h.calculus.derivative.1"),
            render("practice.h.calculus.derivative.2"),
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
        question: render("practice.q.calculus.integral", { expression: poly }),
        questionLatex: `\\int ${poly} \\,dx`,
        answer,
        answerLatex: answer,
        hints: [
            render("practice.h.calculus.integral.1"),
            render("practice.h.calculus.integral.2"),
            render("practice.h.calculus.integral.3"),
        ],
    };
}

function definiteIntegralProblem(): GeneratedProblem {
    const n = randInt(1, 3);
    const k = randInt(1, 3);
    const a = (n + 1) * k;
    const upper = randInt(2, 4);
    const value = k * Math.pow(upper, n + 1);
    const poly = formatPoly([{ coeff: a, exp: n }]);
    const antiderivative = formatPoly([{ coeff: k, exp: n + 1 }]);
    return {
        question: render("practice.q.calculus.definite", { expression: poly, upper }),
        questionLatex: `\\int_{0}^{${upper}} ${poly} \\,dx`,
        answer: String(value),
        answerLatex: String(value),
        hints: [
            render("practice.h.calculus.definite.1"),
            render("practice.h.calculus.definite.2", { antiderivative }),
            render("practice.h.calculus.definite.3", { upper }),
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

/** Rough skill label of a generated question, used to keep variants on the same topic. */
function skillTag(problem: PracticeProblem): string {
    const meta = (problem as PracticeProblemText).questionText;
    const key = meta?.key ?? "";
    if (key.startsWith("practice.q.algebra.expand")) return "expand";
    if (key.startsWith("practice.q.algebra.")) return "solve";
    if (key.startsWith("practice.q.calculus.derivative")) return "derivative";
    if (key.startsWith("practice.q.calculus.integral")) return "integral";
    if (key.startsWith("practice.q.calculus.definite")) return "definite";
    if (key.startsWith("practice.q.trig.triangle")) return "triangle";
    if (key.startsWith("practice.q.trig.") || key.startsWith("practice.q.arithmetic.")) {
        return "evaluate";
    }
    // Older stored problems have no metadata; fall back to their English wording.
    const q = problem.question.trim();
    if (q.startsWith("Expand:")) return "expand";
    if (q.startsWith("Solve for x:")) return "solve";
    if (q.startsWith("Find the derivative")) return "derivative";
    if (q.startsWith("Find the integral")) return "integral";
    if (q.startsWith("Evaluate the definite integral")) return "definite";
    if (/right triangle/.test(q)) return "triangle";
    if (q.startsWith("What is")) return "evaluate";
    return "";
}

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
        const text: PracticeProblemText = {
            id: `practice-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
            question: problem.question.text,
            questionLatex: problem.questionLatex,
            answer: problem.answer,
            answerLatex: problem.answerLatex,
            // A category without a template falls back to arithmetic; label it honestly so
            // SRS stats and explanations stay attached to the content that was generated.
            category: template.category,
            difficulty,
            hints: problem.hints.map((hint) => hint.text),
            questionText: problem.question.meta,
            hintTexts: problem.hints.map((hint) => hint.meta),
        };
        return text;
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

    /**
     * Similar problems for one solved problem: the original first, then the same
     * skill at a progressively harder difficulty with fresh numbers.
     */
    variantsOf(problem: PracticeProblem, count = 5): PracticeProblem[] {
        const total = Math.max(1, Math.floor(count));
        const variants = [problem];
        const seen = new Set([problem.question]);
        const tag = skillTag(problem);
        for (let i = 1; i < total; i++) {
            const difficulty = Math.min(3, problem.difficulty + Math.floor(i / 2)) as Difficulty;
            let candidate = this.generate(problem.category, difficulty);
            for (let attempt = 0; attempt < 24; attempt++) {
                if (!seen.has(candidate.question) && (!tag || skillTag(candidate) === tag)) {
                    break;
                }
                candidate = this.generate(problem.category, difficulty);
            }
            seen.add(candidate.question);
            variants.push(candidate);
        }
        return variants;
    }
}
