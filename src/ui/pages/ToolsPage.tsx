import { useState } from "react";
import { ArrowSwapRegular } from "@fluentui/react-icons";
import { Button, Checkbox, Dropdown, Field, Input, Option } from "@fluentui/react-components";
import { PageHeader } from "../components/PageHeader.js";
import { StepList } from "../components/StepList.js";
import {
    UNIT_CATEGORIES,
    UnitConverter,
    convertMany,
    matchesUnitQuery,
} from "../../tools/UnitConverter.js";
import { TriangleSolver } from "../../tools/TriangleSolver.js";
import { SystemSolver } from "../../tools/SystemSolver.js";
import { MatrixCalculator } from "../../tools/MatrixCalculator.js";
import { EquationRearranger } from "../../tools/EquationRearranger.js";
import type { RearrangeResult } from "../../tools/EquationRearranger.js";
import { StatisticsSolver } from "../../engine/solvers/StatisticsSolver.js";
import type {
    SolverResult,
    SystemSolution,
    TriangleInput,
    TriangleSolution,
} from "../../types/index.js";
import "../styles/tools.css";

const unitConverter = new UnitConverter();
const triangleSolver = new TriangleSolver();
const systemSolver = new SystemSolver();
const matrixCalculator = new MatrixCalculator();
const statisticsSolver = new StatisticsSolver();
const equationRearranger = new EquationRearranger();

const UNITS_VISIBLE_KEY = "kalveriel-units-visible";
const UNITS_FILTERS_KEY = "kalveriel-units-filters";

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

const TRIANGLE_FIELDS: { key: keyof TriangleInput; label: string }[] = [
    { key: "sideA", label: "Side a" },
    { key: "sideB", label: "Side b" },
    { key: "sideC", label: "Side c" },
    { key: "angleA", label: "Angle A (°)" },
    { key: "angleB", label: "Angle B (°)" },
    { key: "angleC", label: "Angle C (°)" },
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
    { value: "add", label: "Add (A + B)" },
    { value: "multiply", label: "Multiply (A × B)" },
    { value: "determinant", label: "Determinant (A)" },
    { value: "inverse", label: "Inverse (A)" },
] as const;

type MatrixOp = (typeof MATRIX_OPS)[number]["value"];

type MatrixOutput = { kind: "number"; value: number } | { kind: "matrix"; value: number[][] };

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

function statLabel(op: StatOp): string {
    return op.charAt(0).toUpperCase() + op.slice(1);
}

function Steps({ steps }: { steps: string[] }): React.ReactElement | null {
    if (steps.length === 0) return null;
    return (
        <ol className="tool-steps">
            {steps.map((step, index) => (
                <li key={`${index}-${step}`}>
                    <code>{step}</code>
                </li>
            ))}
        </ol>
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
    return (
        <div
            className="tool-matrix"
            role="group"
            aria-label={`Matrix ${name}`}
            style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        >
            {values.map((row, r) =>
                row.map((cell, c) => (
                    <Input
                        key={`${r}-${c}`}
                        className="tool-matrix__cell"
                        aria-label={`Matrix ${name} row ${r + 1} column ${c + 1}`}
                        inputMode="decimal"
                        value={cell}
                        onChange={(_, data) => onChange(r, c, data.value)}
                    />
                )),
            )}
        </div>
    );
}

export function ToolsPage(): React.ReactElement {
    const [unitCategoryName, setUnitCategoryName] = useState(UNIT_CATEGORIES[0]!.name);
    const [fromUnit, setFromUnit] = useState(UNIT_CATEGORIES[0]!.units[0]!.id);
    const [toUnit, setToUnit] = useState(UNIT_CATEGORIES[0]!.units[1]!.id);
    const [unitValue, setUnitValue] = useState("1");
    const [unitQuery, setUnitQuery] = useState("");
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
    const fromUnitName = fromUnitDef.name;
    const toUnitName = toUnitDef.name;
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
                setTriangleError(`Enter a number for ${field.label.toLowerCase()}.`);
                return;
            }
            input[field.key] = value;
        }
        if (Object.keys(input).length === 0) {
            setTriangleError("Enter at least three values, including one side.");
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
    };

    const updateSystemCoeff = (row: number, col: number, value: string): void => {
        setSystemCoeffs((prev) =>
            prev.map((cells, r) =>
                r === row ? cells.map((cell, c) => (c === col ? value : cell)) : cells,
            ),
        );
    };

    const updateSystemConstant = (index: number, value: string): void => {
        setSystemConstants((prev) => prev.map((cell, i) => (i === index ? value : cell)));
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
                    setSystemError(`Enter a number for coefficient row ${r + 1}, column ${c + 1}.`);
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
                setSystemError(`Enter a number for constant ${i + 1}.`);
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
            setStatsError("Enter a list of numbers.");
            return;
        }
        const values = list
            .split(/[,\s]+/)
            .filter(Boolean)
            .map((part) => Number(part));
        if (values.length === 0 || values.some((value) => !Number.isFinite(value))) {
            setStatsError("Use comma or space separated numbers.");
            return;
        }
        const result = statisticsSolver.solve(`${statsOp}(${list})`);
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
            setMatrixError("Enter numbers in every cell of matrix A.");
            return;
        }
        const usesB = matrixOp === "add" || matrixOp === "multiply";
        const b = usesB ? parseMatrix(matrixB) : a;
        if (!b) {
            setMatrixError("Enter numbers in every cell of matrix B.");
            return;
        }
        try {
            if (matrixOp === "determinant") {
                setMatrixOutput({ kind: "number", value: matrixCalculator.determinant(a) });
            } else if (matrixOp === "inverse") {
                setMatrixOutput({ kind: "matrix", value: matrixCalculator.inverse(a) });
            } else if (matrixOp === "add") {
                setMatrixOutput({ kind: "matrix", value: matrixCalculator.add(a, b) });
            } else {
                setMatrixOutput({ kind: "matrix", value: matrixCalculator.multiply(a, b) });
            }
        } catch (error) {
            setMatrixError(
                error instanceof Error ? error.message : "Could not compute the matrix.",
            );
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
          "No unique solution.")
        : "";

    return (
        <div className="page">
            <PageHeader title="Tools" subtitle="Converters and calculators." />
            <div className="tools-grid">
                <section className="tool-card" aria-labelledby="tool-units">
                    <h2 className="tool-card__title" id="tool-units">
                        Unit converter
                    </h2>
                    <div className="tool-card__body">
                        <Field label="Category" className="tool-field">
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
                        <Field label="Search units" className="tool-field">
                            <Input
                                placeholder="Name, alias or symbol"
                                value={unitQuery}
                                onChange={(_, data) => setUnitQuery(data.value)}
                            />
                        </Field>
                        <div className="unit-filters" role="group" aria-label="Rarity filters">
                            <Checkbox
                                label="Archaic"
                                checked={rarityFilters.archaic}
                                onChange={() => toggleRarity("archaic")}
                            />
                            <Checkbox
                                label="Exotic"
                                checked={rarityFilters.exotic}
                                onChange={() => toggleRarity("exotic")}
                            />
                            <span className="tool-note">
                                {listedUnits.length} of {unitCategory.units.length} units
                            </span>
                        </div>
                        <div className="tool-row">
                            <Field label="From" className="tool-field">
                                <Dropdown
                                    selectedOptions={[fromUnit]}
                                    value={`${fromUnitName} (${fromUnitSymbol})`}
                                    onOptionSelect={(_, data) =>
                                        setFromUnit(data.optionValue ?? fromUnit)
                                    }
                                >
                                    {unitCategory.units.map((unit) => (
                                        <Option key={unit.id} value={unit.id}>
                                            {`${unit.name} (${unit.symbol})`}
                                        </Option>
                                    ))}
                                </Dropdown>
                            </Field>
                            <Button
                                appearance="subtle"
                                className="tool-swap"
                                icon={<ArrowSwapRegular />}
                                aria-label="Swap units"
                                onClick={swapUnits}
                            />
                            <Field label="To" className="tool-field">
                                <Dropdown
                                    selectedOptions={[toUnit]}
                                    value={`${toUnitName} (${toUnitSymbol})`}
                                    onOptionSelect={(_, data) =>
                                        setToUnit(data.optionValue ?? toUnit)
                                    }
                                >
                                    {unitCategory.units.map((unit) => (
                                        <Option key={unit.id} value={unit.id}>
                                            {`${unit.name} (${unit.symbol})`}
                                        </Option>
                                    ))}
                                </Dropdown>
                            </Field>
                        </div>
                        <Field label="Value" className="tool-field">
                            <Input
                                inputMode="decimal"
                                value={unitValue}
                                onChange={(_, data) => setUnitValue(data.value)}
                            />
                        </Field>
                        <p className="tool-result" aria-live="polite">
                            {unitNumber !== null && !Number.isFinite(unitNumber)
                                ? "Enter a number."
                                : unitConverted !== null && unitNumber !== null
                                  ? `${formatNumber(unitNumber)} ${fromUnitSymbol} = ${formatNumber(unitConverted)} ${toUnitSymbol}`
                                  : "Enter a value to convert."}
                        </p>
                        <div className="unit-table-wrap">
                            <table className="unit-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Unit</th>
                                        <th scope="col">Value</th>
                                        <th scope="col">System</th>
                                        <th scope="col">Era</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {listedUnits.map((unit) => {
                                        const visible = !hiddenUnits.has(unit.id);
                                        const converted = unitConversionMap.get(unit.id);
                                        return (
                                            <tr
                                                key={unit.id}
                                                className={
                                                    visible
                                                        ? "unit-table__row"
                                                        : "unit-table__row is-hidden"
                                                }
                                            >
                                                <td>
                                                    <Checkbox
                                                        checked={visible}
                                                        onChange={() =>
                                                            toggleUnitVisibility(unit.id)
                                                        }
                                                        label={`${unit.name} (${unit.symbol})`}
                                                    />
                                                </td>
                                                <td className="unit-table__value">
                                                    {visible && converted !== undefined
                                                        ? formatNumber(converted)
                                                        : "—"}
                                                </td>
                                                <td>{unit.system}</td>
                                                <td>
                                                    <span
                                                        className={`unit-rarity unit-rarity--${unit.rarity}`}
                                                    >
                                                        {unit.rarity}
                                                    </span>{" "}
                                                    {unit.era}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                <section className="tool-card" aria-labelledby="tool-triangle">
                    <h2 className="tool-card__title" id="tool-triangle">
                        Triangle solver
                    </h2>
                    <div className="tool-card__body">
                        <div className="tool-input-grid tool-input-grid--3">
                            {TRIANGLE_FIELDS.map((field) => (
                                <Field key={field.key} label={field.label} className="tool-field">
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
                                Solve
                            </Button>
                        </div>
                        <div className="tool-output" aria-live="polite">
                            {triangleError ? (
                                <p className="tool-error" role="alert">
                                    {triangleError}
                                </p>
                            ) : null}
                            {triangleSolution ? (
                                <>
                                    <p className="tool-result">
                                        <span>
                                            a = {formatNumber(triangleSolution.sideA)}, b ={" "}
                                            {formatNumber(triangleSolution.sideB)}, c ={" "}
                                            {formatNumber(triangleSolution.sideC)}
                                        </span>
                                        <span>
                                            A = {formatNumber(triangleSolution.angleA)}°, B ={" "}
                                            {formatNumber(triangleSolution.angleB)}°, C ={" "}
                                            {formatNumber(triangleSolution.angleC)}°
                                        </span>
                                        <span>Area = {formatNumber(triangleSolution.area)}</span>
                                    </p>
                                    {triangleSolution.alternate ? (
                                        <div className="tool-alternate">
                                            <p className="tool-result">
                                                <span>
                                                    a ={" "}
                                                    {formatNumber(triangleSolution.alternate.sideA)}
                                                    , b ={" "}
                                                    {formatNumber(triangleSolution.alternate.sideB)}
                                                    , c ={" "}
                                                    {formatNumber(triangleSolution.alternate.sideC)}
                                                </span>
                                                <span>
                                                    A ={" "}
                                                    {formatNumber(
                                                        triangleSolution.alternate.angleA,
                                                    )}
                                                    °, B ={" "}
                                                    {formatNumber(
                                                        triangleSolution.alternate.angleB,
                                                    )}
                                                    °, C ={" "}
                                                    {formatNumber(
                                                        triangleSolution.alternate.angleC,
                                                    )}
                                                    °
                                                </span>
                                                <span>
                                                    Area ={" "}
                                                    {formatNumber(triangleSolution.alternate.area)}
                                                </span>
                                            </p>
                                            <Steps steps={triangleSolution.alternate.steps} />
                                        </div>
                                    ) : null}
                                    <Steps steps={triangleSolution.steps} />
                                </>
                            ) : null}
                        </div>
                    </div>
                </section>

                <section className="tool-card" aria-labelledby="tool-system">
                    <h2 className="tool-card__title" id="tool-system">
                        System solver
                    </h2>
                    <div className="tool-card__body">
                        <Field label="Size" className="tool-field">
                            <Dropdown
                                selectedOptions={[String(systemSize)]}
                                value={`${systemSize}x${systemSize}`}
                                onOptionSelect={(_, data) => {
                                    const size = Number(data.optionValue);
                                    if (size === 2 || size === 3 || size === 4)
                                        changeSystemSize(size);
                                }}
                            >
                                {SYSTEM_SIZES.map((size) => (
                                    <Option key={size} value={String(size)}>
                                        {`${size}x${size}`}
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
                                            aria-label={`Coefficient row ${r + 1} column ${c + 1}`}
                                            inputMode="decimal"
                                            value={cell}
                                            onChange={(_, data) =>
                                                updateSystemCoeff(r, c, data.value)
                                            }
                                        />
                                    ))}
                                    <span className="tool-system-row__equals">=</span>
                                    <Input
                                        aria-label={`Constant ${r + 1}`}
                                        inputMode="decimal"
                                        value={systemConstants[r] ?? ""}
                                        onChange={(_, data) => updateSystemConstant(r, data.value)}
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="tool-actions">
                            <Button appearance="primary" onClick={solveSystem}>
                                Solve
                            </Button>
                        </div>
                        <div className="tool-output" aria-live="polite">
                            {systemError ? (
                                <p className="tool-error" role="alert">
                                    {systemError}
                                </p>
                            ) : null}
                            {systemSolution ? (
                                <>
                                    {noSystemValues ? (
                                        <p className="tool-note">{systemMessage}</p>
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
                </section>

                <section className="tool-card" aria-labelledby="tool-stats">
                    <h2 className="tool-card__title" id="tool-stats">
                        Statistics calculator
                    </h2>
                    <div className="tool-card__body">
                        <Field label="Numbers" className="tool-field">
                            <Input
                                placeholder="e.g. 3, 8, 8, 12"
                                value={statsList}
                                onChange={(_, data) => setStatsList(data.value)}
                            />
                        </Field>
                        <Field label="Operation" className="tool-field">
                            <Dropdown
                                selectedOptions={[statsOp]}
                                value={statLabel(statsOp)}
                                onOptionSelect={(_, data) => {
                                    const next = STAT_OPS.find((op) => op === data.optionValue);
                                    if (next) setStatsOp(next);
                                }}
                            >
                                {STAT_OPS.map((op) => (
                                    <Option key={op} value={op}>
                                        {statLabel(op)}
                                    </Option>
                                ))}
                            </Dropdown>
                        </Field>
                        <div className="tool-actions">
                            <Button appearance="primary" onClick={solveStats}>
                                Calculate
                            </Button>
                        </div>
                        <div className="tool-output" aria-live="polite">
                            {statsError ? (
                                <p className="tool-error" role="alert">
                                    {statsError}
                                </p>
                            ) : null}
                            {statsResult ? (
                                <>
                                    <p className="tool-result">{statsResult.resultLatex}</p>
                                    <StepList steps={statsResult.steps} />
                                </>
                            ) : null}
                        </div>
                    </div>
                </section>

                <section className="tool-card" aria-labelledby="tool-matrix">
                    <h2 className="tool-card__title" id="tool-matrix">
                        Matrix calculator
                    </h2>
                    <div className="tool-card__body">
                        <div className="tool-row">
                            <Field label="Size" className="tool-field">
                                <Dropdown
                                    selectedOptions={[String(matrixSize)]}
                                    value={`${matrixSize}x${matrixSize}`}
                                    onOptionSelect={(_, data) => {
                                        const size = Number(data.optionValue);
                                        if (size === 2 || size === 3) changeMatrixSize(size);
                                    }}
                                >
                                    <Option value="2">2x2</Option>
                                    <Option value="3">3x3</Option>
                                </Dropdown>
                            </Field>
                            <Field label="Operation" className="tool-field">
                                <Dropdown
                                    selectedOptions={[matrixOp]}
                                    value={matrixOperation.label}
                                    onOptionSelect={(_, data) => {
                                        const next = MATRIX_OPS.find(
                                            (op) => op.value === data.optionValue,
                                        );
                                        if (next) setMatrixOp(next.value);
                                    }}
                                >
                                    {MATRIX_OPS.map((op) => (
                                        <Option key={op.value} value={op.value}>
                                            {op.label}
                                        </Option>
                                    ))}
                                </Dropdown>
                            </Field>
                        </div>
                        <p className="tool-label">Matrix A</p>
                        <MatrixInputs
                            name="A"
                            size={matrixSize}
                            values={matrixA}
                            onChange={(row, col, value) => updateMatrixCell("a", row, col, value)}
                        />
                        {usesMatrixB ? (
                            <>
                                <p className="tool-label">Matrix B</p>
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
                                Calculate
                            </Button>
                        </div>
                        <div className="tool-output" aria-live="polite">
                            {matrixError ? (
                                <p className="tool-error" role="alert">
                                    {matrixError}
                                </p>
                            ) : null}
                            {matrixOutput ? (
                                matrixOutput.kind === "number" ? (
                                    <p className="tool-result">
                                        Determinant = {formatNumber(matrixOutput.value)}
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
                </section>

                <section className="tool-card" aria-labelledby="tool-rearrange">
                    <h2 className="tool-card__title" id="tool-rearrange">
                        Equation rearranger
                    </h2>
                    <div className="tool-card__body">
                        <Field label="Equation" className="tool-field">
                            <Input
                                placeholder="e.g. 2x + 3y = 6"
                                value={equation}
                                onChange={(_, data) => setEquation(data.value)}
                            />
                        </Field>
                        <Field label="Variable" className="tool-field">
                            <Input
                                placeholder="e.g. y"
                                value={variable}
                                onChange={(_, data) => setVariable(data.value)}
                            />
                        </Field>
                        <div className="tool-actions">
                            <Button appearance="primary" onClick={solveEquation}>
                                Solve
                            </Button>
                        </div>
                        <div className="tool-output" aria-live="polite">
                            {rearranged?.error ? (
                                <p className="tool-error" role="alert">
                                    {rearranged.error}
                                </p>
                            ) : null}
                            {rearranged && !rearranged.error ? (
                                <p className="tool-result">{rearranged.result}</p>
                            ) : null}
                            {rearranged ? <Steps steps={rearranged.steps} /> : null}
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
