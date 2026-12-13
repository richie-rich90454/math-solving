const EPS = 1e-12;
function parseNumber(raw: string): number {
    const parts = raw.split("/");
    let value = parseFloat(parts[0] ?? "");
    for (const part of parts.slice(1)) {
        const divisor = parseFloat(part);
        if (!divisor) return NaN;
        value /= divisor;
    }
    return value;
}

/**
 * Parses an expanded polynomial in x into ascending coefficients
 * (index 0 is the constant term). Returns null when the expression is not a
 * plain polynomial, for example when it contains functions or parentheses.
 */
export function polynomialCoefficients(expr: string): number[] | null {
    let cleaned = expr.replace(/\s+/g, "").replace(/\*\*/g, "^").replace(/X/g, "x");
    if (cleaned.startsWith("+")) cleaned = cleaned.slice(1);
    if (!cleaned) return null;
    if (/[a-wyz]/i.test(cleaned)) return null;
    if (/[()]/.test(cleaned)) return null;

    const coefficientList: number[] = [];
    let sign = 1;
    let body = "";
    const flush = (): boolean => {
        if (!body) return false;
        let exponent = 0;
        let coefficient: number;
        const xIndex = body.indexOf("x");
        if (xIndex >= 0) {
            if (body.indexOf("x", xIndex + 1) >= 0) return false;
            const coefficientText = body.slice(0, xIndex).replace(/\*$/, "");
            const exponentText = body.slice(xIndex + 1);
            if (exponentText && !/^\^\d+$/.test(exponentText)) return false;
            exponent = exponentText ? parseInt(exponentText.slice(1), 10) : 1;
            coefficient = coefficientText === "" ? 1 : parseNumber(coefficientText);
        } else {
            coefficient = parseNumber(body);
        }
        if (!Number.isFinite(coefficient)) return false;
        coefficientList[exponent] = (coefficientList[exponent] ?? 0) + sign * coefficient;
        body = "";
        return true;
    };

    for (const ch of cleaned) {
        if (ch === "+" || ch === "-") {
            if (!flush()) return null;
            sign = ch === "-" ? -1 : 1;
        } else {
            body += ch;
        }
    }
    if (!flush()) return null;

    for (let i = 0; i < coefficientList.length; i++) coefficientList[i] ??= 0;
    return coefficientList;
}

/** Durand-Kerner root finding for a polynomial given ascending coefficients. */
export function realPolynomialRoots(coefficients: number[]): number[] {
    let degree = coefficients.length - 1;
    while (degree > 0 && Math.abs(coefficients[degree] ?? 0) < EPS) degree--;
    if (degree < 1) return [];

    const values = coefficients.slice(0, degree + 1);
    const leading = Math.abs(values[degree]!);
    const bound =
        1 +
        Math.max(
            0,
            ...values.slice(0, degree).map((coefficient) => Math.abs(coefficient) / leading),
        );
    const range = Math.min(Math.max(bound, 1), 1e6);
    const evaluate = buildEvaluator(values);
    const samples = Math.min(20000, Math.max(2000, degree * 100));
    const roots = findRoots(evaluate, -range, range, samples);

    if (degree <= 64) {
        const derivative = values.slice(1).map((coefficient, i) => coefficient * (i + 1));
        for (const point of realPolynomialRoots(derivative)) {
            if (Math.abs(evaluate(point)) < 1e-6 * Math.max(1, leading)) {
                pushUnique(roots, point);
            }
        }
    }

    return roots.sort((a, b) => a - b);
}

function buildEvaluator(coefficients: number[]): (x: number) => number {
    return (x) => {
        let value = 0;
        for (let i = coefficients.length - 1; i >= 0; i--) {
            value = value * x + (coefficients[i] ?? 0);
        }
        return value;
    };
}

/** Finds real zeros of an arbitrary function by scanning for sign changes. */
export function findRoots(
    fn: (x: number) => number,
    min: number,
    max: number,
    samples = 2000,
): number[] {
    const roots: number[] = [];
    const step = (max - min) / samples;
    let previousX = min;
    let previousY = safeEval(fn, previousX);
    if (previousY !== null && Math.abs(previousY) < 1e-9) roots.push(previousX);

    for (let i = 1; i <= samples; i++) {
        const x = min + i * step;
        const y = safeEval(fn, x);
        if (y !== null && previousY !== null) {
            if (Math.abs(y) < 1e-9) {
                pushUnique(roots, x);
            } else if (previousY * y < 0) {
                const root = bisect(fn, previousX, x, previousY);
                if (root !== null) pushUnique(roots, root);
            }
        }
        previousX = x;
        previousY = y;
        if (roots.length >= 24) break;
    }
    return roots.sort((a, b) => a - b);
}

function safeEval(fn: (x: number) => number, x: number): number | null {
    try {
        const value = fn(x);
        return typeof value === "number" && Number.isFinite(value) ? value : null;
    } catch {
        return null;
    }
}

function bisect(
    fn: (x: number) => number,
    left: number,
    right: number,
    leftValue: number,
): number | null {
    let a = left;
    let b = right;
    let fa = leftValue;
    for (let i = 0; i < 80; i++) {
        const mid = (a + b) / 2;
        const fm = safeEval(fn, mid);
        if (fm === null) return null;
        if (Math.abs(fm) < 1e-12) return mid;
        if (fa * fm < 0) {
            b = mid;
        } else {
            a = mid;
            fa = fm;
        }
    }
    return (a + b) / 2;
}

function pushUnique(values: number[], value: number): void {
    if (values.some((existing) => Math.abs(existing - value) < 1e-6)) return;
    values.push(value);
}
