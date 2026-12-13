import { useEffect, useMemo, useState } from "react";
import {
    Body1,
    Button,
    Caption1,
    Card,
    Checkbox,
    Dropdown,
    Field,
    Input,
    Link,
    Option,
    Subtitle2,
    Switch,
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
import { CopyRegular, OpenRegular, StarFilled, StarRegular } from "@fluentui/react-icons";
import { PageHeader } from "../components/PageHeader.js";
import { MathBlock } from "../components/MathBlock.js";
import {
    FORMULAS,
    FORMULA_CATEGORIES,
    formulaSubcategories,
    latexToPlainText,
    matchesFormulaQuery,
    migrateFormulaId,
    splitCondition,
} from "../../formulas/index.js";
import type { Formula, FormulaCategory } from "../../formulas/index.js";
import "../styles/formulas.css";

const FAVORITES_KEY = "kalveriel-formula-favorites";
const COMPACT_KEY = "kalveriel-formula-compact";
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const ALL_SUBCATEGORIES = "all";
const CARDS_VIEW = "cards";
const SHEET_VIEW = "sheet";
const PAGE_SIZE = 40;
const COPIED_RESET_MS = 2000;

type View = typeof CARDS_VIEW | typeof SHEET_VIEW;

function readFavorites(): Set<string> {
    try {
        const raw = window.localStorage.getItem(FAVORITES_KEY);
        const stored = raw === null ? [] : (JSON.parse(raw) as string[]);
        const ids = new Set<string>();
        let migrated = false;
        for (const id of stored) {
            const next = migrateFormulaId(id);
            if (next !== id) migrated = true;
            ids.add(next);
        }
        // Persist renamed ids so the migration only runs once.
        if (migrated) writeFavorites(ids);
        return ids;
    } catch {
        return new Set();
    }
}

function writeFavorites(ids: Set<string>): void {
    try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify([...ids]));
    } catch {
        // Preferences are best effort when storage is unavailable.
    }
}

function readCompact(): boolean {
    try {
        return window.localStorage.getItem(COMPACT_KEY) === "1";
    } catch {
        return false;
    }
}

function writeCompact(compact: boolean): void {
    try {
        window.localStorage.setItem(COMPACT_KEY, compact ? "1" : "0");
    } catch {
        // Preferences are best effort when storage is unavailable.
    }
}

const CATEGORY_COUNTS = new Map<FormulaCategory, number>();
for (const formula of FORMULAS) {
    CATEGORY_COUNTS.set(formula.category, (CATEGORY_COUNTS.get(formula.category) ?? 0) + 1);
}

function categoryCount(category: FormulaCategory): number {
    return CATEGORY_COUNTS.get(category) ?? 0;
}

function groupBySubcategory(formulas: Formula[]): Array<[string, Formula[]]> {
    const groups = new Map<string, Formula[]>();
    for (const formula of formulas) {
        const group = groups.get(formula.subcategory);
        if (group) group.push(formula);
        else groups.set(formula.subcategory, [formula]);
    }
    return [...groups.entries()];
}

function ConditionText({ condition }: { condition: string }): React.ReactElement {
    return (
        <div className="formula-condition">
            {splitCondition(condition).map((segment, index) =>
                segment.math ? (
                    <MathBlock
                        key={index}
                        latex={segment.text}
                        display={false}
                        className="formula-condition__math"
                    />
                ) : (
                    <Text key={index}>{segment.text}</Text>
                ),
            )}
        </div>
    );
}

type FormulaCardsProps = {
    formulas: Formula[];
    compact: boolean;
    favorites: Set<string>;
    copiedId: string | null;
    onToggleFavorite: (id: string) => void;
    onCopyLatex: (formula: Formula) => void;
};

function FormulaCards({
    formulas,
    compact,
    favorites,
    copiedId,
    onToggleFavorite,
    onCopyLatex,
}: FormulaCardsProps): React.ReactElement {
    // The parent keys this component by the active filters, so a filter change
    // remounts it and resets the page instead of resetting state in an effect.
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
    const visible = formulas.slice(0, visibleCount);
    const remaining = formulas.length - visible.length;

    return (
        <>
            <div className="formulas-list">
                {visible.map((formula) => {
                    const favorite = favorites.has(formula.id);
                    return (
                        <Card
                            appearance="outline"
                            className="formula-card"
                            id={formula.id}
                            key={formula.id}
                        >
                            <header className="formula-card__header">
                                <div className="formula-card__heading">
                                    <Subtitle2 as="h2" className="formula-card__title">
                                        {formula.name}
                                    </Subtitle2>
                                    <div className="formula-card__meta">
                                        <Caption1>{formula.category}</Caption1>
                                        <Caption1 className="formula-card__subcategory">
                                            {formula.subcategory}
                                        </Caption1>
                                    </div>
                                </div>
                                {compact ? null : (
                                    <div className="formula-card__actions">
                                        <Button
                                            appearance="subtle"
                                            size="small"
                                            aria-pressed={favorite}
                                            aria-label={
                                                favorite
                                                    ? `Remove ${formula.name} from favorites`
                                                    : `Add ${formula.name} to favorites`
                                            }
                                            icon={favorite ? <StarFilled /> : <StarRegular />}
                                            onClick={() => onToggleFavorite(formula.id)}
                                        />
                                        <Button
                                            appearance="subtle"
                                            size="small"
                                            icon={<CopyRegular />}
                                            onClick={() => onCopyLatex(formula)}
                                        >
                                            {copiedId === formula.id ? "Copied" : "Copy LaTeX"}
                                        </Button>
                                        <Link className="formula-link" href={`${BASE}/solve`}>
                                            <OpenRegular /> Solve
                                        </Link>
                                        <Link className="formula-link" href={`${BASE}/graph`}>
                                            <OpenRegular /> Graph
                                        </Link>
                                    </div>
                                )}
                            </header>
                            <MathBlock latex={formula.latex} />
                            <Caption1 as="p" className="formula-card__plain">
                                {latexToPlainText(formula.latex)}
                            </Caption1>
                            {compact ? null : (
                                <>
                                    <Body1 as="p" className="formula-card__description">
                                        {formula.description}
                                    </Body1>
                                    <Table size="small" className="formula-variables">
                                        <TableHeader>
                                            <TableRow>
                                                <TableHeaderCell>Symbol</TableHeaderCell>
                                                <TableHeaderCell>Meaning</TableHeaderCell>
                                                <TableHeaderCell>Unit</TableHeaderCell>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {formula.variables.map((variable, index) => (
                                                <TableRow key={`${variable.symbol}-${index}`}>
                                                    <TableCell>
                                                        <Text font="monospace">
                                                            {variable.symbol}
                                                        </Text>
                                                    </TableCell>
                                                    <TableCell>{variable.meaning}</TableCell>
                                                    <TableCell>{variable.unit}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                    <div className="formula-card__conditions">
                                        <Text weight="semibold">Conditions:</Text>{" "}
                                        <ConditionText condition={formula.conditions} />
                                    </div>
                                    {(formula.variants ?? []).map((variant) => (
                                        <div className="formula-variant" key={variant.name}>
                                            <Subtitle2 as="h3" className="formula-variant__name">
                                                {variant.name}
                                            </Subtitle2>
                                            <MathBlock latex={variant.latex} />
                                            {variant.note ? (
                                                <Body1 as="p" className="formula-card__description">
                                                    {variant.note}
                                                </Body1>
                                            ) : null}
                                        </div>
                                    ))}
                                    <Caption1 as="p" className="formula-card__source">
                                        Source: {formula.source}
                                    </Caption1>
                                </>
                            )}
                        </Card>
                    );
                })}
            </div>
            {formulas.length > PAGE_SIZE ? (
                <div className="formulas-more">
                    <Caption1 aria-live="polite">
                        Showing {visible.length} of {formulas.length}
                    </Caption1>
                    {remaining > 0 ? (
                        <Button
                            appearance="secondary"
                            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                        >
                            Show more
                        </Button>
                    ) : null}
                </div>
            ) : null}
        </>
    );
}

export function FormulasPage(): React.ReactElement {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState<FormulaCategory>("Mathematics");
    const [subcategory, setSubcategory] = useState(ALL_SUBCATEGORIES);
    const [favoritesOnly, setFavoritesOnly] = useState(false);
    const [favorites, setFavorites] = useState<Set<string>>(readFavorites);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [view, setView] = useState<View>(CARDS_VIEW);
    const [compact, setCompact] = useState(readCompact);

    const searching = query.trim().length > 0;
    const subcategories = useMemo(() => formulaSubcategories(category), [category]);

    const results = useMemo(
        () =>
            FORMULAS.filter((formula) => {
                if (!searching && formula.category !== category) return false;
                if (
                    !searching &&
                    subcategory !== ALL_SUBCATEGORIES &&
                    formula.subcategory !== subcategory
                )
                    return false;
                if (favoritesOnly && !favorites.has(formula.id)) return false;
                return matchesFormulaQuery(formula, query);
            }),
        [query, category, subcategory, favoritesOnly, favorites, searching],
    );

    const sheetGroups = useMemo(() => groupBySubcategory(results), [results]);

    const toggleFavorite = (id: string): void => {
        setFavorites((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            writeFavorites(next);
            return next;
        });
    };

    const copyLatex = async (formula: Formula): Promise<void> => {
        const clipboard = navigator.clipboard;
        if (!clipboard) return;
        try {
            await clipboard.writeText(formula.latex);
            setCopiedId(formula.id);
        } catch {
            setCopiedId(null);
        }
    };

    useEffect(() => {
        if (copiedId === null) return;
        const timer = window.setTimeout(() => setCopiedId(null), COPIED_RESET_MS);
        return () => window.clearTimeout(timer);
    }, [copiedId]);

    return (
        <div className="page">
            <PageHeader
                title="Formulas"
                subtitle="A reference of mathematics, science, and engineering formulas."
            />
            <div className="formulas-toolbar">
                <Field label="Search" className="tool-field">
                    <Input
                        placeholder="Search formulas"
                        value={query}
                        onChange={(_, data) => setQuery(data.value)}
                    />
                </Field>
                <Field label="Category" className="tool-field">
                    <Dropdown
                        disabled={searching}
                        selectedOptions={[category]}
                        value={category}
                        onOptionSelect={(_, data) => {
                            const next = FORMULA_CATEGORIES.find(
                                (item) => item === data.optionValue,
                            );
                            if (!next) return;
                            setCategory(next);
                            setSubcategory(ALL_SUBCATEGORIES);
                        }}
                    >
                        {FORMULA_CATEGORIES.map((item) => (
                            <Option key={item} value={item}>
                                {`${item} (${categoryCount(item)})`}
                            </Option>
                        ))}
                    </Dropdown>
                </Field>
                <Field label="Subcategory" className="tool-field">
                    <Dropdown
                        disabled={searching}
                        selectedOptions={[subcategory]}
                        value={subcategory === ALL_SUBCATEGORIES ? "All" : subcategory}
                        onOptionSelect={(_, data) => {
                            if (data.optionValue) setSubcategory(data.optionValue);
                        }}
                    >
                        <Option value={ALL_SUBCATEGORIES}>All</Option>
                        {subcategories.map((item) => (
                            <Option key={item} value={item}>
                                {item}
                            </Option>
                        ))}
                    </Dropdown>
                </Field>
                <Checkbox
                    className="formulas-favorites-toggle"
                    label="Favorites only"
                    checked={favoritesOnly}
                    onChange={() => setFavoritesOnly((prev) => !prev)}
                />
                <TabList
                    className="formula-view-tabs"
                    selectedValue={view}
                    onTabSelect={(_, data) =>
                        setView(data.value === SHEET_VIEW ? SHEET_VIEW : CARDS_VIEW)
                    }
                >
                    <Tab value={CARDS_VIEW}>Cards</Tab>
                    <Tab value={SHEET_VIEW}>Sheet</Tab>
                </TabList>
                <Switch
                    className="formula-compact-toggle"
                    label="Compact"
                    checked={compact}
                    onChange={(_, data) => {
                        setCompact(data.checked);
                        writeCompact(data.checked);
                    }}
                />
            </div>
            <Caption1 as="p" className="formulas-count" aria-live="polite">
                {results.length} formulas
                {searching ? " across all categories" : ` in ${category}`}
            </Caption1>
            {results.length === 0 ? (
                <Body1 as="p" className="formula-empty">
                    No formulas match your filters.
                </Body1>
            ) : view === SHEET_VIEW ? (
                <div className="formula-sheet">
                    {sheetGroups.map(([groupName, groupFormulas]) => (
                        <section className="formula-sheet__group" key={groupName}>
                            <Subtitle2 as="h2" className="formula-sheet__title">
                                {groupName}
                            </Subtitle2>
                            <Table size="small" className="formula-sheet__table">
                                <TableBody>
                                    {groupFormulas.map((formula) => (
                                        <TableRow key={formula.id}>
                                            <TableCell className="formula-sheet__name">
                                                <Body1>{formula.name}</Body1>
                                            </TableCell>
                                            <TableCell className="formula-sheet__equation">
                                                <Text
                                                    font="monospace"
                                                    className="formula-sheet__equation-text"
                                                >
                                                    {latexToPlainText(formula.latex)}
                                                </Text>
                                            </TableCell>
                                            <TableCell className="formula-sheet__conditions">
                                                <ConditionText condition={formula.conditions} />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </section>
                    ))}
                </div>
            ) : (
                <FormulaCards
                    key={`${query}|${category}|${subcategory}|${favoritesOnly}|${compact}`}
                    formulas={results}
                    compact={compact}
                    favorites={favorites}
                    copiedId={copiedId}
                    onToggleFavorite={toggleFavorite}
                    onCopyLatex={(formula) => void copyLatex(formula)}
                />
            )}
        </div>
    );
}
