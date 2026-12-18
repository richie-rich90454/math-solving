import { useState } from "react";
import {
    Button,
    Caption1,
    Card,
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
    Text,
} from "@fluentui/react-components";
import { PageHeader } from "../components/PageHeader.js";
import { useI18n } from "../../i18n/I18nProvider.js";
import { translateError, translateStep, type Translate } from "../../i18n/scienceError.js";
import {
    CONSTANTS,
    CONSTANT_DOMAINS,
    ELEMENTS,
    ELEMENT_SORT_KEYS,
    balanceEquation,
    computeMolarMass,
    empiricalFormula,
    filterElements,
    formulaMass,
    idealGas,
    matchesConstantQuery,
    matchesElementQuery,
    percentComposition,
    phFromHydrogen,
    phFromPoh,
    pohFromHydroxide,
    solveDilution,
    sortElements,
    stoichiometry,
} from "../../science/index.js";
import type {
    BalancedEquation,
    ChemicalElement,
    DilutionResult,
    ElementCategory,
    ElementShare,
    ElementSortKey,
    EmpiricalFormulaResult,
    IdealGasState,
    MolarMassResult,
    StoichiometryEntry,
} from "../../science/index.js";
import "../styles/science.css";

type ScienceTab = "elements" | "molar" | "constants" | "chemistry" | "trends";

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

function message(caught: unknown, t: Translate): string {
    return translateError(caught, t);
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

type ElementClass = "metal" | "metalloid" | "nonmetal";

function elementClass(category: ElementCategory): ElementClass {
    if (category === "Metalloid") return "metalloid";
    if (category === "Nonmetal" || category === "Halogen" || category === "Noble gas") {
        return "nonmetal";
    }
    return "metal";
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
    const { t } = useI18n();
    const [query, setQuery] = useState("");
    const [selected, setSelected] = useState<ChemicalElement | null>(null);
    const matches = ELEMENTS.filter((element) => matchesElementQuery(element, query));

    return (
        <div className="science-elements">
            <Field label={t("tools.elements.search")} className="science-field">
                <Input
                    value={query}
                    placeholder={t("tools.elements.placeholder")}
                    onChange={(_, data) => setQuery(data.value)}
                />
            </Field>
            <Text as="p" className="science-count" aria-live="polite">
                {t("tools.elements.count", {
                    shown: String(matches.length),
                    total: String(ELEMENTS.length),
                })}
            </Text>
            <div className="science-table-wrap">
                <div className="science-table" role="group" aria-label={t("tools.elements.table")}>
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
                            <Button
                                key={element.number}
                                appearance="subtle"
                                className={`element-tile element-tile--period-${element.period}`}
                                style={{
                                    gridColumn: placement.column,
                                    gridRow: placement.row,
                                }}
                                aria-label={t("tools.element.tileLabel", {
                                    name: element.name,
                                    symbol: element.symbol,
                                    number: String(element.number),
                                })}
                                aria-pressed={selected?.number === element.number}
                                onClick={() => setSelected(element)}
                            >
                                <span className="element-tile__number">{element.number}</span>
                                <span className="element-tile__symbol">{element.symbol}</span>
                                <span className="element-tile__name">{element.name}</span>
                            </Button>
                        );
                    })}
                </div>
            </div>
            <div aria-live="polite">
                {selected ? (
                    <ElementDetail element={selected} />
                ) : (
                    <Text as="p" className="science-hint">
                        {t("tools.elements.select")}
                    </Text>
                )}
            </div>
        </div>
    );
}

function ElementDetail({ element }: { element: ChemicalElement }): React.ReactElement {
    const { t } = useI18n();
    const facts: Array<[string, string]> = [
        [t("elements.protons"), String(element.number)],
        [t("elements.electrons"), String(element.number)],
        [
            t("tools.element.atomicMass"),
            t("tools.element.massUnit", { mass: String(element.atomicMass) }),
        ],
        [t("tools.element.category"), element.category],
        [
            t("elements.classification"),
            t(`elements.classification.${elementClass(element.category)}`),
        ],
        [t("tools.element.group"), String(element.group)],
        [t("tools.element.period"), String(element.period)],
        [t("tools.element.block"), t("tools.element.blockValue", { block: element.block })],
        [t("tools.element.electronConfiguration"), element.electronConfiguration],
        [t("elements.shells"), element.shells.join(", ")],
        [t("tools.element.phase"), capitalize(element.phase)],
        [
            t("tools.element.discovered"),
            element.discovered === null ? t("tools.element.antiquity") : String(element.discovered),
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
                    <Caption1>
                        {t("tools.element.atomicNumber", { number: String(element.number) })}
                    </Caption1>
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
    const { t } = useI18n();
    const [formula, setFormula] = useState("H2O");
    const [result, setResult] = useState<MolarMassResult | null>(null);
    const [error, setError] = useState("");

    const calculate = (): void => {
        setResult(null);
        setError("");
        try {
            setResult(computeMolarMass(formula));
        } catch (caught) {
            setError(message(caught, t));
        }
    };

    return (
        <Card className="science-card" aria-labelledby="science-molar">
            <Subtitle2 as="h2" id="science-molar">
                {t("tools.molar.title")}
            </Subtitle2>
            <Text as="p" className="science-note">
                {t("tools.molar.note")}
            </Text>
            <Field label={t("tools.molar.formula")} className="science-field">
                <Input
                    value={formula}
                    placeholder={t("tools.molar.placeholder")}
                    onChange={(_, data) => {
                        setFormula(data.value);
                        setResult(null);
                        setError("");
                    }}
                />
            </Field>
            <div className="science-actions">
                <Button appearance="primary" onClick={calculate}>
                    {t("tools.common.calculate")}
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
                            {t("tools.molar.result", {
                                formula: result.formula,
                                mass: formatNumber(result.molarMass),
                            })}
                        </p>
                        <List className="science-breakdown">
                            {result.components.map((component) => (
                                <ListItem key={component.symbol}>
                                    <span>
                                        {component.symbol} × {component.count}
                                    </span>
                                    <span>
                                        {t("tools.unit.gPerMolValue", {
                                            value: formatNumber(component.mass),
                                        })}
                                    </span>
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
    const { t } = useI18n();
    const [query, setQuery] = useState("");
    const groups = CONSTANT_DOMAINS.map((domain) => ({
        domain,
        items: CONSTANTS.filter(
            (constant) => constant.domain === domain && matchesConstantQuery(constant, query),
        ),
    })).filter((group) => group.items.length > 0);

    return (
        <div className="science-constants">
            <Field label={t("tools.constants.search")} className="science-field">
                <Input
                    value={query}
                    placeholder={t("tools.constants.placeholder")}
                    onChange={(_, data) => setQuery(data.value)}
                />
            </Field>
            <Text as="p" className="science-count" aria-live="polite">
                {t("tools.constants.count", {
                    count: String(groups.reduce((total, group) => total + group.items.length, 0)),
                })}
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
                                        ? t("tools.constants.exact")
                                        : t("tools.constants.uncertainty", {
                                              value: formatConstant(constant.uncertainty),
                                              unit: constant.unit,
                                          })}
                                </Caption1>
                            </ListItem>
                        ))}
                    </List>
                </Card>
            ))}
            {groups.length === 0 ? (
                <Text as="p" className="science-hint">
                    {t("tools.constants.empty")}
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
    const { t } = useI18n();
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
            setError(message(caught, t));
        }
    };

    return (
        <Card className="science-card" aria-labelledby="science-dilution">
            <Subtitle2 as="h2" id="science-dilution">
                {t("tools.dilution.title")}
            </Subtitle2>
            <Text as="p" className="science-note">
                {t("tools.dilution.note")}
            </Text>
            <div className="science-grid">
                <NumberField
                    label={t("tools.dilution.c1")}
                    value={values.c1}
                    onChange={(value) => update("c1", value)}
                />
                <NumberField
                    label={t("tools.dilution.v1")}
                    value={values.v1}
                    onChange={(value) => update("v1", value)}
                />
                <NumberField
                    label={t("tools.dilution.c2")}
                    value={values.c2}
                    onChange={(value) => update("c2", value)}
                />
                <NumberField
                    label={t("tools.dilution.v2")}
                    value={values.v2}
                    onChange={(value) => update("v2", value)}
                />
            </div>
            <div className="science-actions">
                <Button appearance="primary" onClick={calculate}>
                    {t("tools.common.calculate")}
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
                        {t("tools.dilution.result", {
                            c1: formatNumber(result.c1),
                            v1: formatNumber(result.v1),
                            c2: formatNumber(result.c2),
                            v2: formatNumber(result.v2),
                        })}
                    </p>
                ) : null}
            </div>
        </Card>
    );
}

function IdealGasCard(): React.ReactElement {
    const { t } = useI18n();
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
            setError(message(caught, t));
        }
    };

    return (
        <Card className="science-card" aria-labelledby="science-ideal-gas">
            <Subtitle2 as="h2" id="science-ideal-gas">
                {t("tools.idealGas.title")}
            </Subtitle2>
            <Text as="p" className="science-note">
                {t("tools.idealGas.note")}
            </Text>
            <div className="science-grid">
                <NumberField
                    label={t("tools.idealGas.p")}
                    value={values.p}
                    onChange={(value) => update("p", value)}
                />
                <NumberField
                    label={t("tools.idealGas.v")}
                    value={values.v}
                    onChange={(value) => update("v", value)}
                />
                <NumberField
                    label={t("tools.idealGas.n")}
                    value={values.n}
                    onChange={(value) => update("n", value)}
                />
                <NumberField
                    label={t("tools.idealGas.t")}
                    value={values.t}
                    onChange={(value) => update("t", value)}
                />
            </div>
            <div className="science-actions">
                <Button appearance="primary" onClick={calculate}>
                    {t("tools.common.calculate")}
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
                        {t("tools.idealGas.result", {
                            p: formatNumber(result.p),
                            v: formatNumber(result.v),
                            n: formatNumber(result.n),
                            t: formatNumber(result.t),
                        })}
                    </p>
                ) : null}
            </div>
        </Card>
    );
}

function PhCard(): React.ReactElement {
    const { t } = useI18n();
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
                throw new Error(t("tools.ph.missing"));
            }
            const next: string[] = [];
            if (h !== undefined) {
                const ph = phFromHydrogen(h);
                next.push(
                    t("tools.ph.phValue", { value: formatNumber(ph) }),
                    t("tools.ph.pohValue", { value: formatNumber(phFromPoh(ph)) }),
                );
            }
            if (oh !== undefined) {
                const poh = pohFromHydroxide(oh);
                next.push(
                    t("tools.ph.pohValue", { value: formatNumber(poh) }),
                    t("tools.ph.phValue", { value: formatNumber(phFromPoh(poh)) }),
                );
            }
            setLines(next);
        } catch (caught) {
            setError(message(caught, t));
        }
    };

    return (
        <Card className="science-card" aria-labelledby="science-ph">
            <Subtitle2 as="h2" id="science-ph">
                {t("tools.ph.title")}
            </Subtitle2>
            <Text as="p" className="science-note">
                {t("tools.ph.note")}
            </Text>
            <div className="science-grid">
                <NumberField
                    label={t("tools.ph.hydrogen")}
                    value={hydrogen}
                    onChange={(value) => {
                        setHydrogen(value);
                        setLines([]);
                        setError("");
                    }}
                />
                <NumberField
                    label={t("tools.ph.hydroxide")}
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
                    {t("tools.common.calculate")}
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
    const { t } = useI18n();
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
            setShareError(message(caught, t));
        }
    };

    const calculateEmpirical = (): void => {
        setEmpirical(null);
        setEmpiricalError("");
        try {
            setEmpirical(empiricalFormula(parseMassEntries(massText)));
        } catch (caught) {
            setEmpiricalError(message(caught, t));
        }
    };

    return (
        <Card className="science-card" aria-labelledby="science-composition">
            <Subtitle2 as="h2" id="science-composition">
                {t("tools.composition.title")}
            </Subtitle2>
            <div className="science-subcard">
                <Subtitle2 as="h3" className="science-subtitle">
                    {t("tools.composition.percentTitle")}
                </Subtitle2>
                <Field label={t("tools.molar.formula")} className="science-field">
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
                    <Button onClick={calculateShares}>{t("tools.common.calculate")}</Button>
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
                    {t("tools.composition.empiricalTitle")}
                </Subtitle2>
                <Field
                    label={t("tools.composition.masses")}
                    hint={t("tools.composition.massesHint")}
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
                    <Button onClick={calculateEmpirical}>{t("tools.common.calculate")}</Button>
                </div>
                <div className="science-output" aria-live="polite">
                    {empiricalError ? (
                        <MessageBar intent="error" role="alert">
                            <MessageBarBody>{empiricalError}</MessageBarBody>
                        </MessageBar>
                    ) : null}
                    {empirical ? (
                        <>
                            <p className="science-result">
                                {t("tools.composition.empiricalResult", {
                                    formula: empirical.formula,
                                })}
                            </p>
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

function BalanceCard(): React.ReactElement {
    const { t } = useI18n();
    const [equation, setEquation] = useState("H2 + O2 -> H2O");
    const [result, setResult] = useState<BalancedEquation | null>(null);
    const [error, setError] = useState("");

    const calculate = (): void => {
        setResult(null);
        setError("");
        try {
            setResult(balanceEquation(equation));
        } catch (caught) {
            setError(message(caught, t));
        }
    };

    return (
        <Card className="science-card" aria-labelledby="science-balance">
            <Subtitle2 as="h2" id="science-balance">
                {t("tools.balance.title")}
            </Subtitle2>
            <Field label={t("tools.balance.input")} className="science-field">
                <Input
                    value={equation}
                    placeholder={t("tools.balance.placeholder")}
                    onChange={(_, data) => {
                        setEquation(data.value);
                        setResult(null);
                        setError("");
                    }}
                />
            </Field>
            <div className="science-actions">
                <Button appearance="primary" onClick={calculate}>
                    {t("tools.balance.calculate")}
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
                            <strong>{t("tools.balance.result")}:</strong> {result.balanced}
                        </p>
                        <List className="science-breakdown">
                            {result.steps.map((step, index) => (
                                <ListItem key={`${index}-${step}`}>
                                    <code>{translateStep(step, t)}</code>
                                </ListItem>
                            ))}
                        </List>
                    </>
                ) : null}
            </div>
        </Card>
    );
}

function StoichiometryCard(): React.ReactElement {
    const { t } = useI18n();
    const [equation, setEquation] = useState("H2 + O2 -> H2O");
    const [species, setSpecies] = useState("H2");
    const [mode, setMode] = useState<"moles" | "mass">("moles");
    const [amount, setAmount] = useState("2");
    const [entries, setEntries] = useState<StoichiometryEntry[] | null>(null);
    const [error, setError] = useState("");

    const calculate = (): void => {
        setEntries(null);
        setError("");
        try {
            const value = Number(amount);
            const result = stoichiometry(equation, {
                species,
                ...(mode === "moles" ? { moles: value } : { mass: value }),
            });
            setEntries(result.entries);
        } catch (caught) {
            setError(message(caught, t));
        }
    };

    return (
        <Card className="science-card" aria-labelledby="science-stoichiometry">
            <Subtitle2 as="h2" id="science-stoichiometry">
                {t("tools.stoichiometry.title")}
            </Subtitle2>
            <div className="science-grid">
                <Field label={t("tools.balance.input")} className="science-field">
                    <Input value={equation} onChange={(_, data) => setEquation(data.value)} />
                </Field>
                <Field label={t("tools.stoichiometry.species")} className="science-field">
                    <Input value={species} onChange={(_, data) => setSpecies(data.value)} />
                </Field>
                <Field label={t("tools.stoichiometry.amount")} className="science-field">
                    <Dropdown
                        selectedOptions={[mode]}
                        value={
                            mode === "moles"
                                ? t("tools.stoichiometry.moles")
                                : t("tools.stoichiometry.mass")
                        }
                        onOptionSelect={(_, data) => {
                            setMode(data.optionValue as "moles" | "mass");
                        }}
                    >
                        <Option value="moles">{t("tools.stoichiometry.moles")}</Option>
                        <Option value="mass">{t("tools.stoichiometry.mass")}</Option>
                    </Dropdown>
                </Field>
                <NumberField
                    label={t("tools.stoichiometry.amount")}
                    value={amount}
                    onChange={setAmount}
                />
            </div>
            <div className="science-actions">
                <Button appearance="primary" onClick={calculate}>
                    {t("tools.stoichiometry.calculate")}
                </Button>
            </div>
            <div className="science-output" aria-live="polite">
                {error ? (
                    <MessageBar intent="error" role="alert">
                        <MessageBarBody>{error}</MessageBarBody>
                    </MessageBar>
                ) : null}
                {entries ? (
                    <List className="science-breakdown">
                        {entries.map((entry) => (
                            <ListItem key={entry.species}>
                                <span>{entry.species}</span>
                                <span>
                                    {formatNumber(entry.moles)} mol = {formatNumber(entry.mass)} g
                                </span>
                            </ListItem>
                        ))}
                    </List>
                ) : null}
            </div>
        </Card>
    );
}

function FormulaMassCard(): React.ReactElement {
    const { t } = useI18n();
    const [formula, setFormula] = useState("C6H12O6");
    const [result, setResult] = useState<MolarMassResult | null>(null);
    const [error, setError] = useState("");

    const lookUp = (): void => {
        setResult(null);
        setError("");
        try {
            setResult(formulaMass(formula));
        } catch (caught) {
            setError(message(caught, t));
        }
    };

    return (
        <Card className="science-card" aria-labelledby="science-formula-mass">
            <Subtitle2 as="h2" id="science-formula-mass">
                {t("tools.formulaMass.title")}
            </Subtitle2>
            <Field
                label={t("tools.formulaMass.formula")}
                hint={t("tools.formulaMass.hint")}
                className="science-field"
            >
                <Input
                    value={formula}
                    onChange={(_, data) => {
                        setFormula(data.value);
                        setResult(null);
                        setError("");
                    }}
                />
            </Field>
            <div className="science-actions">
                <Button onClick={lookUp}>{t("tools.formulaMass.calculate")}</Button>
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
                            {t("tools.formulaMass.result", {
                                formula: result.formula,
                                mass: formatNumber(result.molarMass),
                            })}
                        </p>
                        <List className="science-breakdown">
                            {result.components.map((component) => (
                                <ListItem key={component.symbol}>
                                    <span>
                                        {component.symbol} × {component.count}
                                    </span>
                                    <span>
                                        {t("tools.unit.gPerMolValue", {
                                            value: formatNumber(component.mass),
                                        })}
                                    </span>
                                </ListItem>
                            ))}
                        </List>
                    </>
                ) : null}
            </div>
        </Card>
    );
}

const TREND_CATEGORIES = [...new Set(ELEMENTS.map((element) => element.category))].sort();

const SORT_LABEL_KEYS: Record<ElementSortKey, string> = {
    number: "tools.trends.number",
    name: "tools.trends.name",
    atomicMass: "tools.trends.mass",
    group: "tools.trends.group",
    period: "tools.trends.period",
    discovered: "tools.trends.discovered",
    category: "tools.trends.category",
};

function TrendsTab(): React.ReactElement {
    const { t } = useI18n();
    const [sortKey, setSortKey] = useState<ElementSortKey>("number");
    const [category, setCategory] = useState("all");
    const [selected, setSelected] = useState<ChemicalElement | null>(null);

    const filtered = filterElements(
        category === "all" ? {} : { category: category as ElementCategory },
    );
    const sorted = sortElements(filtered, sortKey);

    return (
        <div className="science-trends">
            <div className="science-grid">
                <Field label={t("tools.trends.sortBy")} className="science-field">
                    <Dropdown
                        selectedOptions={[sortKey]}
                        value={t(SORT_LABEL_KEYS[sortKey])}
                        onOptionSelect={(_, data) => {
                            setSortKey(data.optionValue as ElementSortKey);
                        }}
                    >
                        {ELEMENT_SORT_KEYS.map((key) => (
                            <Option key={key} value={key}>
                                {t(SORT_LABEL_KEYS[key])}
                            </Option>
                        ))}
                    </Dropdown>
                </Field>
                <Field label={t("tools.trends.category")} className="science-field">
                    <Dropdown
                        selectedOptions={[category]}
                        value={category === "all" ? t("tools.trends.all") : category}
                        onOptionSelect={(_, data) => setCategory(data.optionValue as string)}
                    >
                        <Option value="all">{t("tools.trends.all")}</Option>
                        {TREND_CATEGORIES.map((name) => (
                            <Option key={name} value={name}>
                                {name}
                            </Option>
                        ))}
                    </Dropdown>
                </Field>
            </div>
            <Text as="p" className="science-count" aria-live="polite">
                {t("tools.trends.results", { count: String(sorted.length) })}
            </Text>
            <List className="science-breakdown">
                {sorted.map((element) => (
                    <ListItem key={element.number}>
                        <button
                            type="button"
                            className="science-trend-row"
                            aria-pressed={selected?.number === element.number}
                            onClick={() => setSelected(element)}
                        >
                            <span className="science-trend-row__symbol">{element.symbol}</span>
                            <span>{element.name}</span>
                            <span>
                                {t("tools.element.massUnit", { mass: String(element.atomicMass) })}
                            </span>
                            <span>
                                {t("tools.trends.groupShort", { group: String(element.group) })}
                            </span>
                            <span>
                                {t("tools.trends.periodShort", { period: String(element.period) })}
                            </span>
                            <span>{element.category}</span>
                        </button>
                    </ListItem>
                ))}
            </List>
            <div aria-live="polite">
                {selected ? (
                    <ElementDetail element={selected} />
                ) : (
                    <Text as="p" className="science-hint">
                        {t("tools.trends.select")}
                    </Text>
                )}
            </div>
        </div>
    );
}

export function SciencePage(): React.ReactElement {
    const { t } = useI18n();
    const [tab, setTab] = useState<ScienceTab>("elements");

    return (
        <div className="science-page">
            <PageHeader
                title={t("tools.page.science.title")}
                subtitle={t("tools.page.science.subtitle")}
            />
            <TabList
                className="science-tabs"
                selectedValue={tab}
                onTabSelect={(_, data) => {
                    setTab(data.value as ScienceTab);
                }}
            >
                <Tab value="elements">{t("tools.tab.elements")}</Tab>
                <Tab value="molar">{t("tools.molar.title")}</Tab>
                <Tab value="constants">{t("tools.tab.constants")}</Tab>
                <Tab value="chemistry">{t("tools.tab.chemistry")}</Tab>
                <Tab value="trends">{t("tools.trends.title")}</Tab>
            </TabList>
            <div className="science-panel">
                {tab === "elements" ? <ElementsTab /> : null}
                {tab === "molar" ? <MolarMassTab /> : null}
                {tab === "constants" ? <ConstantsTab /> : null}
                {tab === "chemistry" ? (
                    <div className="science-chemistry">
                        <FormulaMassCard />
                        <BalanceCard />
                        <StoichiometryCard />
                        <DilutionCard />
                        <IdealGasCard />
                        <PhCard />
                        <CompositionCard />
                    </div>
                ) : null}
                {tab === "trends" ? <TrendsTab /> : null}
            </div>
        </div>
    );
}
