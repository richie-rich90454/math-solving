export interface RouteConfig {
    path: string;
    title: string;
    icon: () => SVGSVGElement;
    render: (container: HTMLElement) => void;
}

export interface MathProblem {
    id: string;
    expression: string;
    latex: string;
    category: "algebra" | "calculus" | "arithmetic" | "trigonometry" | "statistics";
    timestamp: number;
}

export interface Solution {
    problem: MathProblem;
    result: string;
    resultLatex: string;
    steps: SolutionStep[];
}

export interface SolutionStep {
    index: number;
    description: string;
    expression: string;
    latex: string;
    rule?: string;
    /** Longer plain-language reason, shown when a step is expanded. */
    why?: string;
}

export type SolverCategory = "algebra" | "calculus" | "arithmetic" | "trigonometry" | "statistics";

/** One complete way to solve a problem, e.g. "Factoring" or "Quadratic formula". */
export interface SolveMethod {
    id: string;
    /** Message key for the method label; the English label is the fallback. */
    labelKey?: string;
    label: string;
    resultLatex: string;
    raw: string;
    steps: SolutionStep[];
}

export interface SolverResult {
    expression: string;
    latex: string;
    resultLatex: string;
    steps: SolutionStep[];
    raw: string;
    error?: string;
    alternate?: {
        label: string;
        resultLatex: string;
        raw: string;
        steps: SolutionStep[];
    };
    /** Alternate solution paths; the primary path is `steps`/`resultLatex`. */
    methods?: SolveMethod[];
    /** Independent check of the answer, e.g. substitution or numeric residual. */
    verification?: {
        ok: boolean;
        detail: string;
        detailKey?: string;
    };
    /** Domain restrictions or extraneous roots the user must know about. */
    warnings?: string[];
}

export interface PracticeProblem {
    id: string;
    question: string;
    questionLatex: string;
    answer: string;
    answerLatex: string;
    category: SolverCategory;
    difficulty: 1 | 2 | 3;
    hints: string[];
}

export interface PracticeSession {
    id: string;
    date: number;
    problems: { problemId: string; correct: boolean; timeMs: number }[];
    score: number;
}

export interface GraphConfig {
    expressions: string[];
    xRange: [number, number];
    yRange: [number, number];
    showGrid: boolean;
    showLabels: boolean;
}

export interface UnitCategory {
    name: string;
    units: {
        name: string;
        symbol: string;
        toBase: (v: number) => number;
        fromBase: (v: number) => number;
    }[];
}

export interface TriangleInput {
    sideA?: number;
    sideB?: number;
    sideC?: number;
    angleA?: number;
    angleB?: number;
    angleC?: number;
}

export interface TriangleValues {
    sideA: number;
    sideB: number;
    sideC: number;
    angleA: number;
    angleB: number;
    angleC: number;
    area: number;
    steps: string[];
}

export interface TriangleSolution extends TriangleValues {
    error?: string;
    alternate?: TriangleValues;
}

export interface SystemEquation {
    coefficients: number[][];
    constants: number[];
    variables: string[];
}

export interface SystemSolution {
    values: Record<string, number>;
    steps: string[];
    determinant?: number;
}

export interface StorageSchema {
    problems: MathProblem[];
    solutions: Solution[];
    practiceSessions: PracticeSession[];
    preferences: { theme: "light" | "dark" | "auto"; fontSize: number };
}

export type DeepPartial<T> = { [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P] };
