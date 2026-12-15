import { useState } from "react";
import { ArrowSwapRegular } from "@fluentui/react-icons";
import {
    Badge,
    Button,
    Card,
    Checkbox,
    Dropdown,
    Field,
    Input,
    List,
    ListItem,
    MessageBar,
    MessageBarBody,
    Option,
    Subtitle2,
    Tab,
    TabList,
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableHeaderCell,
    TableRow,
    Text,
} from "@fluentui/react-components";
import { useMediaQuery } from "../hooks/useMediaQuery.js";
import { useI18n } from "../../i18n/I18nProvider.js";
import type { TranslateParams } from "../../i18n/translate.js";
import { PageHeader } from "../components/PageHeader.js";
import { StepList } from "../components/StepList.js";
import {
    UNIT_CATEGORIES,
    UnitConverter,
    convertMany,
    evaluateUnitExpression,
    matchesUnitQuery,
} from "../../tools/UnitConverter.js";
import { TriangleSolver } from "../../tools/TriangleSolver.js";
import { SystemSolver } from "../../tools/SystemSolver.js";
import { MatrixCalculator } from "../../tools/MatrixCalculator.js";
import { EquationRearranger } from "../../tools/EquationRearranger.js";
import type { RearrangeResult } from "../../tools/EquationRearranger.js";
import { GeometryCalculator } from "../../tools/GeometryCalculator.js";
import type { GeometryResult } from "../../tools/GeometryCalculator.js";
import {
    chineseRemainder,
    gcd,
    isPrime,
    lcm,
    modInverse,
    modPow,
    primeFactors,
} from "../../tools/NumberTheory.js";
import {
    binomialCdf,
    binomialPmf,
    normalCdf,
    normalPdf,
    poissonCdf,
    poissonPmf,
} from "../../tools/Distributions.js";
import { compoundInterest, loanSummary } from "../../tools/Finance.js";
import { StatisticsSolver } from "../../engine/solvers/StatisticsSolver.js";
import type {
    SolverResult,
    SystemSolution,
    TriangleInput,
    TriangleSolution,
} from "../../types/index.js";
import "../styles/tools.css";

type T = (key: string, params?: TranslateParams) => string;

const unitConverter = new UnitConverter();
const triangleSolver = new TriangleSolver();
const systemSolver = new SystemSolver();
const matrixCalculator = new MatrixCalculator();
const statisticsSolver = new StatisticsSolver();
const equationRearranger = new EquationRearranger();
const geometryCalculator = new GeometryCalculator();

const UNITS_VISIBLE_KEY = "kalveriel-units-visible";
const UNITS_FILTERS_KEY = "kalveriel-units-filters";

const TOOL_SECTIONS = [
    { id: "units", labelKey: "tools.section.units" },
    { id: "algebra", labelKey: "tools.section.algebra" },
    { id: "matrix", labelKey: "tools.section.matrix" },
    { id: "geometry", labelKey: "tools.section.geometry" },
    { id: "number-theory", labelKey: "tools.section.numberTheory" },
    { id: "distributions", labelKey: "tools.section.distributions" },
    { id: "finance", labelKey: "tools.section.finance" },
] as const;

type ToolSection = (typeof TOOL_SECTIONS)[number]["id"];

function isToolSection(value: string | undefined): value is ToolSection {
    return TOOL_SECTIONS.some((section) => section.id === value);
}

function initialToolSection(): ToolSection {
    const hash = window.location.hash.replace(/^#/, "");
    return isToolSection(hash) ? hash : "units";
}

interface RarityFilters {
    archaic: boolean;
    exotic: boolean;
}

function readStored<T>(key: string, fallback: T): T {
    try {
        const raw = window.localStorage.getItem(key);
        return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
        return fallback;
    }
}

function writeStored(key: string, value: unknown): void {
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Storage can be unavailable (private mode, quota); preferences are best effort.
    }
}

const TRIANGLE_FIELDS: { key: keyof TriangleInput; labelKey: string }[] = [
    { key: "sideA", labelKey: "tools.triangle.sideA" },
    { key: "sideB", labelKey: "tools.triangle.sideB" },
    { key: "sideC", labelKey: "tools.triangle.sideC" },
    { key: "angleA", labelKey: "tools.triangle.angleA" },
    { key: "angleB", labelKey: "tools.triangle.angleB" },
    { key: "angleC", labelKey: "tools.triangle.angleC" },
];

const VARIABLES = ["x", "y", "z", "w"];
const SYSTEM_SIZES = [2, 3, 4] as const;

const STAT_OPS = [
    "mean",
    "median",
    "mode",
    "min",
    "max",
    "sum",
    "std",
    "variance",
    "range",
] as const;

type StatOp = (typeof STAT_OPS)[number];

const MATRIX_OPS = [
    { value: "add", labelKey: "tools.matrix.add" },
    { value: "multiply", labelKey: "tools.matrix.multiply" },
    { value: "determinant", labelKey: "tools.matrix.determinant" },
    { value: "inverse", labelKey: "tools.matrix.inverse" },
    { value: "eigenvalues", labelKey: "tools.matrix.eigenvalues" },
] as const;

type MatrixOp = (typeof MATRIX_OPS)[number]["value"];

type MatrixOutput =
    | { kind: "number"; value: number }
    | { kind: "matrix"; value: number[][] }
    | { kind: "numbers"; value: number[] };

interface ParameterOperation {
    value: string;
    labelKey: string;
    fields: readonly string[];
}

const FIELD_LABELS: Record<string, string> = {
    radius: "tools.field.radius",
    height: "tools.field.height",
    a: "tools.field.a",
    b: "tools.field.b",
    c: "tools.field.c",
    length: "tools.field.length",
    width: "tools.field.width",
    baseLength: "tools.field.baseLength",
    baseWidth: "tools.field.baseWidth",
    n: "tools.field.n",
    base: "tools.field.base",
    exponent: "tools.field.exponent",
    modulus: "tools.field.modulus",
    residues: "tools.field.residues",
    moduli: "tools.field.moduli",
    x: "tools.field.x",
    mean: "tools.field.mean",
    sd: "tools.field.sd",
    k: "tools.field.k",
    p: "tools.field.p",
    lambda: "tools.field.lambda",
    principal: "tools.field.principal",
    rate: "tools.field.rate",
    years: "tools.field.years",
    compounds: "tools.field.compounds",
};

const GEOMETRY_OPS: ParameterOperation[] = [
    { value: "circle", labelKey: "tools.geometry.circle", fields: ["radius"] },
    { value: "triangle", labelKey: "tools.geometry.triangle", fields: ["a", "b", "c"] },
    { value: "sphere", labelKey: "tools.geometry.sphere", fields: ["radius"] },
    { value: "cylinder", labelKey: "tools.geometry.cylinder", fields: ["radius", "height"] },
    { value: "cone", labelKey: "tools.geometry.cone", fields: ["radius", "height"] },
    { value: "prism", labelKey: "tools.geometry.prism", fields: ["length", "width", "height"] },
    {
        value: "pyramid",
        labelKey: "tools.geometry.pyramid",
        fields: ["baseLength", "baseWidth", "height"],
    },
];

const NUMBER_THEORY_OPS: ParameterOperation[] = [
    { value: "prime", labelKey: "tools.nt.prime", fields: ["n"] },
    { value: "factor", labelKey: "tools.nt.factor", fields: ["n"] },
    { value: "gcdlcm", labelKey: "tools.nt.gcdLcm", fields: ["a", "b"] },
    { value: "modpow", labelKey: "tools.nt.modPow", fields: ["base", "exponent", "modulus"] },
    { value: "modinv", labelKey: "tools.nt.modInv", fields: ["a", "modulus"] },
    { value: "crt", labelKey: "tools.nt.crt", fields: ["residues", "moduli"] },
];

const DISTRIBUTION_OPS: ParameterOperation[] = [
    { value: "normal-pdf", labelKey: "tools.dist.normalPdf", fields: ["x", "mean", "sd"] },
    { value: "normal-cdf", labelKey: "tools.dist.normalCdf", fields: ["x", "mean", "sd"] },
    { value: "binomial-pmf", labelKey: "tools.dist.binomialPmf", fields: ["k", "n", "p"] },
    { value: "binomial-cdf", labelKey: "tools.dist.binomialCdf", fields: ["k", "n", "p"] },
    { value: "poisson-pmf", labelKey: "tools.dist.poissonPmf", fields: ["k", "lambda"] },
    { value: "poisson-cdf", labelKey: "tools.dist.poissonCdf", fields: ["k", "lambda"] },
];

const FINANCE_OPS: ParameterOperation[] = [
    {
        value: "compound",
        labelKey: "tools.finance.compound",
        fields: ["principal", "rate", "years", "compounds"],
    },
    { value: "loan", labelKey: "tools.finance.loan", fields: ["principal", "rate", "years"] },
];

const TOOL_DEFAULTS: Record<string, string> = {
    radius: "1",
    height: "1",
    a: "3",
    b: "4",
    c: "5",
    length: "2",
    width: "3",
    baseLength: "2",
    baseWidth: "3",
    n: "12",
    base: "2",
    exponent: "10",
    modulus: "7",
    residues: "2, 3",
    moduli: "3, 5",
    x: "0",
    mean: "0",
    sd: "1",
    k: "2",
    p: "0.5",
    lambda: "3",
    principal: "1000",
    rate: "5",
    years: "1",
    compounds: "12",
};

function fieldLabel(key: string, t: T): string {
    const labelKey = FIELD_LABELS[key];
    return labelKey ? t(labelKey) : key;
}

function readNumber(raw: Record<string, string>, key: string, t: T): number {
    const text = (raw[key] ?? "").trim();
    const value = Number(text);
    if (text === "" || !Number.isFinite(value)) {
        throw new Error(t("tools.error.number", { field: fieldLabel(key, t) }));
    }
    return value;
}

function readNumberList(raw: Record<string, string>, key: string, t: T): number[] {
    const parts = (raw[key] ?? "").split(/[,\s]+/).filter(Boolean);
    if (parts.length === 0) {
        throw new Error(t("tools.error.atLeastOneNumber", { field: fieldLabel(key, t) }));
    }
    return parts.map((part) => {
        const value = Number(part);
        if (!Number.isFinite(value)) {
            throw new Error(t("tools.error.commaIntegers", { field: fieldLabel(key, t) }));
        }
        return value;
    });
}

function computeGeometry(op: string, raw: Record<string, string>, t: T): string {
    let result: GeometryResult;
    switch (op) {
        case "triangle":
            result = geometryCalculator.triangle(
                readNumber(raw, "a", t),
                readNumber(raw, "b", t),
                readNumber(raw, "c", t),
            );
            break;
        case "sphere":
            result = geometryCalculator.sphere(readNumber(raw, "radius", t));
            break;
        case "cylinder":
            result = geometryCalculator.cylinder(
                readNumber(raw, "radius", t),
                readNumber(raw, "height", t),
            );
            break;
        case "cone":
            result = geometryCalculator.cone(
                readNumber(raw, "radius", t),
                readNumber(raw, "height", t),
            );
            break;
        case "prism":
            result = geometryCalculator.rectangularPrism(
                readNumber(raw, "length", t),
                readNumber(raw, "width", t),
                readNumber(raw, "height", t),
            );
            break;
        case "pyramid":
            result = geometryCalculator.pyramid(
                readNumber(raw, "baseLength", t),
                readNumber(raw, "baseWidth", t),
                readNumber(raw, "height", t),
            );
            break;
        default:
            result = geometryCalculator.circle(readNumber(raw, "radius", t));
    }
    return [
        result.area !== undefined
            ? t("tools.geometry.area", { value: formatNumber(result.area) })
            : "",
        result.perimeter !== undefined
            ? t("tools.geometry.perimeter", { value: formatNumber(result.perimeter) })
            : "",
        result.volume !== undefined
            ? t("tools.geometry.volume", { value: formatNumber(result.volume) })
            : "",
        result.surfaceArea !== undefined
            ? t("tools.geometry.surfaceArea", { value: formatNumber(result.surfaceArea) })
            : "",
        result.slantHeight !== undefined
            ? t("tools.geometry.slantHeight", { value: formatNumber(result.slantHeight) })
            : "",
    ]
        .filter(Boolean)
        .join(t("tools.listSeparator"));
}

function computeNumberTheory(op: string, raw: Record<string, string>, t: T): string {
    switch (op) {
        case "prime": {
            const n = readNumber(raw, "n", t);
            return isPrime(n)
                ? t("tools.nt.primeResult", { n: formatNumber(n) })
                : t("tools.nt.notPrimeResult", { n: formatNumber(n) });
        }
        case "factor": {
            const n = readNumber(raw, "n", t);
            return t("tools.nt.factorResult", {
                n: formatNumber(n),
                factors: primeFactors(n).join(" × "),
            });
        }
        case "gcdlcm": {
            const a = readNumber(raw, "a", t);
            const b = readNumber(raw, "b", t);
            return t("tools.nt.gcdLcmResult", {
                gcd: String(gcd(a, b)),
                lcm: String(lcm(a, b)),
            });
        }
        case "modpow": {
            const base = readNumber(raw, "base", t);
            const exponent = readNumber(raw, "exponent", t);
            const modulus = readNumber(raw, "modulus", t);
            return t("tools.nt.modPowResult", {
                base: String(base),
                exponent: String(exponent),
                modulus: String(modulus),
                value: String(modPow(base, exponent, modulus)),
            });
        }
        case "modinv": {
            const a = readNumber(raw, "a", t);
            const modulus = readNumber(raw, "modulus", t);
            return t("tools.nt.modInvResult", {
                a: String(a),
                modulus: String(modulus),
                value: String(modInverse(a, modulus)),
            });
        }
        default: {
            const residues = readNumberList(raw, "residues", t);
            const moduli = readNumberList(raw, "moduli", t);
            return t("tools.nt.crtResult", { value: String(chineseRemainder(residues, moduli)) });
        }
    }
}

function computeDistribution(op: string, raw: Record<string, string>, t: T): string {
    switch (op) {
        case "normal-pdf":
            return t("tools.dist.normalPdfResult", {
                value: formatNumber(
                    normalPdf(
                        readNumber(raw, "x", t),
                        readNumber(raw, "mean", t),
                        readNumber(raw, "sd", t),
                    ),
                ),
            });
        case "normal-cdf":
            return t("tools.dist.normalCdfResult", {
                value: formatNumber(
                    normalCdf(
                        readNumber(raw, "x", t),
                        readNumber(raw, "mean", t),
                        readNumber(raw, "sd", t),
                    ),
                ),
            });
        case "binomial-pmf":
            return t("tools.dist.binomialPmfResult", {
                value: formatNumber(
                    binomialPmf(
                        readNumber(raw, "k", t),
                        readNumber(raw, "n", t),
                        readNumber(raw, "p", t),
                    ),
                ),
            });
        case "binomial-cdf":
            return t("tools.dist.binomialCdfResult", {
                value: formatNumber(
                    binomialCdf(
                        readNumber(raw, "k", t),
                        readNumber(raw, "n", t),
                        readNumber(raw, "p", t),
                    ),
                ),
            });
        case "poisson-pmf":
            return t("tools.dist.poissonPmfResult", {
                value: formatNumber(
                    poissonPmf(readNumber(raw, "k", t), readNumber(raw, "lambda", t)),
                ),
            });
        default:
            return t("tools.dist.poissonCdfResult", {
                value: formatNumber(
                    poissonCdf(readNumber(raw, "k", t), readNumber(raw, "lambda", t)),
                ),
            });
    }
}

function computeFinance(op: string, raw: Record<string, string>, t: T): string {
    const principal = readNumber(raw, "principal", t);
    const rate = readNumber(raw, "rate", t) / 100;
    const years = readNumber(raw, "years", t);
    if (op === "compound") {
        const result = compoundInterest(principal, rate, years, readNumber(raw, "compounds", t));
        return t("tools.finance.compoundResult", {
            amount: formatNumber(result.amount),
            interest: formatNumber(result.interest),
        });
    }
    const summary = loanSummary(principal, rate, years);
    return t("tools.finance.loanResult", {
        monthly: formatNumber(summary.monthlyPayment),
        total: formatNumber(summary.totalPaid),
        interest: formatNumber(summary.totalInterest),
    });
}

function formatNumber(value: number): string {
    if (!Number.isFinite(value)) return "—";
    if (value !== 0 && (Math.abs(value) >= 1e9 || Math.abs(value) < 1e-6)) {
        return value.toExponential(4);
    }
    return parseFloat(value.toFixed(6)).toString();
}

function resizeStringMatrix(prev: string[][], size: number): string[][] {
    return Array.from({ length: size }, (_, r) =>
        Array.from({ length: size }, (_, c) => prev[r]?.[c] ?? (r === c ? "1" : "0")),
    );
}

function rarityColor(rarity: string): "success" | "warning" | "danger" {
    if (rarity === "archaic") return "warning";
    if (rarity === "exotic") return "danger";
    return "success";
}

function Steps({ steps }: { steps: string[] }): React.ReactElement | null {
    if (steps.length === 0) return null;
    return (
        <List as="ol" className="tool-steps">
            {steps.map((step, index) => (
                <ListItem key={`${index}-${step}`}>
                    <code>{step}</code>
                </ListItem>
            ))}
        </List>
    );
}

function MatrixInputs({
    name,
    size,
    values,
    onChange,
}: {
    name: string;
    size: number;
    values: string[][];
    onChange: (row: number, col: number, value: string) => void;
}): React.ReactElement {
    const { t } = useI18n();
    return (
        <div
            className="tool-matrix"
            role="group"
            aria-label={t("tools.matrix.groupLabel", { name })}
            style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        >
            {values.map((row, r) =>
                row.map((cell, c) => (
                    <Input
                        key={`${r}-${c}`}
                        className="tool-matrix__cell"
                        aria-label={t("tools.matrix.cellLabel", {
                            name,
                            row: String(r + 1),
                            column: String(c + 1),
                        })}
                        inputMode="decimal"
                        value={cell}
                        onChange={(_, data) => onChange(r, c, data.value)}
                    />
                )),
            )}
        </div>
    );
}

function ParameterToolCard({
    title,
    id,
    operations,
    compute,
}: {
    title: string;
    id: string;
    operations: ParameterOperation[];
    compute: (op: string, raw: Record<string, string>, t: T) => string;
}): React.ReactElement {
    const { t } = useI18n();
    const [op, setOp] = useState(operations[0]!.value);
    const [values, setValues] = useState<Record<string, string>>(TOOL_DEFAULTS);
    const [result, setResult] = useState("");
    const [error, setError] = useState("");
    const current = operations.find((operation) => operation.value === op) ?? operations[0]!;

    const run = (): void => {
        setResult("");
        setError("");
        try {
            setResult(compute(op, values, t));
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : t("tools.error.compute"));
        }
    };

    return (
        <Card className="tool-card" aria-labelledby={`tool-${id}`}>
            <Subtitle2 as="h2" className="tool-card__title" id={`tool-${id}`}>
                {title}
            </Subtitle2>
            <div className="tool-card__body">
                <Field label={t("tools.operation")} className="tool-field">
                    <Dropdown
                        selectedOptions={[op]}
                        value={t(current.labelKey)}
                        onOptionSelect={(_, data) => {
                            const next = operations.find(
                                (operation) => operation.value === data.optionValue,
                            );
                            if (next) {
                                setOp(next.value);
                                setResult("");
                                setError("");
                            }
                        }}
                    >
                        {operations.map((operation) => (
                            <Option key={operation.value} value={operation.value}>
                                {t(operation.labelKey)}
                            </Option>
                        ))}
                    </Dropdown>
                </Field>
                <div className="tool-input-grid">
                    {current.fields.map((field) => (
                        <Field key={field} label={fieldLabel(field, t)} className="tool-field">
                            <Input
                                inputMode="decimal"
                                value={values[field] ?? ""}
                                onChange={(_, data) => {
                                    setValues((prev) => ({ ...prev, [field]: data.value }));
                                    setResult("");
                                    setError("");
                                }}
                            />
                        </Field>
                    ))}
                </div>
                <div className="tool-actions">
                    <Button appearance="primary" onClick={run}>
                        {t("tools.common.calculate")}
                    </Button>
                </div>
                <div className="tool-output" aria-live="polite">
                    {error ? (
                        <MessageBar intent="error" role="alert">
                            <MessageBarBody>{error}</MessageBarBody>
                        </MessageBar>
                    ) : null}
                    {result ? <p className="tool-result">{result}</p> : null}
                </div>
            </div>
        </Card>
    );
}

export function ToolsPage(): React.ReactElement {
    const { t } = useI18n();
    const isMobile = useMediaQuery("(max-width: 899px)");
    const [section, setSection] = useState<ToolSection>(initialToolSection);
    const [unitCategoryName, setUnitCategoryName] = useState(UNIT_CATEGORIES[0]!.name);
    const [fromUnit, setFromUnit] = useState(UNIT_CATEGORIES[0]!.units[0]!.id);
    const [toUnit, setToUnit] = useState(UNIT_CATEGORIES[0]!.units[1]!.id);
    const [unitValue, setUnitValue] = useState("1");
    const [unitQuery, setUnitQuery] = useState("");
    const [unitExpression, setUnitExpression] = useState("");
    const [hiddenUnits, setHiddenUnits] = useState<Set<string>>(
        () => new Set(readStored<string[]>(UNITS_VISIBLE_KEY, [])),
    );
    const [rarityFilters, setRarityFilters] = useState<RarityFilters>(() =>
        readStored<RarityFilters>(UNITS_FILTERS_KEY, { archaic: true, exotic: true }),
    );

    const [triangleValues, setTriangleValues] = useState<Record<keyof TriangleInput, string>>({
        sideA: "",
        sideB: "",
        sideC: "",
        angleA: "",
        angleB: "",
        angleC: "",
    });
    const [triangleSolution, setTriangleSolution] = useState<TriangleSolution | null>(null);
    const [triangleError, setTriangleError] = useState("");

    const [systemSize, setSystemSize] = useState(2);
    const [systemCoeffs, setSystemCoeffs] = useState<string[][]>([
        ["2", "1"],
        ["1", "3"],
    ]);
    const [systemConstants, setSystemConstants] = useState<string[]>(["5", "10"]);
    const [systemSolution, setSystemSolution] = useState<SystemSolution | null>(null);
    const [systemError, setSystemError] = useState("");

    const [statsList, setStatsList] = useState("");
    const [statsOp, setStatsOp] = useState<StatOp>("mean");
    const [statsResult, setStatsResult] = useState<SolverResult | null>(null);
    const [statsError, setStatsError] = useState("");

    const [matrixSize, setMatrixSize] = useState<2 | 3>(2);
    const [matrixOp, setMatrixOp] = useState<MatrixOp>("add");
    const [matrixA, setMatrixA] = useState<string[][]>([
        ["1", "0"],
        ["0", "1"],
    ]);
    const [matrixB, setMatrixB] = useState<string[][]>([
        ["1", "0"],
        ["0", "1"],
    ]);
    const [matrixOutput, setMatrixOutput] = useState<MatrixOutput | null>(null);
    const [matrixError, setMatrixError] = useState("");

    const [equation, setEquation] = useState("2x + 3y = 6");
    const [variable, setVariable] = useState("y");
    const [rearranged, setRearranged] = useState<RearrangeResult | null>(null);

    const unitCategory =
        UNIT_CATEGORIES.find((category) => category.name === unitCategoryName) ??
        UNIT_CATEGORIES[0]!;
    const fromUnitDef =
        unitCategory.units.find((unit) => unit.id === fromUnit) ?? unitCategory.units[0]!;
    const toUnitDef =
        unitCategory.units.find((unit) => unit.id === toUnit) ?? unitCategory.units[0]!;
    const fromUnitName = t(`tools.unit.${fromUnitDef.id}`);
    const toUnitName = t(`tools.unit.${toUnitDef.id}`);
    const fromUnitSymbol = fromUnitDef.symbol;
    const toUnitSymbol = toUnitDef.symbol;

    const unitNumber = unitValue.trim() === "" ? null : Number(unitValue);
    const unitConverted =
        unitNumber !== null && Number.isFinite(unitNumber)
            ? unitConverter.convert(unitCategory, fromUnit, toUnit, unitNumber)
            : null;

    const listedUnits = unitCategory.units.filter((unit) => {
        if (unit.rarity === "archaic" && !rarityFilters.archaic) return false;
        if (unit.rarity === "exotic" && !rarityFilters.exotic) return false;
        return matchesUnitQuery(unit, unitQuery);
    });
    const unitConversionMap = new Map<string, number>();
    if (unitNumber !== null && Number.isFinite(unitNumber)) {
        for (const row of convertMany(
            unitCategory,
            fromUnit,
            unitNumber,
            listedUnits.map((unit) => unit.id),
        )) {
            unitConversionMap.set(row.unit.id, row.value);
        }
    }

    const toggleUnitVisibility = (id: string): void => {
        setHiddenUnits((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            writeStored(UNITS_VISIBLE_KEY, [...next]);
            return next;
        });
    };

    const toggleRarity = (key: keyof RarityFilters): void => {
        setRarityFilters((prev) => {
            const next = { ...prev, [key]: !prev[key] };
            writeStored(UNITS_FILTERS_KEY, next);
            return next;
        });
    };

    const swapUnits = (): void => {
        setFromUnit(toUnit);
        setToUnit(fromUnit);
    };

    const setTriangleValue = (key: keyof TriangleInput, value: string): void => {
        setTriangleValues((prev) => ({ ...prev, [key]: value }));
        setTriangleSolution(null);
        setTriangleError("");
    };

    const solveTriangle = (): void => {
        setTriangleSolution(null);
        setTriangleError("");
        const input: TriangleInput = {};
        for (const field of TRIANGLE_FIELDS) {
            const raw = triangleValues[field.key].trim();
            if (!raw) continue;
            const value = Number(raw);
            if (!Number.isFinite(value)) {
                setTriangleError(t("tools.error.number", { field: t(field.labelKey) }));
                return;
            }
            input[field.key] = value;
        }
        if (Object.keys(input).length === 0) {
            setTriangleError(t("tools.triangle.needThree"));
            return;
        }
        const solution = triangleSolver.solve(input);
        if (solution.error) {
            setTriangleError(solution.error);
            return;
        }
        setTriangleSolution(solution);
    };

    const changeSystemSize = (size: number): void => {
        setSystemSize(size);
        setSystemCoeffs((prev) => resizeStringMatrix(prev, size));
        setSystemConstants((prev) => Array.from({ length: size }, (_, i) => prev[i] ?? "0"));
        setSystemSolution(null);
        setSystemError("");
    };

    const updateSystemCoeff = (row: number, col: number, value: string): void => {
        setSystemCoeffs((prev) =>
            prev.map((cells, r) =>
                r === row ? cells.map((cell, c) => (c === col ? value : cell)) : cells,
            ),
        );
        setSystemSolution(null);
        setSystemError("");
    };

    const updateSystemConstant = (index: number, value: string): void => {
        setSystemConstants((prev) => prev.map((cell, i) => (i === index ? value : cell)));
        setSystemSolution(null);
        setSystemError("");
    };

    const solveSystem = (): void => {
        setSystemSolution(null);
        setSystemError("");
        const coefficients: number[][] = [];
        for (let r = 0; r < systemSize; r++) {
            const row: number[] = [];
            for (let c = 0; c < systemSize; c++) {
                const raw = (systemCoeffs[r]?.[c] ?? "").trim();
                const value = raw ? Number(raw) : 0;
                if (!Number.isFinite(value)) {
                    setSystemError(
                        t("tools.error.systemCoefficient", {
                            row: String(r + 1),
                            column: String(c + 1),
                        }),
                    );
                    return;
                }
                row.push(value);
            }
            coefficients.push(row);
        }
        const constants: number[] = [];
        for (let i = 0; i < systemSize; i++) {
            const raw = (systemConstants[i] ?? "").trim();
            const value = raw ? Number(raw) : 0;
            if (!Number.isFinite(value)) {
                setSystemError(t("tools.error.systemConstant", { index: String(i + 1) }));
                return;
            }
            constants.push(value);
        }
        setSystemSolution(
            systemSolver.solve({
                coefficients,
                constants,
                variables: VARIABLES.slice(0, systemSize),
            }),
        );
    };

    const solveStats = (): void => {
        setStatsResult(null);
        setStatsError("");
        const list = statsList.trim();
        if (!list) {
            setStatsError(t("tools.error.statsList"));
            return;
        }
        const values = list
            .split(/[,\s]+/)
            .filter(Boolean)
            .map((part) => Number(part));
        if (values.length === 0 || values.some((value) => !Number.isFinite(value))) {
            setStatsError(t("tools.error.statsNumbers"));
            return;
        }
        const result = statisticsSolver.solve(`${statsOp}(${values.join(", ")})`);
        if (result.error) {
            setStatsError(result.error);
            return;
        }
        setStatsResult(result);
    };

    const changeMatrixSize = (size: 2 | 3): void => {
        setMatrixSize(size);
        setMatrixA((prev) => resizeStringMatrix(prev, size));
        setMatrixB((prev) => resizeStringMatrix(prev, size));
        setMatrixOutput(null);
        setMatrixError("");
    };

    const updateMatrixCell = (which: "a" | "b", row: number, col: number, value: string): void => {
        const setter = which === "a" ? setMatrixA : setMatrixB;
        setter((prev) =>
            prev.map((cells, r) =>
                r === row ? cells.map((cell, c) => (c === col ? value : cell)) : cells,
            ),
        );
        setMatrixOutput(null);
        setMatrixError("");
    };

    const parseMatrix = (cells: string[][]): number[][] | null => {
        const parsed: number[][] = [];
        for (const row of cells) {
            const values: number[] = [];
            for (const cell of row) {
                const raw = cell.trim();
                const value = raw ? Number(raw) : 0;
                if (!Number.isFinite(value)) return null;
                values.push(value);
            }
            parsed.push(values);
        }
        return parsed;
    };

    const calculateMatrix = (): void => {
        setMatrixOutput(null);
        setMatrixError("");
        const a = parseMatrix(matrixA);
        if (!a) {
            setMatrixError(t("tools.error.matrixA"));
            return;
        }
        const usesB = matrixOp === "add" || matrixOp === "multiply";
        const b = usesB ? parseMatrix(matrixB) : a;
        if (!b) {
            setMatrixError(t("tools.error.matrixB"));
            return;
        }
        try {
            if (matrixOp === "determinant") {
                setMatrixOutput({ kind: "number", value: matrixCalculator.determinant(a) });
            } else if (matrixOp === "inverse") {
                setMatrixOutput({ kind: "matrix", value: matrixCalculator.inverse(a) });
            } else if (matrixOp === "eigenvalues") {
                setMatrixOutput({ kind: "numbers", value: matrixCalculator.eigenvalues(a) });
            } else if (matrixOp === "add") {
                setMatrixOutput({ kind: "matrix", value: matrixCalculator.add(a, b) });
            } else {
                setMatrixOutput({ kind: "matrix", value: matrixCalculator.multiply(a, b) });
            }
        } catch (error) {
            setMatrixError(error instanceof Error ? error.message : t("tools.error.matrix"));
        }
    };

    const solveEquation = (): void => {
        setRearranged(equationRearranger.rearrange(equation, variable));
    };

    const matrixOperation = MATRIX_OPS.find((op) => op.value === matrixOp) ?? MATRIX_OPS[0]!;
    const usesMatrixB = matrixOp === "add" || matrixOp === "multiply";
    const noSystemValues =
        systemSolution !== null && Object.keys(systemSolution.values).length === 0;
    const systemMessage = systemSolution
        ? (systemSolution.steps.find((step) => step.startsWith("The system")) ??
          t("tools.system.noUnique"))
        : "";

    const arithmeticText = (() => {
        if (!unitExpression.trim()) return "";
        try {
            const arithmetic = evaluateUnitExpression(unitExpression);
            return `${formatNumber(arithmetic.value)} ${arithmetic.target.symbol}`;
        } catch (caught) {
            return caught instanceof Error ? caught.message : t("tools.error.compute");
        }
    })();

    return (
        <div className="page">
            <PageHeader title={t("tools.page.title")} subtitle={t("tools.page.subtitle")} />
            <nav className="tools-nav" aria-label={t("tools.nav.categories")}>
                {isMobile ? (
                    <Dropdown
                        className="tools-nav__dropdown"
                        aria-label={t("tools.nav.category")}
                        selectedOptions={[section]}
                        value={t(
                            TOOL_SECTIONS.find((item) => item.id === section)?.labelKey ??
                                "tools.section.units",
                        )}
                        onOptionSelect={(_, data) => {
                            const value =
                                typeof data.optionValue === "string" ? data.optionValue : undefined;
                            if (isToolSection(value)) setSection(value);
                        }}
                    >
                        {TOOL_SECTIONS.map((item) => (
                            <Option key={item.id} value={item.id}>
                                {t(item.labelKey)}
                            </Option>
                        ))}
                    </Dropdown>
                ) : (
                    <TabList
                        className="tools-nav__tabs"
                        selectedValue={section}
                        onTabSelect={(_, data) => {
                            const value = typeof data.value === "string" ? data.value : undefined;
                            if (isToolSection(value)) setSection(value);
                        }}
                    >
                        {TOOL_SECTIONS.map((item) => (
                            <Tab key={item.id} value={item.id}>
                                {t(item.labelKey)}
                            </Tab>
                        ))}
                    </TabList>
                )}
            </nav>
            <div className="tools-grid">
                {section === "units" ? (
                    <Card className="tool-card" aria-labelledby="tool-units">
                        <Subtitle2 as="h2" className="tool-card__title" id="tool-units">
                            {t("tools.units.title")}
                        </Subtitle2>
                        <div className="tool-card__body">
                            <Field label={t("tools.units.category")} className="tool-field">
                                <Dropdown
                                    selectedOptions={[unitCategory.name]}
                                    value={unitCategory.name}
                                    onOptionSelect={(_, data) => {
                                        const next =
                                            UNIT_CATEGORIES.find(
                                                (category) => category.name === data.optionValue,
                                            ) ?? UNIT_CATEGORIES[0]!;
                                        setUnitCategoryName(next.name);
                                        setFromUnit(next.units[0]!.id);
                                        setToUnit(next.units[1]?.id ?? next.units[0]!.id);
                                    }}
                                >
                                    {UNIT_CATEGORIES.map((category) => (
                                        <Option key={category.name} value={category.name}>
                                            {category.name}
                                        </Option>
                                    ))}
                                </Dropdown>
                            </Field>
                            <Field label={t("tools.units.search")} className="tool-field">
                                <Input
                                    placeholder={t("tools.units.searchPlaceholder")}
                                    value={unitQuery}
                                    onChange={(_, data) => setUnitQuery(data.value)}
                                />
                            </Field>
                            <div
                                className="unit-filters"
                                role="group"
                                aria-label={t("tools.units.rarityFilters")}
                            >
                                <Checkbox
                                    label={t("tools.rarity.archaic")}
                                    checked={rarityFilters.archaic}
                                    onChange={() => toggleRarity("archaic")}
                                />
                                <Checkbox
                                    label={t("tools.rarity.exotic")}
                                    checked={rarityFilters.exotic}
                                    onChange={() => toggleRarity("exotic")}
                                />
                                <Text className="tool-note">
                                    {t("tools.units.listed", {
                                        listed: String(listedUnits.length),
                                        total: String(unitCategory.units.length),
                                    })}
                                </Text>
                            </div>
                            <div className="tool-row">
                                <Field label={t("tools.units.from")} className="tool-field">
                                    <Dropdown
                                        selectedOptions={[fromUnit]}
                                        value={`${fromUnitName} (${fromUnitSymbol})`}
                                        onOptionSelect={(_, data) =>
                                            setFromUnit(data.optionValue ?? fromUnit)
                                        }
                                    >
                                        {unitCategory.units.map((unit) => (
                                            <Option key={unit.id} value={unit.id}>
                                                {`${t(`tools.unit.${unit.id}`)} (${unit.symbol})`}
                                            </Option>
                                        ))}
                                    </Dropdown>
                                </Field>
                                <Button
                                    appearance="subtle"
                                    className="tool-swap"
                                    icon={<ArrowSwapRegular />}
                                    aria-label={t("tools.units.swap")}
                                    onClick={swapUnits}
                                />
                                <Field label={t("tools.units.to")} className="tool-field">
                                    <Dropdown
                                        selectedOptions={[toUnit]}
                                        value={`${toUnitName} (${toUnitSymbol})`}
                                        onOptionSelect={(_, data) =>
                                            setToUnit(data.optionValue ?? toUnit)
                                        }
                                    >
                                        {unitCategory.units.map((unit) => (
                                            <Option key={unit.id} value={unit.id}>
                                                {`${t(`tools.unit.${unit.id}`)} (${unit.symbol})`}
                                            </Option>
                                        ))}
                                    </Dropdown>
                                </Field>
                            </div>
                            <Field label={t("tools.units.value")} className="tool-field">
                                <Input
                                    inputMode="decimal"
                                    value={unitValue}
                                    onChange={(_, data) => setUnitValue(data.value)}
                                />
                            </Field>
                            <p className="tool-result" aria-live="polite">
                                {unitNumber !== null && !Number.isFinite(unitNumber)
                                    ? t("tools.units.enterNumber")
                                    : unitConverted !== null && unitNumber !== null
                                      ? t("tools.units.result", {
                                            value: formatNumber(unitNumber),
                                            from: fromUnitSymbol,
                                            converted: formatNumber(unitConverted),
                                            to: toUnitSymbol,
                                        })
                                      : t("tools.units.enterValue")}
                            </p>
                            <Field
                                label={t("tools.unitArithmetic.label")}
                                hint={t("tools.unitArithmetic.hint")}
                                className="tool-field"
                            >
                                <Input
                                    value={unitExpression}
                                    placeholder={t("tools.unitArithmetic.placeholder")}
                                    onChange={(_, data) => setUnitExpression(data.value)}
                                />
                            </Field>
                            {unitExpression.trim() ? (
                                <p className="tool-result" aria-live="polite">
                                    {arithmeticText}
                                </p>
                            ) : null}
                            <div className="unit-table-wrap">
                                <Table size="small" className="unit-table">
                                    <TableHeader>
                                        <TableRow>
                                            <TableHeaderCell scope="col">
                                                {t("tools.units.columnUnit")}
                                            </TableHeaderCell>
                                            <TableHeaderCell scope="col">
                                                {t("tools.units.columnValue")}
                                            </TableHeaderCell>
                                            <TableHeaderCell scope="col">
                                                {t("tools.units.columnSystem")}
                                            </TableHeaderCell>
                                            <TableHeaderCell scope="col">
                                                {t("tools.units.columnEra")}
                                            </TableHeaderCell>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {listedUnits.map((unit) => {
                                            const visible = !hiddenUnits.has(unit.id);
                                            const converted = unitConversionMap.get(unit.id);
                                            return (
                                                <TableRow
                                                    key={unit.id}
                                                    className={
                                                        visible
                                                            ? "unit-table__row"
                                                            : "unit-table__row is-hidden"
                                                    }
                                                >
                                                    <TableCell>
                                                        <Checkbox
                                                            checked={visible}
                                                            onChange={() =>
                                                                toggleUnitVisibility(unit.id)
                                                            }
                                                            label={`${t(`tools.unit.${unit.id}`)} (${unit.symbol})`}
                                                        />
                                                    </TableCell>
                                                    <TableCell className="unit-table__value">
                                                        {visible && converted !== undefined
                                                            ? formatNumber(converted)
                                                            : "—"}
                                                    </TableCell>
                                                    <TableCell>{unit.system}</TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            appearance="tint"
                                                            color={rarityColor(unit.rarity)}
                                                        >
                                                            {t(`tools.rarity.${unit.rarity}`)}
                                                        </Badge>{" "}
                                                        {unit.era}
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </Card>
                ) : null}

                {section === "algebra" ? (
                    <>
                        <Card className="tool-card" aria-labelledby="tool-triangle">
                            <Subtitle2 as="h2" className="tool-card__title" id="tool-triangle">
                                {t("tools.triangle.title")}
                            </Subtitle2>
                            <div className="tool-card__body">
                                <div className="tool-input-grid tool-input-grid--3">
                                    {TRIANGLE_FIELDS.map((field) => (
                                        <Field
                                            key={field.key}
                                            label={t(field.labelKey)}
                                            className="tool-field"
                                        >
                                            <Input
                                                inputMode="decimal"
                                                value={triangleValues[field.key]}
                                                onChange={(_, data) =>
                                                    setTriangleValue(field.key, data.value)
                                                }
                                            />
                                        </Field>
                                    ))}
                                </div>
                                <div className="tool-actions">
                                    <Button appearance="primary" onClick={solveTriangle}>
                                        {t("tools.common.solve")}
                                    </Button>
                                </div>
                                <div className="tool-output" aria-live="polite">
                                    {triangleError ? (
                                        <MessageBar intent="error" role="alert">
                                            <MessageBarBody>{triangleError}</MessageBarBody>
                                        </MessageBar>
                                    ) : null}
                                    {triangleSolution ? (
                                        <>
                                            <p className="tool-result">
                                                <span>
                                                    {t("tools.triangle.sides", {
                                                        a: formatNumber(triangleSolution.sideA),
                                                        b: formatNumber(triangleSolution.sideB),
                                                        c: formatNumber(triangleSolution.sideC),
                                                    })}
                                                </span>
                                                <span>
                                                    {t("tools.triangle.angles", {
                                                        a: formatNumber(triangleSolution.angleA),
                                                        b: formatNumber(triangleSolution.angleB),
                                                        c: formatNumber(triangleSolution.angleC),
                                                    })}
                                                </span>
                                                <span>
                                                    {t("tools.triangle.area", {
                                                        area: formatNumber(triangleSolution.area),
                                                    })}
                                                </span>
                                            </p>
                                            {triangleSolution.alternate ? (
                                                <div className="tool-alternate">
                                                    <p className="tool-result">
                                                        <span>
                                                            {t("tools.triangle.sides", {
                                                                a: formatNumber(
                                                                    triangleSolution.alternate
                                                                        .sideA,
                                                                ),
                                                                b: formatNumber(
                                                                    triangleSolution.alternate
                                                                        .sideB,
                                                                ),
                                                                c: formatNumber(
                                                                    triangleSolution.alternate
                                                                        .sideC,
                                                                ),
                                                            })}
                                                        </span>
                                                        <span>
                                                            {t("tools.triangle.angles", {
                                                                a: formatNumber(
                                                                    triangleSolution.alternate
                                                                        .angleA,
                                                                ),
                                                                b: formatNumber(
                                                                    triangleSolution.alternate
                                                                        .angleB,
                                                                ),
                                                                c: formatNumber(
                                                                    triangleSolution.alternate
                                                                        .angleC,
                                                                ),
                                                            })}
                                                        </span>
                                                        <span>
                                                            {t("tools.triangle.area", {
                                                                area: formatNumber(
                                                                    triangleSolution.alternate.area,
                                                                ),
                                                            })}
                                                        </span>
                                                    </p>
                                                    <Steps
                                                        steps={triangleSolution.alternate.steps}
                                                    />
                                                </div>
                                            ) : null}
                                            <Steps steps={triangleSolution.steps} />
                                        </>
                                    ) : null}
                                </div>
                            </div>
                        </Card>

                        <Card className="tool-card" aria-labelledby="tool-system">
                            <Subtitle2 as="h2" className="tool-card__title" id="tool-system">
                                {t("tools.system.title")}
                            </Subtitle2>
                            <div className="tool-card__body">
                                <Field label={t("tools.system.size")} className="tool-field">
                                    <Dropdown
                                        selectedOptions={[String(systemSize)]}
                                        value={`${systemSize}×${systemSize}`}
                                        onOptionSelect={(_, data) => {
                                            const size = Number(data.optionValue);
                                            if (size === 2 || size === 3 || size === 4)
                                                changeSystemSize(size);
                                        }}
                                    >
                                        {SYSTEM_SIZES.map((size) => (
                                            <Option key={size} value={String(size)}>
                                                {`${size}×${size}`}
                                            </Option>
                                        ))}
                                    </Dropdown>
                                </Field>
                                <div className="tool-system">
                                    {systemCoeffs.map((row, r) => (
                                        <div
                                            key={r}
                                            className="tool-system-row"
                                            style={{
                                                gridTemplateColumns: `repeat(${systemSize}, minmax(0, 1fr)) auto minmax(0, 1fr)`,
                                            }}
                                        >
                                            {row.map((cell, c) => (
                                                <Input
                                                    key={c}
                                                    aria-label={t("tools.system.coefficient", {
                                                        row: String(r + 1),
                                                        column: String(c + 1),
                                                    })}
                                                    inputMode="decimal"
                                                    value={cell}
                                                    onChange={(_, data) =>
                                                        updateSystemCoeff(r, c, data.value)
                                                    }
                                                />
                                            ))}
                                            <span className="tool-system-row__equals">=</span>
                                            <Input
                                                aria-label={t("tools.system.constant", {
                                                    index: String(r + 1),
                                                })}
                                                inputMode="decimal"
                                                value={systemConstants[r] ?? ""}
                                                onChange={(_, data) =>
                                                    updateSystemConstant(r, data.value)
                                                }
                                            />
                                        </div>
                                    ))}
                                </div>
                                <div className="tool-actions">
                                    <Button appearance="primary" onClick={solveSystem}>
                                        {t("tools.common.solve")}
                                    </Button>
                                </div>
                                <div className="tool-output" aria-live="polite">
                                    {systemError ? (
                                        <MessageBar intent="error" role="alert">
                                            <MessageBarBody>{systemError}</MessageBarBody>
                                        </MessageBar>
                                    ) : null}
                                    {systemSolution ? (
                                        <>
                                            {noSystemValues ? (
                                                <Text className="tool-note">{systemMessage}</Text>
                                            ) : (
                                                <p className="tool-result">
                                                    {Object.entries(systemSolution.values)
                                                        .map(
                                                            ([name, value]) =>
                                                                `${name} = ${formatNumber(value)}`,
                                                        )
                                                        .join(", ")}
                                                </p>
                                            )}
                                            <Steps steps={systemSolution.steps} />
                                        </>
                                    ) : null}
                                </div>
                            </div>
                        </Card>

                        <Card className="tool-card" aria-labelledby="tool-stats">
                            <Subtitle2 as="h2" className="tool-card__title" id="tool-stats">
                                {t("tools.stats.title")}
                            </Subtitle2>
                            <div className="tool-card__body">
                                <Field label={t("tools.stats.numbers")} className="tool-field">
                                    <Input
                                        placeholder={t("tools.stats.numbersPlaceholder")}
                                        value={statsList}
                                        onChange={(_, data) => {
                                            setStatsList(data.value);
                                            setStatsResult(null);
                                            setStatsError("");
                                        }}
                                    />
                                </Field>
                                <Field label={t("tools.operation")} className="tool-field">
                                    <Dropdown
                                        selectedOptions={[statsOp]}
                                        value={t(`tools.stat.${statsOp}`)}
                                        onOptionSelect={(_, data) => {
                                            const next = STAT_OPS.find(
                                                (op) => op === data.optionValue,
                                            );
                                            if (next) {
                                                setStatsOp(next);
                                                setStatsResult(null);
                                                setStatsError("");
                                            }
                                        }}
                                    >
                                        {STAT_OPS.map((op) => (
                                            <Option key={op} value={op}>
                                                {t(`tools.stat.${op}`)}
                                            </Option>
                                        ))}
                                    </Dropdown>
                                </Field>
                                <div className="tool-actions">
                                    <Button appearance="primary" onClick={solveStats}>
                                        {t("tools.common.calculate")}
                                    </Button>
                                </div>
                                <div className="tool-output" aria-live="polite">
                                    {statsError ? (
                                        <MessageBar intent="error" role="alert">
                                            <MessageBarBody>{statsError}</MessageBarBody>
                                        </MessageBar>
                                    ) : null}
                                    {statsResult ? (
                                        <>
                                            <p className="tool-result">{statsResult.resultLatex}</p>
                                            <StepList steps={statsResult.steps} />
                                        </>
                                    ) : null}
                                </div>
                            </div>
                        </Card>
                    </>
                ) : null}

                {section === "matrix" ? (
                    <Card className="tool-card" aria-labelledby="tool-matrix">
                        <Subtitle2 as="h2" className="tool-card__title" id="tool-matrix">
                            {t("tools.matrix.title")}
                        </Subtitle2>
                        <div className="tool-card__body">
                            <div className="tool-row">
                                <Field label={t("tools.system.size")} className="tool-field">
                                    <Dropdown
                                        selectedOptions={[String(matrixSize)]}
                                        value={`${matrixSize}×${matrixSize}`}
                                        onOptionSelect={(_, data) => {
                                            const size = Number(data.optionValue);
                                            if (size === 2 || size === 3) changeMatrixSize(size);
                                        }}
                                    >
                                        <Option value="2">2×2</Option>
                                        <Option value="3">3×3</Option>
                                    </Dropdown>
                                </Field>
                                <Field label={t("tools.operation")} className="tool-field">
                                    <Dropdown
                                        selectedOptions={[matrixOp]}
                                        value={t(matrixOperation.labelKey)}
                                        onOptionSelect={(_, data) => {
                                            const next = MATRIX_OPS.find(
                                                (op) => op.value === data.optionValue,
                                            );
                                            if (next) {
                                                setMatrixOp(next.value);
                                                setMatrixOutput(null);
                                                setMatrixError("");
                                            }
                                        }}
                                    >
                                        {MATRIX_OPS.map((op) => (
                                            <Option key={op.value} value={op.value}>
                                                {t(op.labelKey)}
                                            </Option>
                                        ))}
                                    </Dropdown>
                                </Field>
                            </div>
                            <Text as="p" className="tool-label">
                                {t("tools.matrix.matrixA")}
                            </Text>
                            <MatrixInputs
                                name="A"
                                size={matrixSize}
                                values={matrixA}
                                onChange={(row, col, value) =>
                                    updateMatrixCell("a", row, col, value)
                                }
                            />
                            {usesMatrixB ? (
                                <>
                                    <Text as="p" className="tool-label">
                                        {t("tools.matrix.matrixB")}
                                    </Text>
                                    <MatrixInputs
                                        name="B"
                                        size={matrixSize}
                                        values={matrixB}
                                        onChange={(row, col, value) =>
                                            updateMatrixCell("b", row, col, value)
                                        }
                                    />
                                </>
                            ) : null}
                            <div className="tool-actions">
                                <Button appearance="primary" onClick={calculateMatrix}>
                                    {t("tools.common.calculate")}
                                </Button>
                            </div>
                            <div className="tool-output" aria-live="polite">
                                {matrixError ? (
                                    <MessageBar intent="error" role="alert">
                                        <MessageBarBody>{matrixError}</MessageBarBody>
                                    </MessageBar>
                                ) : null}
                                {matrixOutput ? (
                                    matrixOutput.kind === "number" ? (
                                        <p className="tool-result">
                                            {t("tools.matrix.determinantResult", {
                                                value: formatNumber(matrixOutput.value),
                                            })}
                                        </p>
                                    ) : matrixOutput.kind === "numbers" ? (
                                        <p className="tool-result">
                                            {t("tools.matrix.eigenvalueResult", {
                                                values: matrixOutput.value
                                                    .map(formatNumber)
                                                    .join(", "),
                                            })}
                                        </p>
                                    ) : (
                                        <div
                                            className="tool-result-matrix"
                                            style={{
                                                gridTemplateColumns: `repeat(${matrixOutput.value.length}, minmax(0, 1fr))`,
                                            }}
                                        >
                                            {matrixOutput.value.flatMap((row, r) =>
                                                row.map((cell, c) => (
                                                    <span
                                                        key={`${r}-${c}`}
                                                        className="tool-result-matrix__cell"
                                                    >
                                                        {formatNumber(cell)}
                                                    </span>
                                                )),
                                            )}
                                        </div>
                                    )
                                ) : null}
                            </div>
                        </div>
                    </Card>
                ) : null}

                {section === "algebra" ? (
                    <Card className="tool-card" aria-labelledby="tool-rearrange">
                        <Subtitle2 as="h2" className="tool-card__title" id="tool-rearrange">
                            {t("tools.rearrange.title")}
                        </Subtitle2>
                        <div className="tool-card__body">
                            <Field label={t("tools.rearrange.equation")} className="tool-field">
                                <Input
                                    placeholder={t("tools.rearrange.equationPlaceholder")}
                                    value={equation}
                                    onChange={(_, data) => {
                                        setEquation(data.value);
                                        setRearranged(null);
                                    }}
                                />
                            </Field>
                            <Field label={t("tools.rearrange.variable")} className="tool-field">
                                <Input
                                    placeholder={t("tools.rearrange.variablePlaceholder")}
                                    value={variable}
                                    onChange={(_, data) => {
                                        setVariable(data.value);
                                        setRearranged(null);
                                    }}
                                />
                            </Field>
                            <div className="tool-actions">
                                <Button appearance="primary" onClick={solveEquation}>
                                    {t("tools.common.solve")}
                                </Button>
                            </div>
                            <div className="tool-output" aria-live="polite">
                                {rearranged?.error ? (
                                    <MessageBar intent="error" role="alert">
                                        <MessageBarBody>{rearranged.error}</MessageBarBody>
                                    </MessageBar>
                                ) : null}
                                {rearranged && !rearranged.error ? (
                                    <p className="tool-result">{rearranged.result}</p>
                                ) : null}
                                {rearranged ? <Steps steps={rearranged.steps} /> : null}
                            </div>
                        </div>
                    </Card>
                ) : null}

                {section === "geometry" ? (
                    <ParameterToolCard
                        title={t("tools.geometry.title")}
                        id="geometry"
                        operations={GEOMETRY_OPS}
                        compute={computeGeometry}
                    />
                ) : null}

                {section === "number-theory" ? (
                    <ParameterToolCard
                        title={t("tools.nt.title")}
                        id="number-theory"
                        operations={NUMBER_THEORY_OPS}
                        compute={computeNumberTheory}
                    />
                ) : null}

                {section === "distributions" ? (
                    <ParameterToolCard
                        title={t("tools.dist.title")}
                        id="distributions"
                        operations={DISTRIBUTION_OPS}
                        compute={computeDistribution}
                    />
                ) : null}

                {section === "finance" ? (
                    <ParameterToolCard
                        title={t("tools.finance.title")}
                        id="finance"
                        operations={FINANCE_OPS}
                        compute={computeFinance}
                    />
                ) : null}
            </div>
        </div>
    );
}
