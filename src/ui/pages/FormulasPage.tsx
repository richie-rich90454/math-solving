import { useMemo, useState } from "react";
import { Button, Checkbox, Dropdown, Field, Input, Option } from "@fluentui/react-components";
import { CopyRegular, OpenRegular, StarFilled, StarRegular } from "@fluentui/react-icons";
import { PageHeader } from "../components/PageHeader.js";
import { MathBlock } from "../components/MathBlock.js";
import {
    FORMULAS,
    FORMULA_CATEGORIES,
    formulaSubcategories,
    matchesFormulaQuery,
} from "../../formulas/index.js";
import type { Formula, FormulaCategory } from "../../formulas/index.js";
import "../styles/formulas.css";

const FAVORITES_KEY = "kalveriel-formula-favorites";
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const ALL_SUBCATEGORIES = "all";

function readFavorites(): Set<string> {
    try {
        const raw = window.localStorage.getItem(FAVORITES_KEY);
        return new Set(raw === null ? [] : (JSON.parse(raw) as string[]));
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

function categoryCount(category: FormulaCategory): number {
    return FORMULAS.filter((formula) => formula.category === category).length;
}

export function FormulasPage(): React.ReactElement {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState<FormulaCategory>("Mathematics");
    const [subcategory, setSubcategory] = useState(ALL_SUBCATEGORIES);
    const [favoritesOnly, setFavoritesOnly] = useState(false);
    const [favorites, setFavorites] = useState<Set<string>>(readFavorites);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const searching = query.trim().length > 0;
    const subcategories = formulaSubcategories(category);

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

    return (
        <div className="page">
            <PageHeader
                title="Formulas"
                subtitle="A reference of mathematics, science and engineering formulas."
            />
            <div className="formulas-toolbar">
                <Field label="Search" className="tool-field">
                    <Input
                        placeholder="Name, description, symbol or LaTeX"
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
            </div>
            <p className="formulas-count" aria-live="polite">
                {results.length} formulas
                {searching ? " across all categories" : ` in ${category}`}
            </p>
            {results.length === 0 ? (
                <p className="formula-empty">No formulas match your filters.</p>
            ) : (
                <div className="formulas-list">
                    {results.map((formula) => {
                        const favorite = favorites.has(formula.id);
                        return (
                            <article className="formula-card" id={formula.id} key={formula.id}>
                                <header className="formula-card__header">
                                    <div className="formula-card__heading">
                                        <h2 className="formula-card__title">{formula.name}</h2>
                                        <p className="formula-card__meta">
                                            {formula.category} · {formula.subcategory}
                                        </p>
                                    </div>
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
                                            onClick={() => toggleFavorite(formula.id)}
                                        />
                                        <Button
                                            appearance="subtle"
                                            size="small"
                                            icon={<CopyRegular />}
                                            onClick={() => void copyLatex(formula)}
                                        >
                                            {copiedId === formula.id ? "Copied" : "Copy LaTeX"}
                                        </Button>
                                        <a className="formula-link" href={`${BASE}/solve`}>
                                            <OpenRegular /> Solve
                                        </a>
                                        <a className="formula-link" href={`${BASE}/graph`}>
                                            <OpenRegular /> Graph
                                        </a>
                                    </div>
                                </header>
                                <MathBlock latex={formula.latex} />
                                <p className="formula-card__description">{formula.description}</p>
                                <table className="formula-variables">
                                    <thead>
                                        <tr>
                                            <th scope="col">Symbol</th>
                                            <th scope="col">Meaning</th>
                                            <th scope="col">Unit</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {formula.variables.map((variable, index) => (
                                            <tr key={`${variable.symbol}-${index}`}>
                                                <td>
                                                    <code>{variable.symbol}</code>
                                                </td>
                                                <td>{variable.meaning}</td>
                                                <td>{variable.unit}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                <p className="formula-card__conditions">
                                    <strong>Conditions:</strong> {formula.conditions}
                                </p>
                                {(formula.variants ?? []).map((variant) => (
                                    <div className="formula-variant" key={variant.name}>
                                        <p className="formula-variant__name">{variant.name}</p>
                                        <MathBlock latex={variant.latex} />
                                        {variant.note ? (
                                            <p className="formula-card__description">
                                                {variant.note}
                                            </p>
                                        ) : null}
                                    </div>
                                ))}
                                <p className="formula-card__source">Source: {formula.source}</p>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
