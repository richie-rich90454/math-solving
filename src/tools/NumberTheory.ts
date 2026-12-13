/** Number-theory helpers. Every function rejects non-integers. */

export const assertInteger = (value: number, name: string): void => {
    if (typeof value !== "number" || !Number.isFinite(value) || !Number.isInteger(value)) {
        throw new Error(`${name} must be an integer.`);
    }
};

const B0 = BigInt(0);
const B1 = BigInt(1);
const B2 = BigInt(2);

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
    // BigInt keeps every intermediate product exact; a double loses precision
    // once result * base exceeds 2^53 (moduli around 1e9 and above).
    const m = BigInt(modulus);
    let result = B1;
    let b = ((BigInt(base) % m) + m) % m;
    let e = BigInt(exponent);
    while (e > B0) {
        if (e % B2 === B1) result = (result * b) % m;
        b = (b * b) % m;
        e /= B2;
    }
    return Number(result);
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
    // Every intermediate value is kept in BigInt; products of moduli above the
    // safe-integer range overflow plain numbers.
    const bigModuli: bigint[] = [];
    let product = B1;
    for (const m of moduli) {
        assertInteger(m, "Modulus");
        if (m <= 1) throw new Error("Every modulus must be greater than 1.");
        const bm = BigInt(m);
        if (gcdBigInt(product, bm) !== B1) {
            throw new Error("Moduli must be pairwise coprime.");
        }
        product *= bm;
        bigModuli.push(bm);
    }
    let sum = B0;
    for (let i = 0; i < moduli.length; i++) {
        assertInteger(residues[i]!, "Residue");
        const m = bigModuli[i]!;
        const partial = product / m;
        const inverse = modInverseBigInt(partial, m);
        const residue = ((BigInt(residues[i]!) % m) + m) % m;
        sum = (sum + residue * partial * inverse) % product;
    }
    const solution = ((sum % product) + product) % product;
    if (solution > BigInt(Number.MAX_SAFE_INTEGER)) {
        throw new Error("The Chinese remainder solution exceeds the safe integer range.");
    }
    return Number(solution);
}

function gcdBigInt(a: bigint, b: bigint): bigint {
    let x = a < B0 ? -a : a;
    let y = b < B0 ? -b : b;
    while (y) {
        [x, y] = [y, x % y];
    }
    return x;
}

function modInverseBigInt(a: bigint, modulus: bigint): bigint {
    let [oldR, r] = [((a % modulus) + modulus) % modulus, modulus];
    let [oldS, s] = [B1, B0];
    while (r !== B0) {
        const quotient = oldR / r;
        [oldR, r] = [r, oldR - quotient * r];
        [oldS, s] = [s, oldS - quotient * s];
    }
    if (oldR !== B1) throw new Error("The value has no modular inverse.");
    return ((oldS % modulus) + modulus) % modulus;
}
