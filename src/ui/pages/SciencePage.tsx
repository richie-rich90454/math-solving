import { useState } from "react";
import {
    Button,
    Caption1,
    Card,
    Field,
    Input,
    List,
    ListItem,
    MessageBar,
    MessageBarBody,
    Subtitle2,
    Tab,
    TabList,
    Text,
} from "@fluentui/react-components";
import { PageHeader } from "../components/PageHeader.js";
import {
    CONSTANTS,
    CONSTANT_DOMAINS,
    ELEMENTS,
    computeMolarMass,
    empiricalFormula,
    idealGas,
    matchesConstantQuery,
    matchesElementQuery,
    percentComposition,
    phFromHydrogen,
    phFromPoh,
    pohFromHydroxide,
    solveDilution,
} from "../../science/index.js";
import type {
    ChemicalElement,
    DilutionResult,
    ElementShare,
    EmpiricalFormulaResult,
    IdealGasState,
    MolarMassResult,
} from "../../science/index.js";
import "../styles/science.css";

const TAB_VALUES = ["elements", "molar", "constants", "chemistry"] as const;
type ScienceTab = (typeof TAB_VALUES)[number];

function formatNumber(value: number): string {
    if (!Number.isFinite(value)) return "not a number";
    if (value !== 0 && (Math.abs(value) >= 1e7 || Math.abs(value) < 1e-4)) {
        return value.toExponential(4);
    }
    return parseFloat(value.toPrecision(6)).toString();
}

function formatConstant(value: number): string {
    if (value !== 0 && (Math.abs(value) < 1e-3 || Math.abs(value) >= 1e7)) {
        return value.toExponential(6).replace(/\.?0+e/, "e");
    }
    return value.toLocaleString("en-US", { maximumSignificantDigits: 10 });
}

function message(caught: unknown): string {
    return caught instanceof Error ? caught.message : "Could not compute the result.";
}

function parseOptionalNumber(text: string, label: string): number | undefined {
    if (text.trim() === "") return undefined;
    const value = Number(text);
    if (!Number.isFinite(value)) throw new Error(`Enter a number for ${label}.`);
    return value;
}

function capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function categorySlug(element: ChemicalElement): string {
    return element.category.toLowerCase().replace(/\s+/g, "-");
}

function tablePlacement(element: ChemicalElement): { column: number; row: number } {
    if (element.number >= 57 && element.number <= 71) {
        return { column: element.number - 57 + 3, row: 8 };
    }
    if (element.number >= 89 && element.number <= 103) {
        return { column: element.number - 89 + 3, row: 9 };
    }
    return { column: element.group, row: element.period };
}

function ElementsTab(): React.ReactElement {
    const [query, setQuery] = useState("");
    const [selected, setSelected] = useState<ChemicalElement | null>(null);
    const matches = ELEMENTS.filter((element) => matchesElementQuery(element, query));

    return (
        <div className="science-elements">
            <Field label="Search elements" className="science-field">
                <Input
                    value={query}
                    placeholder="Name, symbol, number or category"
                    onChange={(_, data) => setQuery(data.value)}
                />
            </Field>
            <Text as="p" className="science-count" aria-live="polite">
                {matches.length} of {ELEMENTS.length} elements
            </Text>
            <div className="science-table-wrap">
                <div className="science-table" role="group" aria-label="Periodic table">
                    <div
                        className="element-tile element-tile--placeholder"
                        style={{ gridColumn: 3, gridRow: 6 }}
                        aria-hidden="true"
                    >
                        57-71
                    </div>
                    <div
                        className="element-tile element-tile--placeholder"
                        style={{ gridColumn: 3, gridRow: 7 }}
                        aria-hidden="true"
                    >
                        89-103
                    </div>
                    {matches.map((element) => {
                        const placement = tablePlacement(element);
                        return (
                            <button
                                key={element.number}
                                type="button"
                                className={`element-tile element-tile--${categorySlug(element)}`}
                                style={{
                                    gridColumn: placement.column,
                                    gridRow: placement.row,
                                }}
                                aria-label={`${element.name}, ${element.symbol}, atomic number ${element.number}`}
                                aria-pressed={selected?.number === element.number}
                                onClick={() => setSelected(element)}
                            >
                                <span className="element-tile__number">{element.number}</span>
                                <span className="element-tile__symbol">{element.symbol}</span>
                                <span className="element-tile__name">{element.name}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
            <div aria-live="polite">
                {selected ? (
                    <ElementDetail element={selected} />
                ) : (
                    <Text as="p" className="science-hint">
                        Select an element to see its details.
                    </Text>
                )}
            </div>
        </div>
    );
}

function ElementDetail({ element }: { element: ChemicalElement }): React.ReactElement {
    const facts: Array<[string, string]> = [
        ["Atomic mass", `${element.atomicMass} u`],
        ["Category", element.category],
        ["Group", String(element.group)],
        ["Period", String(element.period)],
        ["Block", `${element.block}-block`],
        ["Electron configuration", element.electronConfiguration],
        ["Phase at room temperature", capitalize(element.phase)],
        [
            "Discovered",
            element.discovered === null ? "Known since antiquity" : String(element.discovered),
        ],
    ];

    return (
        <Card className="element-detail">
            <div className="element-detail__head">
                <span className="element-detail__symbol" aria-hidden="true">
                    {element.symbol}
                </span>
                <div>
                    <Subtitle2 as="h2">
                        {element.name} ({element.symbol})
                    </Subtitle2>
                    <Caption1>Atomic number {element.number}</Caption1>
                </div>
            </div>
            <dl className="element-detail__facts">
                {facts.map(([label, value]) => (
                    <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                    </div>
                ))}
            </dl>
        </Card>
    );
}

function MolarMassTab(): React.ReactElement {
    const [formula, setFormula] = useState("H2O");
    const [result, setResult] = useState<MolarMassResult | null>(null);
    const [error, setError] = useState("");

    const calculate = (): void => {
        setResult(null);
        setError("");
        try {
            setResult(computeMolarMass(formula));
        } catch (caught) {
            setError(message(caught));
        }
    };

    return (
        <Card className="science-card" aria-labelledby="science-molar">
            <Subtitle2 as="h2" id="science-molar">
                Molar mass
            </Subtitle2>
            <Text as="p" className="science-note">
                Use element symbols and parentheses for groups, such as Ca(OH)2.
            </Text>
            <Field label="Chemical formula" className="science-field">
                <Input
                    value={formula}
                    placeholder="e.g. C6H12O6"
                    onChange={(_, data) => {
                        setFormula(data.value);
                        setResult(null);
                        setError("");
                    }}
                />
            </Field>
            <div className="science-actions">
                <Button appearance="primary" onClick={calculate}>
                    Calculate
                </Button>
            </div>
            <div className="science-output" aria-live="polite">
                {error ? (
                    <MessageBar intent="error" role="alert">
                        <MessageBarBody>{error}</MessageBarBody>
                    </MessageBar>
                ) : null}
                {result ? (
                    <>
                        <p className="science-result">
                            {result.formula} = {formatNumber(result.molarMass)} g/mol
                        </p>
                        <List className="science-breakdown">
                            {result.components.map((component) => (
                                <ListItem key={component.symbol}>
                                    <span>
                                        {component.symbol} × {component.count}
                                    </span>
                                    <span>{formatNumber(component.mass)} g/mol</span>
                                </ListItem>
                            ))}
                        </List>
                    </>
                ) : null}
            </div>
        </Card>
    );
}

function ConstantsTab(): React.ReactElement {
    const [query, setQuery] = useState("");
    const groups = CONSTANT_DOMAINS.map((domain) => ({
        domain,
        items: CONSTANTS.filter(
            (constant) => constant.domain === domain && matchesConstantQuery(constant, query),
        ),
    })).filter((group) => group.items.length > 0);

    return (
        <div className="science-constants">
            <Field label="Search constants" className="science-field">
                <Input
                    value={query}
                    placeholder="Name, symbol, unit or domain"
                    onChange={(_, data) => setQuery(data.value)}
                />
            </Field>
            <Text as="p" className="science-count" aria-live="polite">
                {groups.reduce((total, group) => total + group.items.length, 0)} constants
            </Text>
            {groups.map((group) => (
                <Card
                    key={group.domain}
                    className="science-card constants-group"
                    aria-labelledby={`constants-${group.domain}`}
                >
                    <Subtitle2 as="h2" id={`constants-${group.domain}`}>
                        {group.domain}
                    </Subtitle2>
                    <List className="constants-list">
                        {group.items.map((constant) => (
                            <ListItem key={constant.id} className="constant-item">
                                <div className="constant-item__head">
                                    <span className="constant-item__symbol">{constant.symbol}</span>
                                    <span>{constant.name}</span>
                                </div>
                                <div className="constant-item__value">
                                    {formatConstant(constant.value)} {constant.unit}
                                </div>
                                <Caption1>
                                    {constant.uncertainty === 0
                                        ? "Exact value"
                                        : `Uncertainty ± ${formatConstant(constant.uncertainty)} ${constant.unit}`}
                                </Caption1>
                            </ListItem>
                        ))}
                    </List>
                </Card>
            ))}
            {groups.length === 0 ? (
                <Text as="p" className="science-hint">
                    No constants match that search.
                </Text>
            ) : null}
        </div>
    );
}

function NumberField({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
}): React.ReactElement {
    return (
        <Field label={label} className="science-field">
            <Input inputMode="decimal" value={value} onChange={(_, data) => onChange(data.value)} />
        </Field>
    );
}

function DilutionCard(): React.ReactElement {
    const [values, setValues] = useState({ c1: "", v1: "", c2: "", v2: "" });
    const [result, setResult] = useState<DilutionResult | null>(null);
    const [error, setError] = useState("");

    const update = (key: keyof typeof values, value: string): void => {
        setValues((prev) => ({ ...prev, [key]: value }));
        setResult(null);
        setError("");
    };

    const calculate = (): void => {
        setResult(null);
        setError("");
        try {
            setResult(
                solveDilution({
                    c1: parseOptionalNumber(values.c1, "C1"),
                    v1: parseOptionalNumber(values.v1, "V1"),
                    c2: parseOptionalNumber(values.c2, "C2"),
                    v2: parseOptionalNumber(values.v2, "V2"),
                }),
            );
        } catch (caught) {
            setError(message(caught));
        }
    };

    return (
        <Card className="science-card" aria-labelledby="science-dilution">
            <Subtitle2 as="h2" id="science-dilution">
                Dilution
            </Subtitle2>
            <Text as="p" className="science-note">
                C1·V1 = C2·V2. Leave one field empty to solve for it.
            </Text>
            <div className="science-grid">
                <NumberField
                    label="C1 (mol/L)"
                    value={values.c1}
                    onChange={(value) => update("c1", value)}
                />
                <NumberField
                    label="V1 (L)"
                    value={values.v1}
                    onChange={(value) => update("v1", value)}
                />
                <NumberField
                    label="C2 (mol/L)"
                    value={values.c2}
                    onChange={(value) => update("c2", value)}
                />
                <NumberField
                    label="V2 (L)"
                    value={values.v2}
                    onChange={(value) => update("v2", value)}
                />
            </div>
            <div className="science-actions">
                <Button appearance="primary" onClick={calculate}>
                    Calculate
                </Button>
            </div>
            <div className="science-output" aria-live="polite">
                {error ? (
                    <MessageBar intent="error" role="alert">
                        <MessageBarBody>{error}</MessageBarBody>
                    </MessageBar>
                ) : null}
                {result ? (
                    <p className="science-result">
                        C1 = {formatNumber(result.c1)}, V1 = {formatNumber(result.v1)}, C2 ={" "}
                        {formatNumber(result.c2)}, V2 = {formatNumber(result.v2)}
                    </p>
                ) : null}
            </div>
        </Card>
    );
}

function IdealGasCard(): React.ReactElement {
    const [values, setValues] = useState({ p: "", v: "", n: "", t: "" });
    const [result, setResult] = useState<IdealGasState | null>(null);
    const [error, setError] = useState("");

    const update = (key: keyof typeof values, value: string): void => {
        setValues((prev) => ({ ...prev, [key]: value }));
        setResult(null);
        setError("");
    };

    const calculate = (): void => {
        setResult(null);
        setError("");
        try {
            setResult(
                idealGas({
                    p: parseOptionalNumber(values.p, "pressure"),
                    v: parseOptionalNumber(values.v, "volume"),
                    n: parseOptionalNumber(values.n, "amount"),
                    t: parseOptionalNumber(values.t, "temperature"),
                }),
            );
        } catch (caught) {
            setError(message(caught));
        }
    };

    return (
        <Card className="science-card" aria-labelledby="science-ideal-gas">
            <Subtitle2 as="h2" id="science-ideal-gas">
                Ideal gas
            </Subtitle2>
            <Text as="p" className="science-note">
                p·V = n·R·T with kPa, L, mol and K. Leave one field empty to solve for it.
            </Text>
            <div className="science-grid">
                <NumberField
                    label="p (kPa)"
                    value={values.p}
                    onChange={(value) => update("p", value)}
                />
                <NumberField
                    label="V (L)"
                    value={values.v}
                    onChange={(value) => update("v", value)}
                />
                <NumberField
                    label="n (mol)"
                    value={values.n}
                    onChange={(value) => update("n", value)}
                />
                <NumberField
                    label="T (K)"
                    value={values.t}
                    onChange={(value) => update("t", value)}
                />
            </div>
            <div className="science-actions">
                <Button appearance="primary" onClick={calculate}>
                    Calculate
                </Button>
            </div>
            <div className="science-output" aria-live="polite">
                {error ? (
                    <MessageBar intent="error" role="alert">
                        <MessageBarBody>{error}</MessageBarBody>
                    </MessageBar>
                ) : null}
                {result ? (
                    <p className="science-result">
                        p = {formatNumber(result.p)} kPa, V = {formatNumber(result.v)} L, n ={" "}
                        {formatNumber(result.n)} mol, T = {formatNumber(result.t)} K
                    </p>
                ) : null}
            </div>
        </Card>
    );
}

function PhCard(): React.ReactElement {
    const [hydrogen, setHydrogen] = useState("");
    const [hydroxide, setHydroxide] = useState("");
    const [lines, setLines] = useState<string[]>([]);
    const [error, setError] = useState("");

    const calculate = (): void => {
        setLines([]);
        setError("");
        try {
            const h = parseOptionalNumber(hydrogen, "hydrogen ion concentration");
            const oh = parseOptionalNumber(hydroxide, "hydroxide ion concentration");
            if (h === undefined && oh === undefined) {
                throw new Error("Enter a hydrogen or hydroxide ion concentration.");
            }
            const next: string[] = [];
            if (h !== undefined) {
                const ph = phFromHydrogen(h);
                next.push(`pH = ${formatNumber(ph)}`, `pOH = ${formatNumber(phFromPoh(ph))}`);
            }
            if (oh !== undefined) {
                const poh = pohFromHydroxide(oh);
                next.push(`pOH = ${formatNumber(poh)}`, `pH = ${formatNumber(phFromPoh(poh))}`);
            }
            setLines(next);
        } catch (caught) {
            setError(message(caught));
        }
    };

    return (
        <Card className="science-card" aria-labelledby="science-ph">
            <Subtitle2 as="h2" id="science-ph">
                pH and pOH
            </Subtitle2>
            <Text as="p" className="science-note">
                At 25 °C, pH + pOH = 14. Fill in either concentration.
            </Text>
            <div className="science-grid">
                <NumberField
                    label="[H⁺] (mol/L)"
                    value={hydrogen}
                    onChange={(value) => {
                        setHydrogen(value);
                        setLines([]);
                        setError("");
                    }}
                />
                <NumberField
                    label="[OH⁻] (mol/L)"
                    value={hydroxide}
                    onChange={(value) => {
                        setHydroxide(value);
                        setLines([]);
                        setError("");
                    }}
                />
            </div>
            <div className="science-actions">
                <Button appearance="primary" onClick={calculate}>
                    Calculate
                </Button>
            </div>
            <div className="science-output" aria-live="polite">
                {error ? (
                    <MessageBar intent="error" role="alert">
                        <MessageBarBody>{error}</MessageBarBody>
                    </MessageBar>
                ) : null}
                {lines.map((line) => (
                    <p key={line} className="science-result">
                        {line}
                    </p>
                ))}
            </div>
        </Card>
    );
}

function parseMassEntries(text: string): Array<{ symbol: string; mass: number }> {
    const parts = text
        .split(/[;,]+/)
        .map((part) => part.trim())
        .filter(Boolean);
    if (parts.length === 0) throw new Error("Enter at least one element mass.");
    return parts.map((part) => {
        const match = /^([A-Za-z]{1,3})\s*[:=]?\s*(\d*\.?\d+(?:[eE][-+]?\d+)?)$/.exec(part);
        if (!match) throw new Error(`Could not read "${part}". Use Symbol: mass.`);
        return { symbol: match[1]!, mass: Number(match[2]!) };
    });
}

function CompositionCard(): React.ReactElement {
    const [formula, setFormula] = useState("H2O");
    const [shares, setShares] = useState<ElementShare[] | null>(null);
    const [shareError, setShareError] = useState("");
    const [massText, setMassText] = useState("C: 40, H: 6.7, O: 53.3");
    const [empirical, setEmpirical] = useState<EmpiricalFormulaResult | null>(null);
    const [empiricalError, setEmpiricalError] = useState("");

    const calculateShares = (): void => {
        setShares(null);
        setShareError("");
        try {
            setShares(percentComposition(formula));
        } catch (caught) {
            setShareError(message(caught));
        }
    };

    const calculateEmpirical = (): void => {
        setEmpirical(null);
        setEmpiricalError("");
        try {
            setEmpirical(empiricalFormula(parseMassEntries(massText)));
        } catch (caught) {
            setEmpiricalError(message(caught));
        }
    };

    return (
        <Card className="science-card" aria-labelledby="science-composition">
            <Subtitle2 as="h2" id="science-composition">
                Composition
            </Subtitle2>
            <div className="science-subcard">
                <Subtitle2 as="h3" className="science-subtitle">
                    Percent composition
                </Subtitle2>
                <Field label="Chemical formula" className="science-field">
                    <Input
                        value={formula}
                        onChange={(_, data) => {
                            setFormula(data.value);
                            setShares(null);
                            setShareError("");
                        }}
                    />
                </Field>
                <div className="science-actions">
                    <Button onClick={calculateShares}>Calculate</Button>
                </div>
                <div className="science-output" aria-live="polite">
                    {shareError ? (
                        <MessageBar intent="error" role="alert">
                            <MessageBarBody>{shareError}</MessageBarBody>
                        </MessageBar>
                    ) : null}
                    {shares ? (
                        <List className="science-breakdown">
                            {shares.map((share) => (
                                <ListItem key={share.symbol}>
                                    <span>
                                        {share.symbol} ({share.name})
                                    </span>
                                    <span>{formatNumber(share.percent)}%</span>
                                </ListItem>
                            ))}
                        </List>
                    ) : null}
                </div>
            </div>
            <div className="science-subcard">
                <Subtitle2 as="h3" className="science-subtitle">
                    Empirical formula from masses
                </Subtitle2>
                <Field
                    label="Element masses (g)"
                    hint="For example C: 40, H: 6.7, O: 53.3."
                    className="science-field"
                >
                    <Input
                        value={massText}
                        onChange={(_, data) => {
                            setMassText(data.value);
                            setEmpirical(null);
                            setEmpiricalError("");
                        }}
                    />
                </Field>
                <div className="science-actions">
                    <Button onClick={calculateEmpirical}>Calculate</Button>
                </div>
                <div className="science-output" aria-live="polite">
                    {empiricalError ? (
                        <MessageBar intent="error" role="alert">
                            <MessageBarBody>{empiricalError}</MessageBarBody>
                        </MessageBar>
                    ) : null}
                    {empirical ? (
                        <>
                            <p className="science-result">Empirical formula: {empirical.formula}</p>
                            <List className="science-breakdown">
                                {empirical.ratios.map((item) => (
                                    <ListItem key={item.symbol}>
                                        <span>{item.symbol}</span>
                                        <span>{item.ratio}</span>
                                    </ListItem>
                                ))}
                            </List>
                        </>
                    ) : null}
                </div>
            </div>
        </Card>
    );
}

export function SciencePage(): React.ReactElement {
    const [tab, setTab] = useState<ScienceTab>("elements");

    return (
        <div className="science-page">
            <PageHeader
                title="Science"
                subtitle="Elements, molar mass, physical constants and chemistry calculators."
            />
            <TabList
                className="science-tabs"
                selectedValue={tab}
                onTabSelect={(_, data) => {
                    const next = TAB_VALUES.find((value) => value === data.value);
                    if (next) setTab(next);
                }}
            >
                <Tab value="elements">Elements</Tab>
                <Tab value="molar">Molar mass</Tab>
                <Tab value="constants">Constants</Tab>
                <Tab value="chemistry">Chemistry</Tab>
            </TabList>
            <div className="science-panel">
                {tab === "elements" ? <ElementsTab /> : null}
                {tab === "molar" ? <MolarMassTab /> : null}
                {tab === "constants" ? <ConstantsTab /> : null}
                {tab === "chemistry" ? (
                    <div className="science-chemistry">
                        <DilutionCard />
                        <IdealGasCard />
                        <PhCard />
                        <CompositionCard />
                    </div>
                ) : null}
            </div>
        </div>
    );
}
