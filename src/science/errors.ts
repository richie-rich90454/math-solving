/**
 * Typed, translatable errors for the science and tools libraries.
 *
 * A ScienceError carries a message code and its interpolation parameters; the
 * English text below is only the fallback for a caller that never translates.
 * The UI resolves the code against the `science` message namespace.
 */

export type ScienceParams = Record<string, string>;

/** English source text, keyed by the full catalog code. */
export const SCIENCE_MESSAGES_EN: Record<string, string> = {
    "science.positiveNumber": "{name} must be a positive number.",
    "science.integer": "{name} must be an integer.",
    "science.safeInteger": "{name} must be a safe integer (|n| <= 2^53 - 1).",

    "science.chemistry.dilution.threeValues": "Fill in exactly three of C1, V1, C2, and V2.",
    "science.chemistry.idealGas.threeValues":
        "Fill in exactly three of pressure, volume, amount, and temperature.",
    "science.chemistry.pohNumber": "pOH must be a number.",
    "science.chemistry.phNumber": "pH must be a number.",
    "science.chemistry.empirical.noMasses": "Enter at least one element mass.",
    "science.chemistry.empirical.unknownElement": 'Unknown element "{symbol}".',
    "science.chemistry.empirical.positiveMass": "Mass of {symbol} must be a positive number.",
    "science.chemistry.empirical.noRatio":
        "These masses do not give a simple whole-number ratio.",

    "science.molarMass.empty": "Enter a chemical formula.",
    "science.molarMass.invalidCount": 'Invalid count "{count}" in {formula}.',
    "science.molarMass.unbalanced": "Unbalanced parentheses in {formula}.",
    "science.molarMass.unknownElement": 'Unknown element "{symbol}" in {formula}.',
    "science.molarMass.unexpected":
        'Unexpected "{char}" in {formula}. Use element symbols, digits, and parentheses.',
    "science.molarMass.noElements": "No elements found in {formula}.",

    "science.equation.missingArrow": 'Write an equation with a "->" between the two sides.',
    "science.equation.emptySide": "Both sides of the equation need at least one species.",
    "science.equation.trivial":
        "This equation cannot be balanced: it has only the trivial all-zero solution.",
    "science.equation.multipleBalances":
        "This equation has more than one balance; check that every species is a real compound.",
    "science.equation.unknownSpecies": '"{species}" is not part of the equation.',
    "science.equation.countElements":
        "Count each element on both sides and solve for whole numbers.",
    "science.equation.balancedStep": "Balanced: {equation}",

    "science.stoichiometry.bothAmounts": "Give either moles or mass, not both.",
    "science.stoichiometry.positiveMoles": "Moles must be a positive number.",
    "science.stoichiometry.positiveMass": "Mass must be a positive number.",
    "science.stoichiometry.missingAmount": "Give either moles or mass.",
    "science.stoichiometry.given": "{species}: {moles} mol (molar mass {molarMass} g/mol)",
    "science.stoichiometry.entry":
        "{species}: {moles} mol = {mass} g (ratio {numerator}/{denominator})",

    "science.unit.zeroDenominator": "A rational denominator cannot be zero.",
    "science.unit.badExpression": 'Write an expression like "5 km + 300 m in miles".',
    "science.unit.unknownUnit": 'Unknown unit "{unit}".',
    "science.unit.noQuantity": "Enter at least one quantity.",
    "science.unit.badNumber": 'Could not read the number in "{term}".',
    "science.unit.mixedCategories":
        "Cannot mix {first} and {second}. Use units of one category.",

    "science.numberTheory.factorRange": "Prime factorization needs n >= 2.",
    "science.numberTheory.modulusPositive": "Modulus must be positive.",
    "science.numberTheory.exponentNegative": "Exponent must be non-negative.",
    "science.numberTheory.modulusAboveOne": "Modulus must be greater than 1.",
    "science.numberTheory.noInverse": "{a} has no inverse modulo {modulus} (gcd is {gcd}).",
    "science.numberTheory.crtLists":
        "Residues and moduli must be non-empty lists of the same length.",
    "science.numberTheory.crtModulus": "Every modulus must be greater than 1.",
    "science.numberTheory.crtCoprime": "Moduli must be pairwise coprime.",
    "science.numberTheory.crtOverflow":
        "The Chinese remainder solution exceeds the safe integer range.",

    "science.matrix.addDimensions":
        "Cannot add matrices of different dimensions: {first} and {second}.",
    "science.matrix.multiplyDimensions":
        "Cannot multiply {first} by {second}: columns of a ({columns}) must match rows of b ({rows}).",
    "science.matrix.singular": "Cannot invert a singular matrix (determinant is zero).",
    "science.matrix.eigenSymmetric":
        "Eigenvalues of a {size}x{size} matrix are only supported for symmetric matrices above 3x3.",
    "science.matrix.complexEigenvalues":
        "The matrix has complex eigenvalues, which are not supported.",
    "science.matrix.notEmpty": "Matrix {name} must be a non-empty array of rows.",
    "science.matrix.noColumns": "Matrix {name} must have at least one column.",
    "science.matrix.ragged":
        "Matrix {name} is ragged: row {row} has length {length}, expected {width}.",
    "science.matrix.nonFinite": "Matrix {name} contains a non-finite value at [{row}][{column}].",
    "science.matrix.notSquare": "Cannot compute {operation} of a non-square matrix {dimensions}.",

    "science.geometry.triangleInequality":
        "These sides do not form a triangle (triangle inequality fails).",

    "science.finance.positive": "{name} must be positive.",
    "science.finance.rate": "Rate must be zero or positive.",
    "science.finance.compounds": "Compounds per year must be a positive integer.",

    "science.distributions.probability": "Probability p must be between 0 and 1.",
    "science.distributions.nonNegativeN": "n must be a non-negative integer.",
    "science.distributions.nonNegativeK": "k must be a non-negative integer.",
    "science.distributions.meanNumber": "Mean must be a number.",
    "science.distributions.standardDeviation": "Standard deviation must be positive.",
    "science.distributions.lambda": "Lambda must be positive.",
};

function interpolate(template: string, params: ScienceParams | undefined): string {
    if (!params) return template;
    return template.replace(/\{(\w+)\}/g, (whole, name: string) => params[name] ?? whole);
}

function englishFor(code: string): string {
    return SCIENCE_MESSAGES_EN[code] ?? code;
}

export class ScienceError extends Error {
    constructor(
        readonly code: string,
        readonly params?: ScienceParams,
    ) {
        super(interpolate(englishFor(code), params));
        this.name = "ScienceError";
    }
}

export function scienceError(code: string, params?: ScienceParams): ScienceError {
    return new ScienceError(code, params);
}

/* ------------------------------------------------------------------ */
/* Translatable steps                                                 */
/* ------------------------------------------------------------------ */

const STEP_PREFIX = "@science:";

/**
 * A step is still a plain string (the public result types are string[]), but a
 * translatable one is encoded as `@science:{json}`. The UI decodes it with
 * translateStep and leaves ordinary notation steps untouched.
 */
export function scienceStep(code: string, params?: ScienceParams): string {
    return `${STEP_PREFIX}${JSON.stringify({ code, params: params ?? {} })}`;
}

export function parseScienceStep(
    step: string,
): { code: string; params: ScienceParams } | null {
    if (!step.startsWith(STEP_PREFIX)) return null;
    try {
        const parsed = JSON.parse(step.slice(STEP_PREFIX.length)) as {
            code?: unknown;
            params?: unknown;
        };
        if (typeof parsed.code !== "string") return null;
        return {
            code: parsed.code,
            params: (parsed.params as ScienceParams | undefined) ?? {},
        };
    } catch {
        return null;
    }
}
