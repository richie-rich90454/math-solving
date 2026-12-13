export type ConstantDomain =
    | "Mechanics"
    | "Electromagnetism"
    | "Thermodynamics"
    | "Quantum"
    | "Astronomy";

export interface PhysicalConstant {
    id: string;
    name: string;
    symbol: string;
    value: number;
    unit: string;
    /** Absolute standard uncertainty in the same unit; 0 means exact. */
    uncertainty: number;
    domain: ConstantDomain;
}

// CODATA 2022 recommended values, with a few IAU nominal values for astronomy.
export const CONSTANTS: PhysicalConstant[] = [
    {
        id: "mech.c",
        name: "Speed of light in vacuum",
        symbol: "c",
        value: 299792458,
        unit: "m/s",
        uncertainty: 0,
        domain: "Mechanics",
    },
    {
        id: "mech.g",
        name: "Standard acceleration of gravity",
        symbol: "g",
        value: 9.80665,
        unit: "m/s²",
        uncertainty: 0,
        domain: "Mechanics",
    },
    {
        id: "mech.big-g",
        name: "Newtonian constant of gravitation",
        symbol: "G",
        value: 6.6743e-11,
        unit: "m³/(kg·s²)",
        uncertainty: 1.5e-15,
        domain: "Mechanics",
    },
    {
        id: "mech.atm",
        name: "Standard atmosphere",
        symbol: "atm",
        value: 101325,
        unit: "Pa",
        uncertainty: 0,
        domain: "Mechanics",
    },
    {
        id: "mech.earth-mass",
        name: "Earth mass",
        symbol: "M⊕",
        value: 5.9722e24,
        unit: "kg",
        uncertainty: 6e20,
        domain: "Mechanics",
    },
    {
        id: "em.e",
        name: "Elementary charge",
        symbol: "e",
        value: 1.602176634e-19,
        unit: "C",
        uncertainty: 0,
        domain: "Electromagnetism",
    },
    {
        id: "em.eps0",
        name: "Vacuum permittivity",
        symbol: "ε₀",
        value: 8.8541878128e-12,
        unit: "F/m",
        uncertainty: 1.3e-21,
        domain: "Electromagnetism",
    },
    {
        id: "em.mu0",
        name: "Vacuum permeability",
        symbol: "μ₀",
        value: 1.25663706212e-6,
        unit: "N/A²",
        uncertainty: 1.9e-16,
        domain: "Electromagnetism",
    },
    {
        id: "em.k",
        name: "Coulomb constant",
        symbol: "kₑ",
        value: 8.9875517923e9,
        unit: "N·m²/C²",
        uncertainty: 1.4,
        domain: "Electromagnetism",
    },
    {
        id: "em.mu-b",
        name: "Bohr magneton",
        symbol: "μB",
        value: 9.2740100783e-24,
        unit: "J/T",
        uncertainty: 2.8e-33,
        domain: "Electromagnetism",
    },
    {
        id: "em.faraday",
        name: "Faraday constant",
        symbol: "F",
        value: 96485.33212,
        unit: "C/mol",
        uncertainty: 5.9e-4,
        domain: "Electromagnetism",
    },
    {
        id: "thermo.k",
        name: "Boltzmann constant",
        symbol: "k",
        value: 1.380649e-23,
        unit: "J/K",
        uncertainty: 0,
        domain: "Thermodynamics",
    },
    {
        id: "thermo.na",
        name: "Avogadro constant",
        symbol: "Nₐ",
        value: 6.02214076e23,
        unit: "1/mol",
        uncertainty: 0,
        domain: "Thermodynamics",
    },
    {
        id: "thermo.r",
        name: "Molar gas constant",
        symbol: "R",
        value: 8.31446261815324,
        unit: "J/(mol·K)",
        uncertainty: 0,
        domain: "Thermodynamics",
    },
    {
        id: "thermo.sigma",
        name: "Stefan-Boltzmann constant",
        symbol: "σ",
        value: 5.670374419e-8,
        unit: "W/(m²·K⁴)",
        uncertainty: 0,
        domain: "Thermodynamics",
    },
    {
        id: "quantum.h",
        name: "Planck constant",
        symbol: "h",
        value: 6.62607015e-34,
        unit: "J·s",
        uncertainty: 0,
        domain: "Quantum",
    },
    {
        id: "quantum.hbar",
        name: "Reduced Planck constant",
        symbol: "ħ",
        value: 1.054571817e-34,
        unit: "J·s",
        uncertainty: 0,
        domain: "Quantum",
    },
    {
        id: "quantum.me",
        name: "Electron mass",
        symbol: "mₑ",
        value: 9.1093837015e-31,
        unit: "kg",
        uncertainty: 2.8e-40,
        domain: "Quantum",
    },
    {
        id: "quantum.mp",
        name: "Proton mass",
        symbol: "mₚ",
        value: 1.67262192369e-27,
        unit: "kg",
        uncertainty: 5.1e-37,
        domain: "Quantum",
    },
    {
        id: "quantum.alpha",
        name: "Fine-structure constant",
        symbol: "α",
        value: 7.2973525693e-3,
        unit: "dimensionless",
        uncertainty: 1.1e-12,
        domain: "Quantum",
    },
    {
        id: "quantum.a0",
        name: "Bohr radius",
        symbol: "a₀",
        value: 5.29177210903e-11,
        unit: "m",
        uncertainty: 8e-21,
        domain: "Quantum",
    },
    {
        id: "quantum.rydberg",
        name: "Rydberg constant",
        symbol: "R∞",
        value: 10973731.56816,
        unit: "1/m",
        uncertainty: 2.1e-5,
        domain: "Quantum",
    },
    {
        id: "astro.au",
        name: "Astronomical unit",
        symbol: "au",
        value: 1.495978707e11,
        unit: "m",
        uncertainty: 0,
        domain: "Astronomy",
    },
    {
        id: "astro.ly",
        name: "Light-year",
        symbol: "ly",
        value: 9.4607304725808e15,
        unit: "m",
        uncertainty: 0,
        domain: "Astronomy",
    },
    {
        id: "astro.pc",
        name: "Parsec",
        symbol: "pc",
        value: 3.0856775814913672e16,
        unit: "m",
        uncertainty: 0,
        domain: "Astronomy",
    },
    {
        id: "astro.msun",
        name: "Solar mass",
        symbol: "M☉",
        value: 1.98847e30,
        unit: "kg",
        uncertainty: 7e25,
        domain: "Astronomy",
    },
    {
        id: "astro.mjup",
        name: "Jupiter mass",
        symbol: "MJ",
        value: 1.89813e27,
        unit: "kg",
        uncertainty: 1.9e22,
        domain: "Astronomy",
    },
    {
        id: "astro.rsun",
        name: "Solar radius",
        symbol: "R☉",
        value: 6.957e8,
        unit: "m",
        uncertainty: 0,
        domain: "Astronomy",
    },
];

export const CONSTANT_DOMAINS: ConstantDomain[] = [
    "Mechanics",
    "Electromagnetism",
    "Thermodynamics",
    "Quantum",
    "Astronomy",
];

export function constantsByDomain(domain: ConstantDomain): PhysicalConstant[] {
    return CONSTANTS.filter((constant) => constant.domain === domain);
}

export function matchesConstantQuery(constant: PhysicalConstant, query: string): boolean {
    const text = query.trim().toLowerCase();
    if (!text) return true;
    return [constant.name, constant.symbol, constant.unit, constant.domain].some((field) =>
        field.toLowerCase().includes(text),
    );
}
