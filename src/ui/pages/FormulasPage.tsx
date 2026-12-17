import { useDeferredValue, useEffect, useMemo, useState } from "react";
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
import {
    CopyRegular,
    NotebookRegular,
    OpenRegular,
    StarFilled,
    StarRegular,
} from "@fluentui/react-icons";
import { PageHeader } from "../components/PageHeader.js";
import { MathBlock } from "../components/MathBlock.js";
import {
    FORMULAS,
    FORMULA_CATEGORIES,
    formulaSubcategories,
    formulasByCategory,
    latexToPlainText,
    migrateFormulaId,
    relatedFormulas,
    searchFormulas,
    splitCondition,
} from "../../formulas/index.js";
import type { Formula, FormulaCategory } from "../../formulas/index.js";
import { localizeFormula } from "../../formulas/i18n.js";
import type { LocalizedFormula } from "../../formulas/i18n.js";
import { loadOverlays } from "../../formulas/overlays/index.js";
import { useI18n } from "../../i18n/I18nProvider.js";
import type { Locale } from "../../i18n/types.js";
import type { TranslateParams } from "../../i18n/translate.js";
import { useLocalizedHref } from "../../i18n/useLocalizedHref.js";
import { sendToGraph, sendToNotebook } from "../../session/workspace.js";
import { DATA_CLEARED_EVENT } from "../components/SettingsContent.js";
import "../styles/formulas.css";

const FAVORITES_KEY = "kalveriel-formula-favorites";
const COMPACT_KEY = "kalveriel-formula-compact";
const ALL_SUBCATEGORIES = "all";
const ALL_TARGETS = "__whole__";
const CARDS_VIEW = "cards";
const SHEET_VIEW = "sheet";
const PAGE_SIZE = 40;
const COPIED_RESET_MS = 2000;

type View = typeof CARDS_VIEW | typeof SHEET_VIEW;
type Translate = (key: string, params?: TranslateParams) => string;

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
    return CATEGORY_COUNTS.get(category)!;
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

type FormulaCardProps = {
    formula: Formula;
    compact: boolean;
    favorite: boolean;
    copied: boolean;
    locale: Locale;
    t: Translate;
    href: (path: string) => string;
    onToggleFavorite: (id: string) => void;
    onCopyLatex: (formula: Formula) => void;
    onSelectRelated: (name: string) => void;
};

function FormulaCard({
    formula,
    compact,
    favorite,
    copied,
    locale,
    t,
    href,
    onToggleFavorite,
    onCopyLatex,
    onSelectRelated,
}: FormulaCardProps): React.ReactElement {
    const localized: LocalizedFormula = useMemo(
        () => localizeFormula(formula, locale),
        [formula, locale],
    );
    const [target, setTarget] = useState("");
    const [rearrangement, setRearrangement] = useState<{
        target: string;
        expression: string | null;
    } | null>(null);
    const plain = latexToPlainText(formula.latex);

    useEffect(() => {
        if (!target) return;
        let active = true;
        // nerdamer is heavy: load the rearranger only when a target is chosen.
        void import("../../tools/EquationRearranger.js")
            .then(({ EquationRearranger }) => {
                const result = new EquationRearranger().rearrange(plain, target);
                if (active) {
                    setRearrangement({
                        target,
                        expression: result.error || !result.result ? null : result.result,
                    });
                }
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [target, plain]);

    // Ignore a result that belongs to a previously selected target.
    const rearranged =
        rearrangement && rearrangement.target === target ? rearrangement.expression : null;

    const solveExpression = rearranged ?? plain;
    const solveHref = `${href("/solve")}?${new URLSearchParams({ q: solveExpression }).toString()}`;
    const graphHref = href("/graph");
    const related = useMemo(() => relatedFormulas(formula, 5), [formula]);

    return (
        <Card appearance="outline" className="formula-card" id={formula.id}>
            <header className="formula-card__header">
                <div className="formula-card__heading">
                    <Subtitle2 as="h2" className="formula-card__title">
                        {localized.name}
                    </Subtitle2>
                    <div className="formula-card__meta">
                        <Caption1>{t(`formulas.category.${formula.category}`)}</Caption1>
                        <Caption1 className="formula-card__subcategory">
                            {formula.subcategory}
                        </Caption1>
                    </div>
                </div>
                <div className="formula-card__actions">
                    <Button
                        appearance="subtle"
                        size="small"
                        aria-pressed={favorite}
                        aria-label={t(
                            favorite ? "formulas.favorite.remove" : "formulas.favorite.add",
                            { name: localized.name },
                        )}
                        icon={favorite ? <StarFilled /> : <StarRegular />}
                        onClick={() => onToggleFavorite(formula.id)}
                    />
                    {compact ? null : (
                        <Button
                            appearance="subtle"
                            size="small"
                            icon={<CopyRegular />}
                            onClick={() => onCopyLatex(formula)}
                        >
                            {t(copied ? "formulas.copied" : "formulas.copyLatex")}
                        </Button>
                    )}
                </div>
            </header>
            <MathBlock latex={formula.latex} />
            <Caption1 as="p" className="formula-card__plain">
                {plain}
            </Caption1>
            {compact ? null : (
                <>
                    <Body1 as="p" className="formula-card__description">
                        {localized.description}
                    </Body1>
                    <div className="formula-card__target">
                        <Field label={t("formulas.solveFor")}>
                            <Dropdown
                                selectedOptions={[target || ALL_TARGETS]}
                                value={
                                    target === ""
                                        ? t("formulas.solveFor.all")
                                        : `${target} — ${localized.variables.find((variable) => variable.symbol === target)!.meaning}`
                                }
                                onOptionSelect={(_, data) => {
                                    const value = data.optionValue;
                                    setTarget(value === ALL_TARGETS || !value ? "" : value);
                                }}
                            >
                                <Option value={ALL_TARGETS}>{t("formulas.solveFor.all")}</Option>
                                {localized.variables.map((variable) => (
                                    <Option key={variable.symbol} value={variable.symbol}>
                                        {`${variable.symbol} — ${variable.meaning}`}
                                    </Option>
                                ))}
                            </Dropdown>
                        </Field>
                    </div>
                    <div className="formula-card__links">
                        <Link className="formula-link" href={solveHref}>
                            <OpenRegular /> {t("formulas.openInSolve")}
                        </Link>
                        <Link
                            className="formula-link"
                            href={graphHref}
                            onClick={() => sendToGraph([plain])}
                        >
                            <OpenRegular /> {t("formulas.plotInGraph")}
                        </Link>
                        <Button
                            appearance="subtle"
                            size="small"
                            icon={<NotebookRegular />}
                            onClick={() =>
                                sendToNotebook([
                                    { kind: "expression", text: plain },
                                    { kind: "note", text: localized.name },
                                ])
                            }
                        >
                            {t("formulas.sendToNotebook")}
                        </Button>
                    </div>
                    <Caption1 as="p" className="formula-card__glossary-title">
                        {t("formulas.variables.title")}
                    </Caption1>
                    <Table
                        size="small"
                        className="formula-variables"
                        aria-label={t("formulas.variables.title")}
                    >
                        <TableHeader>
                            <TableRow>
                                <TableHeaderCell>{t("formulas.variables.symbol")}</TableHeaderCell>
                                <TableHeaderCell>{t("formulas.variables.meaning")}</TableHeaderCell>
                                <TableHeaderCell>{t("formulas.variables.unit")}</TableHeaderCell>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {localized.variables.map((variable, index) => (
                                <TableRow key={`${variable.symbol}-${index}`}>
                                    <TableCell>
                                        <Text font="monospace">{variable.symbol}</Text>
                                    </TableCell>
                                    <TableCell>{variable.meaning}</TableCell>
                                    <TableCell>{variable.unit}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <div className="formula-card__conditions">
                        <Text weight="semibold">{t("formulas.conditions")}</Text>{" "}
                        <ConditionText condition={localized.conditions} />
                    </div>
                    {(formula.variants ?? []).map((variant) => (
                        <div className="formula-variant" key={variant.name}>
                            <Subtitle2 as="h3" className="formula-variant__name">
                                {variant.name}
                            </Subtitle2>
                            <MathBlock latex={variant.latex} />
                            <Body1 as="p" className="formula-card__description">
                                {variant.note}
                            </Body1>
                        </div>
                    ))}
                    {related.length > 0 ? (
                        <div className="formula-card__related">
                            <Caption1 as="p" className="formula-card__related-title">
                                {t("formulas.related.title")}
                            </Caption1>
                            <div className="formula-card__related-list">
                                {related.map((item) => (
                                    <Button
                                        key={item.id}
                                        appearance="subtle"
                                        size="small"
                                        onClick={() => onSelectRelated(item.name)}
                                    >
                                        {localizeFormula(item, locale).name}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    ) : null}
                    <Caption1 as="p" className="formula-card__source">
                        {t("formulas.source", { source: formula.source })}
                    </Caption1>
                </>
            )}
        </Card>
    );
}

type FormulaCardsProps = {
    formulas: Formula[];
    compact: boolean;
    favorites: Set<string>;
    copiedId: string | null;
    locale: Locale;
    t: Translate;
    href: (path: string) => string;
    onToggleFavorite: (id: string) => void;
    onCopyLatex: (formula: Formula) => void;
    onSelectRelated: (name: string) => void;
};

function FormulaCards({
    formulas,
    compact,
    favorites,
    copiedId,
    locale,
    t,
    href,
    onToggleFavorite,
    onCopyLatex,
    onSelectRelated,
}: FormulaCardsProps): React.ReactElement {
    // The parent keys this component by the active filters, so a filter change
    // remounts it and resets the page instead of resetting state in an effect.
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
    const visible = formulas.slice(0, visibleCount);
    const remaining = formulas.length - visible.length;

    return (
        <>
            <div className="formulas-list">
                {visible.map((formula) => (
                    <FormulaCard
                        key={formula.id}
                        formula={formula}
                        compact={compact}
                        favorite={favorites.has(formula.id)}
                        copied={copiedId === formula.id}
                        locale={locale}
                        t={t}
                        href={href}
                        onToggleFavorite={onToggleFavorite}
                        onCopyLatex={onCopyLatex}
                        onSelectRelated={onSelectRelated}
                    />
                ))}
            </div>
            {formulas.length > PAGE_SIZE ? (
                <div className="formulas-more">
                    <Caption1 aria-live="polite">
                        {t("formulas.showing", { visible: visible.length, total: formulas.length })}
                    </Caption1>
                    {remaining > 0 ? (
                        <Button
                            appearance="secondary"
                            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                        >
                            {t("formulas.showMore")}
                        </Button>
                    ) : null}
                </div>
            ) : null}
        </>
    );
}

export function FormulasPage(): React.ReactElement {
    const { locale, t } = useI18n();
    const href = useLocalizedHref();
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState<FormulaCategory>("Mathematics");
    const [subcategory, setSubcategory] = useState(ALL_SUBCATEGORIES);
    const [favoritesOnly, setFavoritesOnly] = useState(false);
    const [favorites, setFavorites] = useState<Set<string>>(readFavorites);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [view, setView] = useState<View>(CARDS_VIEW);
    const [compact, setCompact] = useState(readCompact);
    // Bumped once the active locale's translation overlays arrive, so every
    // memoized formula name recomputes without reworking each dependency list.
    const [overlayRevision, setOverlayRevision] = useState(0);

    useEffect(() => {
        if (locale === "en") return;
        let active = true;
        void loadOverlays(locale).then(() => {
            if (active) setOverlayRevision((revision) => revision + 1);
        });
        return () => {
            active = false;
        };
    }, [locale]);

    // Typing stays instant; the 1,580-row filter runs on the deferred value.
    const deferredQuery = useDeferredValue(query);
    const searching = query.trim().length > 0;
    const subcategories = useMemo(() => formulaSubcategories(category), [category]);

    const results = useMemo(() => {
        let list: Formula[];
        if (deferredQuery.trim()) {
            list = searchFormulas(deferredQuery);
        } else {
            list = formulasByCategory(category);
            if (subcategory !== ALL_SUBCATEGORIES) {
                list = list.filter((formula) => formula.subcategory === subcategory);
            }
        }
        if (favoritesOnly) list = list.filter((formula) => favorites.has(formula.id));
        return list;
    }, [deferredQuery, category, subcategory, favoritesOnly, favorites]);

    // Localization happens at render so a late-arriving overlay re-renders the
    // sheet; grouping is the only expensive part worth memoizing.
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
        const refresh = (): void => setFavorites(readFavorites());
        window.addEventListener(DATA_CLEARED_EVENT, refresh);
        return () => window.removeEventListener(DATA_CLEARED_EVENT, refresh);
    }, []);

    useEffect(() => {
        if (copiedId === null) return;
        const timer = window.setTimeout(() => setCopiedId(null), COPIED_RESET_MS);
        return () => window.clearTimeout(timer);
    }, [copiedId]);

    return (
        <div className="page">
            <PageHeader title={t("formulas.title")} subtitle={t("formulas.subtitle")} />
            <div className="formulas-toolbar">
                <Field label={t("formulas.search.label")} className="tool-field">
                    <Input
                        placeholder={t("formulas.search.placeholder")}
                        value={query}
                        onChange={(_, data) => setQuery(data.value)}
                    />
                </Field>
                <Field label={t("formulas.category.label")} className="tool-field">
                    <Dropdown
                        disabled={searching}
                        selectedOptions={[category]}
                        value={t(`formulas.category.${category}`)}
                        onOptionSelect={(_, data) => {
                            const next = FORMULA_CATEGORIES.find(
                                (item) => item === data.optionValue,
                            )!;
                            setCategory(next);
                            setSubcategory(ALL_SUBCATEGORIES);
                        }}
                    >
                        {FORMULA_CATEGORIES.map((item) => (
                            <Option key={item} value={item}>
                                {`${t(`formulas.category.${item}`)} (${categoryCount(item)})`}
                            </Option>
                        ))}
                    </Dropdown>
                </Field>
                <Field label={t("formulas.subcategory.label")} className="tool-field">
                    <Dropdown
                        disabled={searching}
                        selectedOptions={[subcategory]}
                        value={
                            subcategory === ALL_SUBCATEGORIES
                                ? t("formulas.subcategory.all")
                                : subcategory
                        }
                        onOptionSelect={(_, data) => {
                            setSubcategory(data.optionValue!);
                        }}
                    >
                        <Option value={ALL_SUBCATEGORIES}>{t("formulas.subcategory.all")}</Option>
                        {subcategories.map((item) => (
                            <Option key={item} value={item}>
                                {item}
                            </Option>
                        ))}
                    </Dropdown>
                </Field>
                <Checkbox
                    className="formulas-favorites-toggle"
                    label={t("formulas.favorites.only")}
                    checked={favoritesOnly}
                    onChange={() => setFavoritesOnly((prev) => !prev)}
                />
                <TabList
                    className="formula-view-tabs"
                    aria-label={t("formulas.view.label")}
                    selectedValue={view}
                    onTabSelect={(_, data) =>
                        setView(data.value === SHEET_VIEW ? SHEET_VIEW : CARDS_VIEW)
                    }
                >
                    <Tab value={CARDS_VIEW}>{t("formulas.view.cards")}</Tab>
                    <Tab value={SHEET_VIEW}>{t("formulas.view.sheet")}</Tab>
                </TabList>
                <Switch
                    className="formula-compact-toggle"
                    label={t("formulas.compact")}
                    checked={compact}
                    onChange={(_, data) => {
                        setCompact(data.checked);
                        writeCompact(data.checked);
                    }}
                />
            </div>
            <Caption1 as="p" className="formulas-count" aria-live="polite">
                {searching
                    ? t("formulas.count.allCategories", { count: results.length })
                    : t("formulas.count.inCategory", {
                          count: results.length,
                          category: t(`formulas.category.${category}`),
                      })}
            </Caption1>
            {results.length === 0 ? (
                <Body1 as="p" className="formula-empty">
                    {t("formulas.empty")}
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
                                    {groupFormulas.map((formula) => {
                                        const localized = localizeFormula(formula, locale);
                                        return (
                                            <TableRow key={formula.id}>
                                                <TableCell className="formula-sheet__name">
                                                    <Body1>{localized.name}</Body1>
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
                                                    <ConditionText
                                                        condition={localized.conditions}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </section>
                    ))}
                </div>
            ) : (
                <FormulaCards
                    key={`${query}|${category}|${subcategory}|${favoritesOnly}|${compact}|${locale}|${overlayRevision}`}
                    formulas={results}
                    compact={compact}
                    favorites={favorites}
                    copiedId={copiedId}
                    locale={locale}
                    t={t}
                    href={href}
                    onToggleFavorite={toggleFavorite}
                    onCopyLatex={(formula) => void copyLatex(formula)}
                    onSelectRelated={setQuery}
                />
            )}
        </div>
    );
}
