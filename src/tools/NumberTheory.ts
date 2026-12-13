/** Number-theory helpers. Every function rejects non-integers. */

export const assertInteger = (value: number, name: string): void => {
    if (typeof value !== "number" || !Number.isFinite(value) || !Number.isInteger(value)) {
        throw new Error(`${name} must be an integer.`);
    }
};

export function isPrime(n: number): boolean {
    assertInteger(n, "n");
    if (n < 2) return false;
    if (n % 2 === 0) return n === 2;
    for (let d = 3; d * d <= n; d += 2) {
        if (n % d === 0) return false;
    }
    return true;
}

/** Prime factors with multiplicity, ascending. Throws for n < 2. */
export function primeFactors(n: number): number[] {
    assertInteger(n, "n");
    if (n < 2) throw new Error("Prime factorization needs n >= 2.");
    const factors: number[] = [];
    let rest = n;
    while (rest % 2 === 0) {
        factors.push(2);
        rest /= 2;
    }
    for (let d = 3; d * d <= rest; d += 2) {
        while (rest % d === 0) {
            factors.push(d);
            rest /= d;
        }
    }
    if (rest > 1) factors.push(rest);
    return factors;
}

export function gcd(a: number, b: number): number {
    assertInteger(a, "a");
    assertInteger(b, "b");
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y) {
        [x, y] = [y, x % y];
    }
    return x;
}

export function lcm(a: number, b: number): number {
    assertInteger(a, "a");
    assertInteger(b, "b");
    if (a === 0 || b === 0) return 0;
    return Math.abs(a / gcd(a, b)) * Math.abs(b);
}

/** Fast modular exponentiation. Throws for non-positive modulus. */
export function modPow(base: number, exponent: number, modulus: number): number {
    assertInteger(base, "Base");
    assertInteger(exponent, "Exponent");
    assertInteger(modulus, "Modulus");
    if (modulus <= 0) throw new Error("Modulus must be positive.");
    if (exponent < 0) throw new Error("Exponent must be non-negative.");
    let result = 1;
    let b = ((base % modulus) + modulus) % modulus;
    let e = exponent;
    while (e > 0) {
        if (e % 2 === 1) result = (result * b) % modulus;
        b = (b * b) % modulus;
        e = Math.floor(e / 2);
    }
    return result;
}

/** Modular inverse of a modulo m (extended Euclid). Throws when it does not exist. */
export function modInverse(a: number, modulus: number): number {
    assertInteger(a, "a");
    assertInteger(modulus, "Modulus");
    if (modulus <= 1) throw new Error("Modulus must be greater than 1.");
    const normalized = ((a % modulus) + modulus) % modulus;
    let [oldR, r] = [normalized, modulus];
    let [oldS, s] = [1, 0];
    while (r !== 0) {
        const quotient = Math.floor(oldR / r);
        [oldR, r] = [r, oldR - quotient * r];
        [oldS, s] = [s, oldS - quotient * s];
    }
    if (oldR !== 1) {
        throw new Error(`${a} has no inverse modulo ${modulus} (gcd is ${oldR}).`);
    }
    return ((oldS % modulus) + modulus) % modulus;
}

/**
 * Chinese remainder theorem: the smallest non-negative x with
 * x ≡ residues[i] (mod moduli[i]). Moduli must be pairwise coprime.
 */
export function chineseRemainder(residues: number[], moduli: number[]): number {
    if (residues.length === 0 || residues.length !== moduli.length) {
        throw new Error("Residues and moduli must be non-empty lists of the same length.");
    }
    let product = 1;
    for (const m of moduli) {
        assertInteger(m, "Modulus");
        if (m <= 1) throw new Error("Every modulus must be greater than 1.");
        if (gcd(product, m) !== 1) {
            throw new Error("Moduli must be pairwise coprime.");
        }
        product *= m;
    }
    let sum = 0;
    for (let i = 0; i < moduli.length; i++) {
        const m = moduli[i]!;
        assertInteger(residues[i]!, "Residue");
        const partial = product / m;
        const inverse = modInverse(partial, m);
        const residue = ((residues[i]! % m) + m) % m;
        sum = (sum + residue * partial * inverse) % product;
    }
    return ((sum % product) + product) % product;
}
