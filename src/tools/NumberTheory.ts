/** Number-theory helpers. Every function rejects non-integers. */

export const assertInteger = (value: number, name: string): void => {
    if (typeof value !== "number" || !Number.isFinite(value) || !Number.isInteger(value)) {
        throw new Error(`${name} must be an integer.`);
    }
};

const B0 = BigInt(0);
const B1 = BigInt(1);
const B2 = BigInt(2);
const B3 = BigInt(3);

// These witnesses are a deterministic primality proof for every n < 2^64, so a
// safe integer (n < 2^53) is always decided exactly, never probabilistically.
const MILLER_RABIN_WITNESSES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37].map(BigInt);

function modPowBig(base: bigint, exponent: bigint, modulus: bigint): bigint {
    let result = B1;
    let b = ((base % modulus) + modulus) % modulus;
    let e = exponent;
    while (e > B0) {
        if (e & B1) result = (result * b) % modulus;
        b = (b * b) % modulus;
        e >>= B1;
    }
    return result;
}

function isPrimeBig(n: bigint): boolean {
    if (n < B2) return false;
    for (const small of [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]) {
        const p = BigInt(small);
        if (n === p) return true;
        if (n % p === B0) return false;
    }
    let d = n - B1;
    let s = B0;
    while ((d & B1) === B0) {
        d >>= B1;
        s += B1;
    }
    for (const a of MILLER_RABIN_WITNESSES) {
        if (a % n === B0) continue;
        let x = modPowBig(a, d, n);
        if (x === B1 || x === n - B1) continue;
        let composite = true;
        for (let r = B1; r < s; r++) {
            x = (x * x) % n;
            if (x === n - B1) {
                composite = false;
                break;
            }
        }
        if (composite) return false;
    }
    return true;
}

export function isPrime(n: number): boolean {
    assertInteger(n, "n");
    if (n < 2) return false;
    return isPrimeBig(BigInt(n));
}

function gcdBig(a: bigint, b: bigint): bigint {
    let x = a < B0 ? -a : a;
    let y = b < B0 ? -b : b;
    while (y) {
        [x, y] = [y, x % y];
    }
    return x;
}

// Brent's variant of Pollard rho: same cycle-finding idea as Floyd but with
// batched gcd products, so a 64-bit semiprime factors in far fewer iterations.
function pollardBrent(n: bigint, seed: bigint): bigint {
    if (n % B2 === B0) return B2;
    let y = seed;
    const c = B1;
    const m = BigInt(128);
    let g = B1;
    let r = B1;
    let q = B1;
    let x = y;
    let ys = y;
    while (g === B1) {
        x = y;
        for (let i = B0; i < r; i++) y = (y * y + c) % n;
        let k = B0;
        while (k < r && g === B1) {
            ys = y;
            const limit = m < r - k ? m : r - k;
            for (let i = B0; i < limit; i++) {
                ys = (ys * ys + c) % n;
                const diff = x > ys ? x - ys : ys - x;
                q = (q * diff) % n;
            }
            g = gcdBig(q, n);
            k += m;
        }
        r *= B2;
    }
    if (g === n) {
        // The batched product swallowed the factor; walk one step at a time.
        do {
            ys = (ys * ys + c) % n;
            g = gcdBig(x > ys ? x - ys : ys - x, n);
        } while (g === B1);
    }
    return g;
}

function factorBig(n: bigint, out: bigint[]): void {
    if (n === B1) return;
    if (isPrimeBig(n)) {
        out.push(n);
        return;
    }
    // Retry with different starting points until a nontrivial factor appears.
    let divisor = pollardBrent(n, B2);
    for (let seed = B3; divisor === n; seed += B1) divisor = pollardBrent(n, seed);
    factorBig(divisor, out);
    factorBig(n / divisor, out);
}

/** Prime factors with multiplicity, ascending. Throws for n < 2. */
export function primeFactors(n: number): number[] {
    assertInteger(n, "n");
    if (n < 2) throw new Error("Prime factorization needs n >= 2.");
    const found: bigint[] = [];
    let rest = BigInt(n);
    for (const small of [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]) {
        const p = BigInt(small);
        while (rest % p === B0) {
            found.push(p);
            rest /= p;
        }
    }
    if (rest > B1) factorBig(rest, found);
    return found.map(Number).sort((a, b) => a - b);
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
