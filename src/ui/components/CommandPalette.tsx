import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactElement } from "react";
import {
    Dialog,
    DialogBody,
    DialogSurface,
    Input,
    Listbox,
    Option,
    Text,
} from "@fluentui/react-components";
import { CalculatorRegular } from "@fluentui/react-icons";
import { ArithmeticSolver } from "../../engine/solvers/ArithmeticSolver.js";
import { evaluateUnitExpression } from "../../tools/UnitConverter.js";
import { CONTENT_PAGES } from "../../content/index.js";
import { useI18n } from "../../i18n/I18nProvider.js";
import type { AppRoute } from "../routes.js";
import "../styles/command-palette.css";

interface Evaluation {
    label: string;
    detailKey: "palette.calculate" | "palette.convert";
    /** Replaces the query when the row is chosen, so results can be chained. */
    insert: string;
}

interface PaletteItem {
    value: string;
    label: string;
    detail?: string;
    icon: ReactElement;
    select: () => void;
}

const ARITHMETIC = /^[\d\s.+\-*/^%()eE]+$/;

/** Inline result for an arithmetic expression or a unit conversion. */
function evaluateQuery(query: string, numberFormat: Intl.NumberFormat): Evaluation | null {
    const text = query.trim();
    if (!text || !/\d/.test(text)) return null;

    if (ARITHMETIC.test(text) && /[+\-*/^%]/.test(text)) {
        const solved = new ArithmeticSolver().solve(text);
        if (!solved.error && solved.raw) {
            return {
                label: `${text} = ${solved.raw}`,
                detailKey: "palette.calculate",
                insert: solved.raw,
            };
        }
    }

    // Accept "to" and arrows as synonyms of the converter's "in", but only as
    // whole words: "2 stones to kg" must not become "2 s in nes to kg".
    const normalized = text.replace(/\s+(?:to|->|→)\s+/i, " in ");
    if (!/\sin\s/i.test(normalized)) return null;
    try {
        const converted = evaluateUnitExpression(normalized);
        if (!Number.isFinite(converted.value)) return null;
        const value = numberFormat.format(converted.value);
        return {
            label: `${text} = ${value} ${converted.target.symbol}`,
            detailKey: "palette.convert",
            insert: `${value} ${converted.target.symbol}`,
        };
    } catch {
        return null;
    }
}

export function CommandPalette({
    routes,
    onClose,
    onNavigate,
}: {
    routes: AppRoute[];
    onClose: () => void;
    onNavigate: (path: string) => void;
}): React.ReactElement {
    const { t, locale } = useI18n();
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const listRef = useRef<HTMLDivElement>(null);
    const numberFormat = useMemo(
        () => new Intl.NumberFormat(locale, { maximumSignificantDigits: 10 }),
        [locale],
    );

    const items = useMemo<PaletteItem[]>(() => {
        const needle = query.trim().toLowerCase();
        const next: PaletteItem[] = [];
        const evaluation = evaluateQuery(query, numberFormat);
        if (evaluation) {
            next.push({
                value: "__evaluation__",
                label: evaluation.label,
                detail: t(`shell.${evaluation.detailKey}`),
                icon: <CalculatorRegular />,
                select: () => {
                    setQuery(evaluation.insert);
                    setActive(0);
                },
            });
        }
        const titleOf = (route: AppRoute): string => {
            if (route.titleKey) return t(route.titleKey);
            // Content routes carry the English h1 as their title; prefer the
            // localized content title for the active locale.
            const page = CONTENT_PAGES.find((entry) => `/${entry.slug}` === route.path);
            return page?.locales?.[locale]?.h1 ?? page?.h1 ?? route.title;
        };
        const pages = routes
            .filter((route) => {
                if (!needle) return true;
                return `${titleOf(route)} ${route.title} ${route.path}`
                    .toLowerCase()
                    .includes(needle);
            })
            .slice(0, 8);
        for (const route of pages) {
            next.push({
                value: route.path,
                label: titleOf(route),
                icon: route.icon,
                select: () => {
                    onNavigate(route.path);
                    onClose();
                },
            });
        }
        return next;
    }, [query, routes, t, locale, numberFormat, onNavigate, onClose]);

    // Clamp so a stale index can never point past a shorter result list.
    const activeIndex = items.length === 0 ? -1 : Math.min(active, items.length - 1);
    const activeItem = activeIndex >= 0 ? items[activeIndex] : undefined;

    useEffect(() => {
        const item = listRef.current?.querySelectorAll('[role="option"]')[activeIndex];
        if (item instanceof HTMLElement) item.scrollIntoView?.({ block: "nearest" });
    }, [activeIndex, items.length]);

    return (
        <Dialog open onOpenChange={(_, data) => !data.open && onClose()}>
            <DialogSurface aria-label={t("shell.palette.title")}>
                <DialogBody>
                    <Input
                        autoFocus
                        role="combobox"
                        aria-label={t("shell.palette.placeholder")}
                        aria-expanded
                        aria-controls="command-palette-listbox"
                        aria-activedescendant={
                            activeItem ? `command-palette-option-${activeIndex}` : undefined
                        }
                        value={query}
                        placeholder={t("shell.palette.placeholder")}
                        onChange={(_, data) => {
                            setQuery(data.value);
                            setActive(0);
                        }}
                        onKeyDown={(event) => {
                            if (event.key === "ArrowDown") {
                                event.preventDefault();
                                setActive((index) =>
                                    Math.min(index + 1, Math.max(items.length - 1, 0)),
                                );
                            } else if (event.key === "ArrowUp") {
                                event.preventDefault();
                                setActive((index) => Math.max(index - 1, 0));
                            } else if (event.key === "Enter") {
                                event.preventDefault();
                                activeItem?.select();
                            }
                        }}
                    />
                    <div ref={listRef}>
                        <Listbox
                            id="command-palette-listbox"
                            className="command-palette__list"
                            aria-label={t("shell.palette.results")}
                            disableAutoFocus
                            selectedOptions={activeItem ? [activeItem.value] : []}
                            onOptionSelect={(_, data) => {
                                items.find((item) => item.value === data.optionValue)?.select();
                            }}
                        >
                            {items.map((item, index) => (
                                <Option
                                    id={`command-palette-option-${index}`}
                                    key={item.value}
                                    value={item.value}
                                    text={item.label}
                                    className={`command-palette__item ${index === activeIndex ? "command-palette__item--active" : ""}`}
                                    onMouseEnter={() => setActive(index)}
                                >
                                    {item.icon}
                                    <span className="command-palette__text">
                                        <span>{item.label}</span>
                                        {item.detail ? (
                                            <Text size={200} className="command-palette__detail">
                                                {item.detail}
                                            </Text>
                                        ) : null}
                                    </span>
                                </Option>
                            ))}
                        </Listbox>
                    </div>
                    {items.length === 0 ? (
                        <Text as="p" className="command-palette__empty">
                            {t("shell.palette.empty")}
                        </Text>
                    ) : null}
                </DialogBody>
            </DialogSurface>
        </Dialog>
    );
}
