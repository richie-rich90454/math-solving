/**
 * Probability distributions. Normal CDF uses the Abramowitz-Stegun erf
 * approximation (7.1.26), accurate to about 1e-7.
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

const factorial = (n: number): number => {
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
};

const combinations = (n: number, k: number): number => {
    if (k < 0 || k > n) return 0;
    return factorial(n) / (factorial(k) * factorial(n - k));
};

export function erf(x: number): number {
    const sign = x < 0 ? -1 : 1;
    const t = 1 / (1 + 0.3275911 * Math.abs(x));
    const poly =
        ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
            0.254829592) *
        t;
    return sign * (1 - poly * Math.exp(-x * x));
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
    return combinations(n, k) * p ** k * (1 - p) ** (n - k);
}

export function binomialCdf(k: number, n: number, p: number): number {
    assertCount(k, n);
    assertProbability(p);
    let sum = 0;
    for (let i = 0; i <= Math.min(k, n); i++) sum += binomialPmf(i, n, p);
    return sum;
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
    return (Math.exp(-lambda) * lambda ** k) / factorial(k);
}

export function poissonCdf(k: number, lambda: number): number {
    assertTrial(k);
    assertLambda(lambda);
    let sum = 0;
    for (let i = 0; i <= k; i++) sum += poissonPmf(i, lambda);
    return sum;
}
