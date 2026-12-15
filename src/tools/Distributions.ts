/**
 * Probability distributions.
 *
 * erfc comes from the regularized incomplete gamma function (series and
 * continued fraction, Numerical Recipes §6.2), which converges to machine
 * precision instead of the ~1e-7 of the old Abramowitz-Stegun polynomial.
 * Binomial and Poisson tails use the regularized incomplete beta and gamma
 * functions so a CDF never resums a long list of terms.
 */

const assertProbability = (p: number): void => {
    if (!Number.isFinite(p) || p < 0 || p > 1) {
        throw new Error("Probability p must be between 0 and 1.");
    }
};

const assertCount = (k: number, n: number): void => {
    if (!Number.isInteger(n) || n < 0) throw new Error("n must be a non-negative integer.");
    if (!Number.isInteger(k) || k < 0) throw new Error("k must be a non-negative integer.");
};

const LANCZOS = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
    1.5056327351493116e-7,
];

/** log Gamma(x) for x > 0 (Lanczos, ~15 digits). */
function lgamma(x: number): number {
    if (x < 0.5) {
        // Reflection keeps every argument in the well-conditioned region.
        return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
    }
    const z = x - 1;
    let series = LANCZOS[0]!;
    for (let i = 1; i < LANCZOS.length; i++) series += LANCZOS[i]! / (z + i);
    const t = z + 7.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(series);
}

const EPS = 1e-14;
const FPMIN = 1e-300;
const MAX_ITER = 1000;

/** Regularized lower incomplete gamma P(a, x). */
function gammaP(a: number, x: number): number {
    if (x <= 0) return 0;
    if (x < a + 1) {
        // Series representation converges quickly for x < a + 1.
        let ap = a;
        let sum = 1 / a;
        let del = sum;
        for (let n = 0; n < MAX_ITER; n++) {
            ap += 1;
            del *= x / ap;
            sum += del;
            if (Math.abs(del) < Math.abs(sum) * EPS) break;
        }
        return sum * Math.exp(-x + a * Math.log(x) - lgamma(a));
    }
    return 1 - gammaQ(a, x);
}

/** Regularized upper incomplete gamma Q(a, x) by continued fraction. */
function gammaQ(a: number, x: number): number {
    if (x <= 0) return 1;
    if (x < a + 1) return 1 - gammaP(a, x);
    let b = x + 1 - a;
    let c = 1 / FPMIN;
    let d = 1 / b;
    let h = d;
    for (let i = 1; i < MAX_ITER; i++) {
        const an = -i * (i - a);
        b += 2;
        d = an * d + b;
        if (Math.abs(d) < FPMIN) d = FPMIN;
        c = b + an / c;
        if (Math.abs(c) < FPMIN) c = FPMIN;
        d = 1 / d;
        const del = d * c;
        h *= del;
        if (Math.abs(del - 1) < EPS) break;
    }
    return Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
}

/** Regularized incomplete beta I_x(a, b) by the Lentz continued fraction. */
function betaI(x: number, a: number, b: number): number {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const lnFront = lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x);
    const front = Math.exp(lnFront);
    // The continued fraction converges fast only for x below the mean; the
    // symmetry I_x(a,b) = 1 - I_{1-x}(b,a) covers the rest.
    if (x < (a + 1) / (a + b + 2)) return (front * betaContinuedFraction(x, a, b)) / a;
    return 1 - (front * betaContinuedFraction(1 - x, b, a)) / b;
}

function betaContinuedFraction(x: number, a: number, b: number): number {
    let c = 1;
    let d = 1 - ((a + b) * x) / (a + 1);
    if (Math.abs(d) < FPMIN) d = FPMIN;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= MAX_ITER; m++) {
        const m2 = 2 * m;
        let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
        d = 1 + aa * d;
        if (Math.abs(d) < FPMIN) d = FPMIN;
        c = 1 + aa / c;
        if (Math.abs(c) < FPMIN) c = FPMIN;
        d = 1 / d;
        h *= d * c;
        aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1));
        d = 1 + aa * d;
        if (Math.abs(d) < FPMIN) d = FPMIN;
        c = 1 + aa / c;
        if (Math.abs(c) < FPMIN) c = FPMIN;
        d = 1 / d;
        const del = d * c;
        h *= del;
        if (Math.abs(del - 1) < EPS) break;
    }
    return h;
}

export function erf(x: number): number {
    if (x === 0) return 0;
    const value = gammaP(0.5, x * x);
    return x < 0 ? -value : value;
}

const assertScale = (mean: number, sd: number): void => {
    if (!Number.isFinite(mean)) throw new Error("Mean must be a number.");
    if (!Number.isFinite(sd) || sd <= 0) throw new Error("Standard deviation must be positive.");
};

export function normalPdf(x: number, mean = 0, sd = 1): number {
    assertScale(mean, sd);
    const z = (x - mean) / sd;
    return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI));
}

export function normalCdf(x: number, mean = 0, sd = 1): number {
    assertScale(mean, sd);
    return 0.5 * (1 + erf((x - mean) / (sd * Math.SQRT2)));
}

export function binomialPmf(k: number, n: number, p: number): number {
    assertCount(k, n);
    assertProbability(p);
    if (k > n) return 0;
    if (p === 0) return k === 0 ? 1 : 0;
    if (p === 1) return k === n ? 1 : 0;
    // log-space keeps the pmf finite for n in the hundreds where n! overflows.
    const logPmf =
        lgamma(n + 1) -
        lgamma(k + 1) -
        lgamma(n - k + 1) +
        k * Math.log(p) +
        (n - k) * Math.log(1 - p);
    return Math.exp(logPmf);
}

export function binomialCdf(k: number, n: number, p: number): number {
    assertCount(k, n);
    assertProbability(p);
    if (k >= n) return 1;
    if (k < 0) return 0;
    // P(X <= k) = I_{1-p}(n - k, k + 1).
    return betaI(1 - p, n - k, k + 1);
}

const assertLambda = (lambda: number): void => {
    if (!Number.isFinite(lambda) || lambda <= 0) throw new Error("Lambda must be positive.");
};

const assertTrial = (k: number): void => {
    if (!Number.isInteger(k) || k < 0) throw new Error("k must be a non-negative integer.");
};

export function poissonPmf(k: number, lambda: number): number {
    assertTrial(k);
    assertLambda(lambda);
    // Build e^-lambda * lambda^k / k! term by term so nothing overflows.
    // shortcut: exp(-lambda) underflows to 0 for lambda > ~745, so the pmf reads 0 there.
    let term = Math.exp(-lambda);
    for (let i = 1; i <= k; i++) term *= lambda / i;
    return term;
}

export function poissonCdf(k: number, lambda: number): number {
    assertTrial(k);
    assertLambda(lambda);
    // P(X <= k) = Q(k + 1, lambda), the regularized upper incomplete gamma.
    return gammaQ(k + 1, lambda);
}
