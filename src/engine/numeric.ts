const BISECTION_TOLERANCE = 1e-12;
const MAX_POLYNOMIAL_DEGREE = 1000;

function parseFactor(
    text: string,
    start: number,
    end: number,
): { value: number; next: number } | null {
    let index = start;
    let sign = 1;
    if (index < end && text[index] === "+") index++;
    else if (index < end && text[index] === "-") {
        sign = -1;
        index++;
    }
    let value = 0;
    let digits = 0;
    while (index < end) {
        const code = text.charCodeAt(index);
        if (code < 48 || code > 57) break;
        value = value * 10 + (code - 48);
        digits++;
        index++;
    }
    if (index < end && text[index] === ".") {
        index++;
        let scale = 0.1;
        while (index < end) {
            const code = text.charCodeAt(index);
            if (code < 48 || code > 57) break;
            value += (code - 48) * scale;
            scale *= 0.1;
            digits++;
            index++;
        }
    }
    if (digits === 0) return null;
    return { value: sign * value, next: index };
}

function parseNumberRange(text: string, start: number, end: number): number {
    const first = parseFactor(text, start, end);
    if (!first) return NaN;
    let value = first.value;
    let index = first.next;
    while (index < end) {
        if (text[index] !== "/") return NaN;
        const divisor = parseFactor(text, index + 1, end);
        if (!divisor || divisor.value === 0) return NaN;
        value /= divisor.value;
        index = divisor.next;
    }
    return value;
}

/** Parses a decimal, fraction or mixed "a/b/c" number without allocating substrings. */
export function parseNumber(raw: string): number {
    return parseNumberRange(raw, 0, raw.length);
}

function parseTerm(
    text: string,
    start: number,
    end: number,
    sign: number,
    coefficients: number[],
): boolean {
    let xIndex = -1;
    for (let i = start; i < end; i++) {
        if (text[i] === "x") {
            if (xIndex >= 0) return false;
            xIndex = i;
        }
    }

    let exponent = 0;
    let coefficient: number;
    if (xIndex >= 0) {
        let coefficientEnd = xIndex;
        if (coefficientEnd > start && text[coefficientEnd - 1] === "*") coefficientEnd--;
        if (xIndex + 1 < end) {
            if (text[xIndex + 1] !== "^") return false;
            let parsed = 0;
            let digits = 0;
            for (let i = xIndex + 2; i < end; i++) {
                const code = text.charCodeAt(i);
                if (code < 48 || code > 57) return false;
                parsed = parsed * 10 + (code - 48);
                digits++;
            }
            if (digits === 0) return false;
            if (parsed > MAX_POLYNOMIAL_DEGREE) return false;
            exponent = parsed;
        } else {
            exponent = 1;
        }
        coefficient = coefficientEnd === start ? 1 : parseNumberRange(text, start, coefficientEnd);
    } else {
        coefficient = parseNumberRange(text, start, end);
    }

    if (!Number.isFinite(coefficient)) return false;
    while (coefficients.length <= exponent) coefficients.push(0);
    coefficients[exponent] = (coefficients[exponent] ?? 0) + sign * coefficient;
    return true;
}

/**
 * Parses an expanded polynomial in x into ascending coefficients
 * (index 0 is the constant term). Returns null when the expression is not a
 * plain polynomial, for example when it contains functions or parentheses.
 * Runs in a single pass over the cleaned input with O(degree) memory.
 */
export function polynomialCoefficients(expr: string): number[] | null {
    const cleaned = expr.replace(/\s+/g, "").replace(/\*\*/g, "^").replace(/X/g, "x");
    if (/[a-wyz]/i.test(cleaned)) return null;
    if (/[()]/.test(cleaned)) return null;

    const coefficients: number[] = [];
    const length = cleaned.length;
    let index = 0;
    let sign = 1;
    if (cleaned[0] === "+") index = 1;
    else if (cleaned[0] === "-") {
        sign = -1;
        index = 1;
    }
    if (index >= length) return null;
    while (index < length) {
        let end = index;
        while (end < length && cleaned[end] !== "+" && cleaned[end] !== "-") end++;
        if (end === index) return null;
        if (!parseTerm(cleaned, index, end, sign, coefficients)) return null;
        if (end >= length) break;
        sign = cleaned[end] === "-" ? -1 : 1;
        index = end + 1;
    }
    const last = cleaned[length - 1];
    if (last === "+" || last === "-") return null;
    while (coefficients.length > 1 && coefficients[coefficients.length - 1] === 0)
        coefficients.pop();
    return coefficients;
}

function polyTrim(polynomial: number[], tolerance = 0): number[] {
    let max = 0;
    for (const value of polynomial) max = Math.max(max, Math.abs(value));
    const eps = tolerance > 0 ? tolerance : max * 1e-13;
    const trimmed = polynomial.slice();
    while (trimmed.length > 1 && Math.abs(trimmed[trimmed.length - 1] ?? 0) <= eps) trimmed.pop();
    return trimmed;
}

function polyIsZero(polynomial: number[], tolerance = 1e-12): boolean {
    for (const value of polynomial) if (Math.abs(value) > tolerance) return false;
    return true;
}

function polyScale(polynomial: number[]): number[] {
    let max = 0;
    for (const value of polynomial) max = Math.max(max, Math.abs(value));
    if (max === 0) return polynomial.slice();
    return polynomial.map((value) => value / max);
}

function polyDerivative(polynomial: number[]): number[] {
    if (polynomial.length <= 1) return [0];
    const out = new Array<number>(polynomial.length - 1);
    for (let i = 1; i < polynomial.length; i++) out[i - 1] = (polynomial[i] ?? 0) * i;
    return out;
}

function evaluatePolynomial(coefficients: number[], x: number): number {
    let value = 0;
    for (let i = coefficients.length - 1; i >= 0; i--) {
        value = value * x + (coefficients[i] ?? 0);
    }
    return value;
}

function polyRemainder(dividend: number[], divisor: number[]): number[] {
    const divisorDegree = divisor.length - 1;
    const divisorLead = divisor[divisorDegree] ?? 0;
    if (divisorDegree < 1 || divisorLead === 0) return [];
    const remainder = dividend.slice();
    for (let i = remainder.length - 1; i >= divisorDegree; i--) {
        const factor = (remainder[i] ?? 0) / divisorLead;
        if (factor === 0) continue;
        for (let j = 0; j <= divisorDegree; j++) {
            remainder[i - divisorDegree + j] =
                (remainder[i - divisorDegree + j] ?? 0) - factor * (divisor[j] ?? 0);
        }
    }
    return polyTrim(remainder.slice(0, divisorDegree));
}

function polyDivide(dividend: number[], divisor: number[]): number[] {
    const divisorDegree = divisor.length - 1;
    const divisorLead = divisor[divisorDegree] ?? 0;
    if (divisorDegree < 1 || divisorLead === 0) return [];
    const quotient = new Array<number>(dividend.length - divisorDegree).fill(0);
    const remainder = dividend.slice();
    for (let i = remainder.length - 1; i >= divisorDegree; i--) {
        const factor = (remainder[i] ?? 0) / divisorLead;
        quotient[i - divisorDegree] = factor;
        if (factor === 0) continue;
        for (let j = 0; j <= divisorDegree; j++) {
            remainder[i - divisorDegree + j] =
                (remainder[i - divisorDegree + j] ?? 0) - factor * (divisor[j] ?? 0);
        }
    }
    return polyTrim(quotient);
}

function polyGcd(a: number[], b: number[]): number[] {
    let x = polyScale(polyTrim(a.slice()));
    let y = polyScale(polyTrim(b.slice()));
    let guard = 0;
    while (!polyIsZero(y) && guard++ < 512) {
        const remainder = polyRemainder(x, y);
        x = y;
        y = remainder;
    }
    const lead = x[x.length - 1] ?? 0;
    return lead === 0 ? [1] : x.map((value) => value / lead);
}

function sturmSequence(polynomial: number[]): number[][] {
    const sequence: number[][] = [polyScale(polynomial)];
    const derivative = polyScale(polyDerivative(polynomial));
    if (polyIsZero(derivative)) return sequence;
    sequence.push(derivative);
    let guard = 0;
    while (guard++ < polynomial.length + 2) {
        const next = sequence[sequence.length - 1]!;
        const previous = sequence[sequence.length - 2]!;
        const remainder = polyRemainder(previous, next);
        if (polyIsZero(remainder)) break;
        sequence.push(polyScale(remainder).map((value) => -value));
    }
    return sequence;
}

function sturmSignChanges(sequence: number[][], x: number): number {
    let changes = 0;
    let previous = 0;
    for (const polynomial of sequence) {
        const value = evaluatePolynomial(polynomial, x);
        if (!Number.isFinite(value) || value === 0) continue;
        const sign = value > 0 ? 1 : -1;
        if (previous !== 0 && sign !== previous) changes++;
        previous = sign;
    }
    return changes;
}

function isolateRoots(
    sequence: number[][],
    left: number,
    right: number,
    leftChanges: number,
    rightChanges: number,
    intervals: Array<[number, number]>,
    depth: number,
): void {
    const count = leftChanges - rightChanges;
    if (count <= 0) return;
    if (count === 1 || depth >= 60 || right - left <= 1e-10) {
        intervals.push([left, right]);
        return;
    }
    const mid = (left + right) / 2;
    if (!(mid > left && mid < right)) {
        intervals.push([left, right]);
        return;
    }
    const midChanges = sturmSignChanges(sequence, mid);
    isolateRoots(sequence, left, mid, leftChanges, midChanges, intervals, depth + 1);
    isolateRoots(sequence, mid, right, midChanges, rightChanges, intervals, depth + 1);
}

function newtonRefine(coefficients: number[], start: number): number {
    const derivative = polyDerivative(coefficients);
    let x = start;
    let value = evaluatePolynomial(coefficients, x);
    for (let i = 0; i < 60; i++) {
        const slope = evaluatePolynomial(derivative, x);
        if (!Number.isFinite(slope) || slope === 0) break;
        const next = x - value / slope;
        if (!Number.isFinite(next)) break;
        const nextValue = evaluatePolynomial(coefficients, next);
        if (Math.abs(nextValue) > Math.abs(value)) break;
        const converged = Math.abs(next - x) < 1e-15;
        x = next;
        value = nextValue;
        if (converged) break;
    }
    return x;
}

/**
 * Finds the distinct real roots of a polynomial given ascending coefficients.
 * Uses a Sturm sequence to count and isolate roots exactly, then bisects each
 * sign-change interval and refines with Newton. Repeated roots are handled by
 * taking the square-free part via gcd(p, p').
 */
export function realPolynomialRoots(coefficients: number[]): number[] {
    const polynomial = polyTrim(coefficients.slice());
    const degree = polynomial.length - 1;
    if (degree < 1) return [];

    const leading = Math.abs(polynomial[degree] ?? 0);
    let maxRatio = 0;
    for (let i = 0; i < degree; i++) {
        maxRatio = Math.max(maxRatio, Math.abs(polynomial[i] ?? 0) / leading);
    }
    const bound = Math.min(1 + maxRatio, 1e6);

    const common = polyGcd(polynomial, polyDerivative(polynomial));
    const squarefree = common.length > 1 ? polyDivide(polynomial, common) : polynomial.slice();

    const sequence = sturmSequence(squarefree);
    const intervals: Array<[number, number]> = [];
    isolateRoots(
        sequence,
        -bound,
        bound,
        sturmSignChanges(sequence, -bound),
        sturmSignChanges(sequence, bound),
        intervals,
        0,
    );

    const evaluateSquarefree = (x: number): number => evaluatePolynomial(squarefree, x);
    const roots: number[] = [];
    for (const [left, right] of intervals) {
        const root = bisect(evaluateSquarefree, left, right, evaluateSquarefree(left));
        if (root !== null) pushUnique(roots, newtonRefine(polynomial, root));
    }
    return roots.sort((a, b) => a - b);
}

const COMPLEX_MAX_ITERATIONS = 600;
const COMPLEX_RESIDUAL_TOLERANCE = 1e-8;
const TWO_PI = Math.PI * 2;

function complexPolynomialValue(coefficients: number[], re: number, im: number): [number, number] {
    let valueRe = 0;
    let valueIm = 0;
    for (let i = coefficients.length - 1; i >= 0; i--) {
        const nextRe = valueRe * re - valueIm * im + (coefficients[i] ?? 0);
        valueIm = valueRe * im + valueIm * re;
        valueRe = nextRe;
    }
    return [valueRe, valueIm];
}

function complexScale(coefficients: number[], magnitude: number): number {
    let scale = 0;
    for (let i = coefficients.length - 1; i >= 0; i--) {
        scale = scale * magnitude + Math.abs(coefficients[i] ?? 0);
    }
    return scale;
}

/**
 * Finds all roots (real and complex) of a polynomial given ascending
 * coefficients with a Durand-Kerner iteration.
 *
 * The polynomial is made monic and the variable is scaled by the Cauchy bound
 * so every root lies inside the unit disk; q(w) = p(bound * w) / bound^degree
 * has the same roots divided by `bound`. Seeds start on a ring whose radius is
 * the geometric mean of the root moduli. The iteration stops on convergence or
 * a fixed cap, and each root is verified with the residual |q(w)| against a
 * relative scale before being returned (in the original variable).
 */
export function complexPolynomialRoots(coefficients: number[]): { re: number; im: number }[] {
    const polynomial = polyTrim(coefficients.slice());
    const degree = polynomial.length - 1;
    if (degree < 1) return [];
    const leading = polynomial[degree] ?? 0;
    if (leading === 0) return [];

    const monic = new Array<number>(degree + 1);
    for (let i = 0; i <= degree; i++) monic[i] = (polynomial[i] ?? 0) / leading;

    let maxRatio = 0;
    for (let i = 0; i < degree; i++) maxRatio = Math.max(maxRatio, Math.abs(monic[i] ?? 0));
    const bound = Math.max(1, 1 + maxRatio);

    const scaled = new Array<number>(degree + 1);
    for (let i = 0; i < degree; i++) {
        scaled[i] = (monic[i] ?? 0) * Math.pow(bound, i - degree);
    }
    scaled[degree] = 1;

    const constant = Math.abs(scaled[0] ?? 0);
    const seedRadius =
        constant > 0 ? Math.min(0.9, Math.max(1e-3, Math.pow(constant, 1 / degree))) : 0.4;

    const rootRe = new Array<number>(degree);
    const rootIm = new Array<number>(degree);
    for (let k = 0; k < degree; k++) {
        const angle = Math.PI / degree + (TWO_PI * k) / degree;
        rootRe[k] = seedRadius * Math.cos(angle);
        rootIm[k] = seedRadius * Math.sin(angle);
    }

    for (let iteration = 0; iteration < COMPLEX_MAX_ITERATIONS; iteration++) {
        let maxDelta = 0;
        for (let k = 0; k < degree; k++) {
            const zkRe = rootRe[k] ?? 0;
            const zkIm = rootIm[k] ?? 0;
            const [valueRe, valueIm] = complexPolynomialValue(scaled, zkRe, zkIm);
            let productRe = 1;
            let productIm = 0;
            for (let j = 0; j < degree; j++) {
                if (j === k) continue;
                let diffRe = zkRe - (rootRe[j] ?? 0);
                let diffIm = zkIm - (rootIm[j] ?? 0);
                if (diffRe * diffRe + diffIm * diffIm < 1e-24) {
                    diffRe += 1e-12;
                    diffIm += 1e-12;
                }
                const nextRe = productRe * diffRe - productIm * diffIm;
                productIm = productRe * diffIm + productIm * diffRe;
                productRe = nextRe;
            }
            const denominator = productRe * productRe + productIm * productIm;
            if (denominator < 1e-300) continue;
            const deltaRe = (valueRe * productRe + valueIm * productIm) / denominator;
            const deltaIm = (valueIm * productRe - valueRe * productIm) / denominator;
            rootRe[k] = zkRe - deltaRe;
            rootIm[k] = zkIm - deltaIm;
            maxDelta = Math.max(maxDelta, Math.hypot(deltaRe, deltaIm));
        }
        if (maxDelta < 1e-14) break;
    }

    const roots: { re: number; im: number }[] = [];
    for (let k = 0; k < degree; k++) {
        const re = rootRe[k] ?? 0;
        const im = rootIm[k] ?? 0;
        const [valueRe, valueIm] = complexPolynomialValue(scaled, re, im);
        const scale = complexScale(scaled, Math.hypot(re, im));
        if (Math.hypot(valueRe, valueIm) <= COMPLEX_RESIDUAL_TOLERANCE * Math.max(1, scale)) {
            roots.push({ re: bound * re, im: bound * im });
        }
    }
    return roots;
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
    const initial = safeEval(fn, min);
    if (initial !== null && Math.abs(initial) < 1e-9) roots.push(min);

    // Near-zero samples can come from underflow, not from a real zero, so they
    // are not roots by themselves. Keep the last clearly non-zero point and
    // only bisect when a later non-zero value has the opposite sign.
    let lastX: number | null = null;
    let lastY = 0;
    if (initial !== null && Math.abs(initial) >= 1e-9) {
        lastX = min;
        lastY = initial;
    }

    for (let i = 1; i <= samples; i++) {
        const x = min + i * step;
        const y = safeEval(fn, x);
        if (y !== null && Math.abs(y) >= 1e-9) {
            if (lastX !== null && lastY * y < 0) {
                const root = bisect(fn, lastX, x, lastY);
                if (root !== null) pushUnique(roots, root);
            }
            lastX = x;
            lastY = y;
        }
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
    const fb = safeEval(fn, b);
    if (fb === null) return null;
    if (fa === 0) return a;
    if (fb === 0) return b;
    if (fa * fb > 0) return null;
    while (b - a >= BISECTION_TOLERANCE) {
        const mid = (a + b) / 2;
        if (mid <= a || mid >= b) break;
        const fm = safeEval(fn, mid);
        if (fm === null) return null;
        if (fm === 0) return mid;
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
