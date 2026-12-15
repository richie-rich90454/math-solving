const BISECTION_TOLERANCE = 1e-12;
const MAX_POLYNOMIAL_DEGREE = 1000;
// Above this degree the Sturm sequence (O(degree^2) memory and work) costs more
// than the verified complex solver, so real roots are read off its real parts.
const STURM_MAX_DEGREE = 128;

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
    coefficients[exponent] = coefficients[exponent]! + sign * coefficient;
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

function polyTrim(polynomial: number[]): number[] {
    // Only exact zeros are dropped: a relative tolerance would discard a
    // legitimate leading coefficient that is small next to a huge constant term
    // (for example 1e13 + x), changing the degree of the polynomial.
    const trimmed = polynomial.slice();
    while (trimmed.length > 1 && trimmed[trimmed.length - 1] === 0) trimmed.pop();
    return trimmed;
}

function polyIsZero(polynomial: number[], tolerance = 1e-12): boolean {
    for (const value of polynomial) if (Math.abs(value) > tolerance) return false;
    return true;
}

function polyScale(polynomial: number[]): number[] {
    let max = 0;
    for (const value of polynomial) max = Math.max(max, Math.abs(value));
    // Scaling an all-zero polynomial by MIN_VALUE still yields zeros.
    const scale = Math.max(max, Number.MIN_VALUE);
    return polynomial.map((value) => value / scale);
}

function polyDerivative(polynomial: number[]): number[] {
    // A constant (or empty) polynomial still has one coefficient in the result.
    const out = new Array<number>(Math.max(polynomial.length - 1, 1)).fill(0);
    for (let i = 1; i < polynomial.length; i++) out[i - 1] = polynomial[i]! * i;
    return out;
}

function evaluatePolynomial(coefficients: number[], x: number): number {
    let value = 0;
    for (let i = coefficients.length - 1; i >= 0; i--) {
        value = value * x + coefficients[i]!;
    }
    return value;
}

function polyRemainder(dividend: number[], divisor: number[]): number[] {
    const divisorDegree = divisor.length - 1;
    const divisorLead = divisor[divisorDegree]!;
    if (divisorDegree < 1) return [];
    const remainder = dividend.slice();
    for (let i = remainder.length - 1; i >= divisorDegree; i--) {
        const factor = remainder[i]! / divisorLead;
        if (factor === 0) continue;
        for (let j = 0; j <= divisorDegree; j++) {
            remainder[i - divisorDegree + j] =
                remainder[i - divisorDegree + j]! - factor * divisor[j]!;
        }
    }
    return polyTrim(remainder.slice(0, divisorDegree));
}

function polyDivide(dividend: number[], divisor: number[]): number[] {
    const divisorDegree = divisor.length - 1;
    const divisorLead = divisor[divisorDegree]!;
    const quotient = new Array<number>(dividend.length - divisorDegree).fill(0);
    const remainder = dividend.slice();
    for (let i = remainder.length - 1; i >= divisorDegree; i--) {
        const factor = remainder[i]! / divisorLead;
        quotient[i - divisorDegree] = factor;
        if (factor === 0) continue;
        for (let j = 0; j <= divisorDegree; j++) {
            remainder[i - divisorDegree + j] =
                remainder[i - divisorDegree + j]! - factor * divisor[j]!;
        }
    }
    return polyTrim(quotient);
}

function polyGcd(a: number[], b: number[]): number[] {
    // Normalized PRS: rescaling every remainder to unit magnitude keeps the
    // coefficients bounded, so the Euclidean sequence cannot overflow before it
    // reaches the true gcd.
    let x = polyScale(polyTrim(a.slice()));
    let y = polyScale(polyTrim(b.slice()));
    // The Euclidean sequence has at most one step per degree, so a fixed cap
    // would truncate the gcd of a high-degree polynomial.
    const limit = a.length + b.length;
    let guard = 0;
    while (!polyIsZero(y) && guard++ < limit) {
        // Normalize only a non-zero remainder: scaling a numerical zero up to
        // unit magnitude would hide that the sequence has actually terminated.
        const remainder = polyTrim(polyRemainder(x, y));
        x = y;
        y = polyIsZero(remainder) ? [0] : polyScale(remainder);
    }
    const lead = x[x.length - 1]!;
    return x.map((value) => value / lead);
}

function sturmSequence(polynomial: number[]): number[][] {
    const sequence: number[][] = [polyScale(polynomial)];
    sequence.push(polyScale(polyDerivative(polynomial)));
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
        const next = x - value / slope;
        const nextValue = evaluatePolynomial(coefficients, next);
        // Also stops on a non-finite step or a zero slope, whose step is NaN/Infinity.
        if (!(Math.abs(nextValue) < Math.abs(value))) break;
        const converged = Math.abs(next - x) < 1e-15;
        x = next;
        value = nextValue;
        if (converged) break;
    }
    return x;
}

/**
 * Finds the distinct real roots of a polynomial given ascending coefficients.
 * Degrees 1 and 2 use closed forms. Higher degrees isolate roots exactly with a
 * Sturm sequence (square-free part via gcd(p, p')), refine each isolated
 * interval with Brent's method, and polish with Newton. Very high degrees skip
 * the Sturm construction, which grows quadratically in degree, and take the real
 * parts of the verified complex solver instead.
 */
export function realPolynomialRoots(coefficients: number[]): number[] {
    const polynomial = polyTrim(coefficients.slice());
    const degree = polynomial.length - 1;
    if (degree < 1) return [];

    if (degree === 1) {
        const a = polynomial[1]!;
        return [-polynomial[0]! / a];
    }

    if (degree === 2) {
        const a = polynomial[2]!;
        const b = polynomial[1]!;
        const c = polynomial[0]!;
        // Scaling by the largest coefficient keeps b^2 and 4ac from overflowing
        // to Infinity (or cancelling to a fake discriminant) for extreme inputs.
        const scale = Math.max(Math.abs(a), Math.abs(b), Math.abs(c));
        const sa = a / scale;
        const sb = b / scale;
        const sc = c / scale;
        const disc = sb * sb - 4 * sa * sc;
        if (!Number.isFinite(disc) || disc < 0) return [];
        const sq = Math.sqrt(disc);
        // Stable form: avoid cancellation when b and sqrt(disc) nearly cancel.
        const q = -0.5 * (sb + (sb >= 0 ? sq : -sq));
        const roots: number[] = [];
        if (q !== 0) {
            pushUnique(roots, q / sa);
            pushUnique(roots, sc / q);
        } else {
            pushUnique(roots, 0);
        }
        return roots.sort((left, right) => left - right);
    }

    if (degree > STURM_MAX_DEGREE) {
        const roots: number[] = [];
        for (const root of complexPolynomialRoots(polynomial)) {
            if (Math.abs(root.im) <= 1e-6 * (1 + Math.abs(root.re))) pushUnique(roots, root.re);
        }
        return roots.sort((left, right) => left - right);
    }

    const leading = Math.abs(polynomial[degree]!);
    let maxRatio = 0;
    for (let i = 0; i < degree; i++) {
        maxRatio = Math.max(maxRatio, Math.abs(polynomial[i]!) / leading);
    }
    const bound = 1 + maxRatio;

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
        const root = brent(
            evaluateSquarefree,
            left,
            right,
            evaluateSquarefree(left),
            evaluateSquarefree(right),
        );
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
        const nextRe = valueRe * re - valueIm * im + coefficients[i]!;
        valueIm = valueRe * im + valueIm * re;
        valueRe = nextRe;
    }
    return [valueRe, valueIm];
}

function logAddExp(a: number, b: number): number {
    const max = Math.max(a, b);
    return max + Math.log(Math.exp(a - max) + Math.exp(b - max));
}

/**
 * Verifies that z is a root of the polynomial through its relative backward
 * error |p(z)| / sum |c_i| |z|^i.
 *
 * It is computed with a normalized Horner recurrence that cannot overflow or
 * underflow to a vacuous pass. With T_i = sum_{j>=i} |c_j| |z|^{j-i} (the
 * magnitude bound of the Horner partial b_i) the normalized value u_i = b_i /
 * T_i satisfies u_i = u_{i+1} (T_{i+1}/T_i) z + c_i/T_i, whose two factors are
 * both bounded by 1. So |u_i| stays O(degree) for any input, and the final
 * |u_0| is exactly the relative residual.
 */
export function verifyPolynomialRoot(
    coefficients: number[],
    re: number,
    im: number,
    tolerance = 1e-8,
): boolean {
    if (!Number.isFinite(re) || !Number.isFinite(im)) return false;
    const degree = coefficients.length - 1;
    if (degree < 1) return coefficients.length === 0 || coefficients[0] === 0;
    const leading = coefficients[degree]!;
    if (leading === 0) return false;
    const magnitude = Math.hypot(re, im);
    if (!Number.isFinite(magnitude)) return false;
    if (magnitude === 0) return coefficients[0] === 0;

    const logR = Math.log(magnitude);
    const logBound = new Array<number>(degree + 1);
    logBound[degree] = Math.log(Math.abs(leading));
    for (let i = degree; i >= 1; i--) {
        const constant = Math.abs(coefficients[i - 1]!);
        logBound[i - 1] = logAddExp(
            logBound[i]! + logR,
            constant > 0 ? Math.log(constant) : -Infinity,
        );
    }

    let valueRe = leading > 0 ? 1 : -1;
    let valueIm = 0;
    for (let i = degree - 1; i >= 0; i--) {
        const alpha = Math.exp(logBound[i + 1]! - logBound[i]!);
        const alphaRe = alpha * re;
        const alphaIm = alpha * im;
        const constant = coefficients[i]!;
        const add =
            constant === 0
                ? 0
                : Math.sign(constant) * Math.exp(Math.log(Math.abs(constant)) - logBound[i]!);
        const nextRe = valueRe * alphaRe - valueIm * alphaIm + add;
        valueIm = valueRe * alphaIm + valueIm * alphaRe;
        valueRe = nextRe;
    }

    const residual = Math.hypot(valueRe, valueIm);
    return residual === 0 || Math.log(residual) <= Math.log(tolerance);
}

/**
 * Finds all roots (real and complex) of a polynomial given ascending
 * coefficients with an Aberth-Ehrlich iteration.
 *
 * Repeated roots are removed first via the square-free part p / gcd(p, p'):
 * simultaneous iteration cannot separate a root of multiplicity m because its
 * correction grows like delta^(m - degree + 1), so it stalls or overshoots on a
 * cluster. The square-free part has only simple roots, which Aberth converges on.
 *
 * The polynomial is made monic and the variable is scaled by the Cauchy bound
 * so every root lies inside the unit disk; q(w) = p(bound * w) / bound^degree
 * has the same roots divided by `bound`. Seeds start on a ring whose radius is
 * the geometric mean of the root moduli. The iteration stops on per-root
 * convergence or a fixed cap, and each root is verified against the original
 * polynomial with the relative backward error |p(z)| / sum |c_i| |z|^i,
 * evaluated in log space so huge magnitudes cannot underflow into a false pass.
 */
export function complexPolynomialRoots(coefficients: number[]): { re: number; im: number }[] {
    const polynomial = polyTrim(coefficients.slice());
    const degree = polynomial.length - 1;
    if (degree < 1) return [];

    const common = polyGcd(polynomial, polyDerivative(polynomial));
    const squarefree = polyTrim(common.length > 1 ? polyDivide(polynomial, common) : polynomial);
    const workingDegree = squarefree.length - 1;

    const monic = new Array<number>(workingDegree + 1);
    for (let i = 0; i <= workingDegree; i++) monic[i] = squarefree[i]! / squarefree[workingDegree]!;

    // Fujiwara's bound 2*max |a_i|^(1/(degree-i)) is much tighter than the
    // Cauchy bound for polynomials with very different coefficient magnitudes,
    // so scaling the variable by it cannot underflow the low-order terms.
    let fujiwara = 0;
    for (let i = 0; i < workingDegree; i++) {
        const coefficient = Math.abs(monic[i]!);
        if (coefficient > 0) {
            fujiwara = Math.max(fujiwara, Math.pow(coefficient, 1 / (workingDegree - i)));
        }
    }
    const bound = Math.max(1, 2 * fujiwara);

    const scaled = new Array<number>(workingDegree + 1);
    scaled[workingDegree] = 1;
    // Incremental 1/bound scaling avoids recomputing (and underflowing) a
    // single Math.pow(bound, i - degree) for every coefficient.
    let factor = 1;
    for (let i = workingDegree - 1; i >= 0; i--) {
        factor /= bound;
        scaled[i] = monic[i]! * factor;
    }

    const constant = Math.abs(scaled[0]!);
    const seedRadius =
        constant > 0 ? Math.min(0.9, Math.max(1e-3, Math.pow(constant, 1 / workingDegree))) : 0.4;

    const rootRe = new Array<number>(workingDegree);
    const rootIm = new Array<number>(workingDegree);
    for (let k = 0; k < workingDegree; k++) {
        const angle = Math.PI / workingDegree + (TWO_PI * k) / workingDegree;
        rootRe[k] = seedRadius * Math.cos(angle);
        rootIm[k] = seedRadius * Math.sin(angle);
    }

    // Aberth-Ehrlich: each root takes a Newton step divided by the product of
    // its distances to the other roots, which makes simultaneous iteration
    // converge cubically instead of Durand-Kerner's quadratic. Roots that have
    // converged are masked out so they stop drifting.
    const derivative = polyDerivative(scaled);
    const active = new Array<boolean>(workingDegree).fill(true);
    for (let iteration = 0; iteration < COMPLEX_MAX_ITERATIONS; iteration++) {
        let anyActive = false;
        for (let k = 0; k < workingDegree; k++) {
            if (!active[k]) continue;
            const zkRe = rootRe[k]!;
            const zkIm = rootIm[k]!;
            const [valueRe, valueIm] = complexPolynomialValue(scaled, zkRe, zkIm);
            const [slopeRe, slopeIm] = complexPolynomialValue(derivative, zkRe, zkIm);
            const slopeNorm = Math.max(slopeRe * slopeRe + slopeIm * slopeIm, 1e-300);
            // Newton ratio w = p(z) / p'(z).
            const wRe = (valueRe * slopeRe + valueIm * slopeIm) / slopeNorm;
            const wIm = (valueIm * slopeRe - valueRe * slopeIm) / slopeNorm;

            let sumRe = 0;
            let sumIm = 0;
            for (let j = 0; j < workingDegree; j++) {
                if (j === k) continue;
                let diffRe = zkRe - rootRe[j]!;
                let diffIm = zkIm - rootIm[j]!;
                let norm = diffRe * diffRe + diffIm * diffIm;
                if (norm < 1e-24) {
                    diffRe += 1e-12;
                    diffIm += 1e-12;
                    norm = diffRe * diffRe + diffIm * diffIm;
                }
                sumRe += diffRe / norm;
                sumIm -= diffIm / norm;
            }

            // correction = w / (1 - w * sum)
            const productRe = wRe * sumRe - wIm * sumIm;
            const productIm = wRe * sumIm + wIm * sumRe;
            const factorRe = 1 - productRe;
            const factorIm = -productIm;
            const factorNorm = Math.max(factorRe * factorRe + factorIm * factorIm, 1e-300);
            const deltaRe = (wRe * factorRe + wIm * factorIm) / factorNorm;
            const deltaIm = (wIm * factorRe - wRe * factorIm) / factorNorm;
            rootRe[k] = zkRe - deltaRe;
            rootIm[k] = zkIm - deltaIm;
            if (Math.hypot(deltaRe, deltaIm) < 1e-15 * (1 + Math.hypot(zkRe, zkIm))) {
                active[k] = false;
            } else {
                anyActive = true;
            }
        }
        if (!anyActive) break;
    }

    const roots: { re: number; im: number }[] = [];
    for (let k = 0; k < workingDegree; k++) {
        const re = bound * rootRe[k]!;
        const im = bound * rootIm[k]!;
        if (verifyPolynomialRoot(polynomial, re, im, COMPLEX_RESIDUAL_TOLERANCE)) {
            roots.push({ re, im });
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
    // Only an exact zero at the endpoint is a root: a tiny value there is just a
    // small scale (for example (x-5)*1e-12 at 0), not a crossing.
    if (initial === 0) roots.push(min);

    // Near-zero samples can come from underflow, not from a real zero, so they
    // are not roots by themselves. Keep the last clearly non-zero point and
    // only bisect when a later non-zero value has the opposite sign.
    let lastX: number | null = null;
    let lastY = 0;
    if (initial !== null && initial !== 0) {
        lastX = min;
        lastY = initial;
    }

    for (let i = 1; i <= samples; i++) {
        const x = min + i * step;
        const y = safeEval(fn, x);
        if (y !== null && y !== 0) {
            // Compare signs directly: lastY * y underflows to -0 for tiny values.
            if (lastX !== null && lastY < 0 !== y < 0) {
                const root = brent(fn, lastX, x, lastY, y);
                if (root !== null) {
                    // A pole also flips the sign but its value at the "root" is
                    // huge: accept only a value that is small next to the
                    // bracketing samples.
                    const value = safeEval(fn, root);
                    const scale = Math.min(Math.abs(lastY), Math.abs(y));
                    if (value !== null && Math.abs(value) <= Math.max(1e-9, 1e-6 * scale)) {
                        pushUnique(roots, root);
                    }
                }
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

/**
 * Brent's method: inverse quadratic interpolation with a bisection fallback, so
 * it converges superlinearly while never leaving the bracketing interval.
 * Returns null when the interval does not bracket a sign change.
 */
function brent(
    fn: (x: number) => number,
    left: number,
    right: number,
    leftValue: number,
    rightValue: number,
): number | null {
    let a = left;
    let b = right;
    let fa = leftValue;
    let fb = rightValue;
    if (fa === 0) return a;
    if (fb === 0) return b;
    if (fa * fb > 0) return null;

    let c = a;
    let fc = fa;
    let d = b - a;
    let e = d;

    for (let iteration = 0; iteration < 100; iteration++) {
        if ((fb > 0 && fc > 0) || (fb < 0 && fc < 0)) {
            c = a;
            fc = fa;
            d = b - a;
            e = d;
        }
        if (Math.abs(fc) < Math.abs(fb)) {
            a = b;
            b = c;
            c = a;
            fa = fb;
            fb = fc;
            fc = fa;
        }
        const tolerance = 2 * Number.EPSILON * Math.abs(b) + BISECTION_TOLERANCE / 2;
        const midpoint = 0.5 * (c - b);
        // Converged: the shared return below also serves the iteration cap.
        if (Math.abs(midpoint) <= tolerance || fb === 0) break;

        if (Math.abs(e) >= tolerance && Math.abs(fa) > Math.abs(fb)) {
            const s = fb / fa;
            let p: number;
            let q: number;
            if (a === c) {
                p = 2 * midpoint * s;
                q = 1 - s;
            } else {
                q = fa / fc;
                const r = fb / fc;
                p = s * (2 * midpoint * q * (q - r) - (b - a) * (r - 1));
                q = (q - 1) * (r - 1) * (s - 1);
            }
            if (p > 0) q = -q;
            else p = -p;
            if (
                Number.isFinite(p) &&
                Number.isFinite(q) &&
                q !== 0 &&
                2 * p < Math.min(3 * midpoint * q - Math.abs(tolerance * q), Math.abs(e * q))
            ) {
                e = d;
                d = p / q;
            } else {
                d = midpoint;
                e = midpoint;
            }
        } else {
            d = midpoint;
            e = midpoint;
        }

        a = b;
        fa = fb;
        const step = Math.abs(d) > tolerance ? d : midpoint > 0 ? tolerance : -tolerance;
        b += step;
        const next = safeEval(fn, b);
        if (next === null) return null;
        fb = next;
    }
    return b;
}

function pushUnique(values: number[], value: number): void {
    if (values.some((existing) => Math.abs(existing - value) < 1e-6)) return;
    values.push(value);
}
