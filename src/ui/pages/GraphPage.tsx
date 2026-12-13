import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Checkbox, Field, Input, Slider } from "@fluentui/react-components";
import {
    AddRegular,
    ArrowResetRegular,
    DeleteRegular,
    PlayRegular,
    StopRegular,
    ZoomInRegular,
    ZoomOutRegular,
} from "@fluentui/react-icons";
import { PageHeader } from "../components/PageHeader.js";
import { ResultCard } from "../components/ResultCard.js";
import { StateMessage } from "../components/StateMessage.js";
import { useFunctionPlot } from "../hooks/useFunctionPlot.js";
import { createEvaluator } from "../../graph/evaluate.js";
import { parseExpression, splitTopLevel } from "../../graph/expression.js";
import { emptyFeatureSummary, summarizeFeatures } from "../../graph/features.js";
import type { FeatureSummary } from "../../graph/features.js";
import { parseCsv } from "../../graph/csv.js";
import { regress } from "../../graph/regression.js";
import type { RegressionKind } from "../../graph/regression.js";
import { downloadPng, downloadSvg } from "../../graph/export.js";
import { formatNumber } from "../../graph/format.js";
import type { DataPoint, GraphExpression, PlotConfig } from "../../graph/types.js";
import "../styles/graph.css";

interface RangeFields {
    xMin: string;
    xMax: string;
    yMin: string;
    yMax: string;
}

interface ParsedRange {
    x: [number, number];
    y: [number, number];
}

const DEFAULT_RANGES: RangeFields = {
    xMin: "-10",
    xMax: "10",
    yMin: "-10",
    yMax: "10",
};

const PALETTE = ["#00A6A6", "#FF8C00", "#0078D4", "#107C10", "#C42B1C", "#8a8a8a", "#E3008C"];

const PARAMETER_LETTERS = ["a", "b", "c"] as const;

let idCounter = 0;
const nextId = (): string => {
    idCounter += 1;
    return `expr-${idCounter}`;
};

const parseNumber = (value: string): number | null => {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
};

const validateRanges = (fields: RangeFields): string => {
    const xMin = parseNumber(fields.xMin);
    const xMax = parseNumber(fields.xMax);
    const yMin = parseNumber(fields.yMin);
    const yMax = parseNumber(fields.yMax);

    if (xMin === null || xMax === null || yMin === null || yMax === null) {
        return "Enter a number for each range.";
    }
    if (xMin >= xMax) return "X min must be less than x max.";
    if (yMin >= yMax) return "Y min must be less than y max.";
    return "";
};

const parseRanges = (fields: RangeFields): ParsedRange | null => {
    if (validateRanges(fields)) return null;
    return {
        x: [Number(fields.xMin), Number(fields.xMax)],
        y: [Number(fields.yMin), Number(fields.yMax)],
    };
};

const shortNumber = (value: number): string => String(Number(value.toFixed(2)));

const expandExpressions = (list: GraphExpression[]): GraphExpression[] => {
    const expanded: GraphExpression[] = [];
    for (const item of list) {
        const pieces = splitTopLevel(item.source, ",")
            .map((piece) => piece.trim())
            .filter(Boolean);
        if (pieces.length <= 1) {
            expanded.push(item);
            continue;
        }
        pieces.forEach((piece, index) => {
            expanded.push({
                ...item,
                id: index === 0 ? item.id : nextId(),
                source: piece,
            });
        });
    }
    return expanded;
};

function FeatureList({
    title,
    items,
}: {
    title: string;
    items: string[];
}): React.ReactElement | null {
    if (items.length === 0) return null;
    return (
        <div className="graph-features__group">
            <h2 className="graph-features__title">{title}</h2>
            <ul className="graph-features__list">
                {items.map((item, index) => (
                    <li key={`${item}-${index}`}>{item}</li>
                ))}
            </ul>
        </div>
    );
}

function FeaturesPanel({ summary }: { summary: FeatureSummary }): React.ReactElement {
    const hasAny =
        summary.intercepts.length > 0 ||
        summary.extrema.length > 0 ||
        summary.intersections.length > 0 ||
        summary.asymptotes.length > 0;
    return (
        <div className="graph-features" aria-label="Detected features">
            {hasAny ? (
                <>
                    <FeatureList title="Intercepts" items={summary.intercepts} />
                    <FeatureList title="Extrema" items={summary.extrema} />
                    <FeatureList title="Intersections" items={summary.intersections} />
                    <FeatureList title="Asymptotes" items={summary.asymptotes} />
                </>
            ) : (
                <p className="graph-features__empty">
                    No numeric features detected in the current window.
                </p>
            )}
            {summary.errors.map((message, index) => (
                <p className="graph-features__error" key={`${message}-${index}`}>
                    {message}
                </p>
            ))}
        </div>
    );
}

export function GraphPage(): React.ReactElement {
    const containerRef = useRef<HTMLDivElement>(null);
    const { error: plotError, plot } = useFunctionPlot(containerRef);

    const [expressions, setExpressions] = useState<GraphExpression[]>(() => [
        { id: nextId(), source: "x^2", color: PALETTE[0] ?? "#00A6A6", visible: true },
    ]);
    const [ranges, setRanges] = useState<RangeFields>(DEFAULT_RANGES);
    const [parameters, setParameters] = useState<Record<string, number>>({ a: 1, b: 1, c: 1 });
    const [animating, setAnimating] = useState(false);
    const [showFeatures, setShowFeatures] = useState(true);
    const [viewRevision, setViewRevision] = useState(0);
    const [csvText, setCsvText] = useState("");
    const [csvPoints, setCsvPoints] = useState<DataPoint[]>([]);
    const [csvError, setCsvError] = useState("");
    const [regressionKind, setRegressionKind] = useState<RegressionKind>("linear");
    const [exportNote, setExportNote] = useState("");

    const parsedRange = useMemo(() => parseRanges(ranges), [ranges]);
    const rangeMessage = useMemo(() => validateRanges(ranges), [ranges]);

    const usedParameters = useMemo(() => {
        const found = new Set<string>();
        for (const expression of expressions) {
            for (const letter of parseExpression(expression.source).parameters) {
                found.add(letter);
            }
        }
        return PARAMETER_LETTERS.filter((letter) => found.has(letter));
    }, [expressions]);

    const featureSummary = useMemo<FeatureSummary>(() => {
        if (!showFeatures || !parsedRange) return emptyFeatureSummary();
        try {
            return summarizeFeatures(expressions, parameters, parsedRange.x[0], parsedRange.x[1]);
        } catch {
            return emptyFeatureSummary();
        }
    }, [showFeatures, expressions, parameters, parsedRange]);

    const tableRows = useMemo(() => {
        if (!parsedRange) return [];
        const first = expressions.find((item) => item.visible && item.source.trim());
        if (!first) return [];
        const parsed = parseExpression(first.source);
        if (parsed.kind !== "explicit" || !parsed.primary) return [];
        const evaluate = createEvaluator(parsed.primary, "x", parameters);
        const steps = 10;
        const rows: { x: number; y: number }[] = [];
        for (let index = 0; index <= steps; index += 1) {
            const x = parsedRange.x[0] + ((parsedRange.x[1] - parsedRange.x[0]) * index) / steps;
            rows.push({ x, y: evaluate(x) });
        }
        return rows;
    }, [expressions, parameters, parsedRange]);

    const regression = useMemo(() => {
        if (csvPoints.length < 2) return null;
        return regress(csvPoints, regressionKind);
    }, [csvPoints, regressionKind]);

    const config = useMemo<PlotConfig | null>(() => {
        if (!parsedRange) return null;
        return {
            expressions,
            xRange: parsedRange.x,
            yRange: parsedRange.y,
            showGrid: true,
            showLabels: false,
            parameters,
            markers: showFeatures ? featureSummary.markers : [],
            points: csvPoints,
            regression:
                regression && !regression.error
                    ? {
                          fn: regression.expression.replace(/^y\s*=\s*/, ""),
                          color: "#C42B1C",
                      }
                    : null,
            viewRevision,
        };
    }, [
        expressions,
        parsedRange,
        parameters,
        showFeatures,
        featureSummary,
        csvPoints,
        regression,
        viewRevision,
    ]);

    useEffect(() => {
        if (config) plot(config);
    }, [config, plot]);

    useEffect(() => {
        if (!animating || usedParameters.length === 0) return;
        if (
            typeof window.matchMedia === "function" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
            return;
        }
        let handle = 0;
        const start = performance.now();
        let last = 0;
        const tick = (now: number): void => {
            if (now - last >= 50) {
                last = now;
                const time = (now - start) / 1000;
                setParameters((previous) => {
                    const next: Record<string, number> = { ...previous };
                    for (const letter of usedParameters) {
                        next[letter] = Number(
                            (2 * Math.sin(time + letter.charCodeAt(0))).toFixed(3),
                        );
                    }
                    return next;
                });
            }
            handle = requestAnimationFrame(tick);
        };
        handle = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(handle);
    }, [animating, usedParameters]);

    const updateExpression = (id: string, patch: Partial<GraphExpression>): void => {
        setExpressions((current) =>
            current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        );
    };

    const addExpression = (): void => {
        setExpressions((current) => [
            ...current,
            {
                id: nextId(),
                source: "",
                color: PALETTE[current.length % PALETTE.length] ?? "#00A6A6",
                visible: true,
            },
        ]);
    };

    const removeExpression = (id: string): void => {
        setExpressions((current) => {
            const next = current.filter((item) => item.id !== id);
            return next.length
                ? next
                : [{ id: nextId(), source: "", color: PALETTE[0] ?? "#00A6A6", visible: true }];
        });
    };

    const applyExpressions = (): void => {
        setExpressions((current) => expandExpressions(current));
    };

    const updateRange = (key: keyof RangeFields, value: string): void => {
        setRanges((current) => ({ ...current, [key]: value }));
    };

    const zoomView = (factor: number): void => {
        setRanges((current) => {
            const parsed = parseRanges(current);
            if (!parsed) return current;
            const [x0, x1] = parsed.x;
            const [y0, y1] = parsed.y;
            const centerX = (x0 + x1) / 2;
            const centerY = (y0 + y1) / 2;
            const halfX = ((x1 - x0) * factor) / 2;
            const halfY = ((y1 - y0) * factor) / 2;
            return {
                xMin: shortNumber(centerX - halfX),
                xMax: shortNumber(centerX + halfX),
                yMin: shortNumber(centerY - halfY),
                yMax: shortNumber(centerY + halfY),
            };
        });
        setViewRevision((revision) => revision + 1);
    };

    const resetView = (): void => {
        setRanges(DEFAULT_RANGES);
        setViewRevision((revision) => revision + 1);
    };

    const applyCsv = (): void => {
        const result = parseCsv(csvText);
        setCsvPoints(result.points);
        setCsvError(result.error);
    };

    const clearCsv = (): void => {
        setCsvPoints([]);
        setCsvError("");
    };

    const exportSvg = (): void => {
        const container = containerRef.current;
        const ok = container ? downloadSvg(container, "graph.svg") : false;
        setExportNote(ok ? "SVG exported." : "Nothing to export yet.");
    };

    const exportPng = async (): Promise<void> => {
        const container = containerRef.current;
        const ok = container ? await downloadPng(container, "graph.png") : false;
        setExportNote(ok ? "PNG exported." : "Could not export the plot.");
    };

    const rangeFields: { key: keyof RangeFields; label: string }[] = [
        { key: "xMin", label: "X min" },
        { key: "xMax", label: "X max" },
        { key: "yMin", label: "Y min" },
        { key: "yMax", label: "Y max" },
    ];

    const isEmpty = expressions.every((item) => !item.source.trim());

    return (
        <div className="page graph-page">
            <PageHeader title="Graph" subtitle="Plot functions and explore them." />

            <section className="graph-controls" aria-label="Plot settings">
                <div className="graph-controls__row">
                    <Button appearance="primary" onClick={applyExpressions}>
                        Plot
                    </Button>
                    <Button icon={<AddRegular />} onClick={addExpression}>
                        Add expression
                    </Button>
                    <Checkbox
                        label="Feature detection"
                        checked={showFeatures}
                        onChange={(_, data) => setShowFeatures(Boolean(data.checked))}
                    />
                </div>

                <div className="graph-expression-list">
                    {expressions.map((expression, index) => (
                        <div className="graph-expression-row" key={expression.id}>
                            <Checkbox
                                checked={expression.visible}
                                onChange={(_, data) =>
                                    updateExpression(expression.id, {
                                        visible: Boolean(data.checked),
                                    })
                                }
                                aria-label={`Show expression ${index + 1}`}
                            />
                            <Input
                                className="graph-expression-input"
                                value={expression.source}
                                placeholder={index === 0 ? "x^2" : "sin(x)"}
                                aria-label={index === 0 ? "Functions" : `Expression ${index + 1}`}
                                onChange={(_, data) =>
                                    updateExpression(expression.id, { source: data.value })
                                }
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") applyExpressions();
                                }}
                            />
                            <input
                                type="color"
                                className="graph-expression-color"
                                value={expression.color}
                                aria-label={`Color expression ${index + 1}`}
                                onChange={(event) =>
                                    updateExpression(expression.id, {
                                        color: event.target.value,
                                    })
                                }
                            />
                            <Button
                                appearance="subtle"
                                size="small"
                                icon={<DeleteRegular />}
                                aria-label={`Remove expression ${index + 1}`}
                                onClick={() => removeExpression(expression.id)}
                            />
                        </div>
                    ))}
                </div>

                {usedParameters.length > 0 ? (
                    <div className="graph-parameters">
                        {usedParameters.map((letter) => (
                            <Field
                                key={letter}
                                label={`${letter} = ${formatNumber(parameters[letter] ?? 1, 2)}`}
                            >
                                <Slider
                                    min={-5}
                                    max={5}
                                    step={0.01}
                                    value={parameters[letter] ?? 1}
                                    aria-label={`Parameter ${letter}`}
                                    onChange={(_, data) =>
                                        setParameters((previous) => ({
                                            ...previous,
                                            [letter]: data.value,
                                        }))
                                    }
                                />
                            </Field>
                        ))}
                        <Button
                            appearance="subtle"
                            icon={animating ? <StopRegular /> : <PlayRegular />}
                            onClick={() => setAnimating((value) => !value)}
                        >
                            {animating ? "Stop" : "Animate"}
                        </Button>
                    </div>
                ) : null}

                <div className="graph-ranges">
                    {rangeFields.map((field) => (
                        <Field key={field.key} label={field.label}>
                            <Input
                                type="number"
                                value={ranges[field.key]}
                                onChange={(_, data) => updateRange(field.key, data.value)}
                            />
                        </Field>
                    ))}
                </div>

                {rangeMessage ? (
                    <StateMessage kind="error" title="Check the ranges" detail={rangeMessage} />
                ) : null}
                {plotError ? (
                    <StateMessage kind="error" title="Could not plot that" detail={plotError} />
                ) : null}
            </section>

            <ResultCard
                label="Plot"
                actions={
                    <>
                        <Button
                            appearance="subtle"
                            size="small"
                            icon={<ZoomInRegular />}
                            aria-label="Zoom in"
                            onClick={() => zoomView(0.8)}
                        />
                        <Button
                            appearance="subtle"
                            size="small"
                            icon={<ZoomOutRegular />}
                            aria-label="Zoom out"
                            onClick={() => zoomView(1.25)}
                        />
                        <Button
                            appearance="subtle"
                            size="small"
                            icon={<ArrowResetRegular />}
                            onClick={resetView}
                        >
                            Reset view
                        </Button>
                        <Button appearance="subtle" size="small" onClick={exportSvg}>
                            Export SVG
                        </Button>
                        <Button
                            appearance="subtle"
                            size="small"
                            onClick={() => {
                                void exportPng();
                            }}
                        >
                            Export PNG
                        </Button>
                    </>
                }
            >
                <div className="graph-plot">
                    <div ref={containerRef} className="graph-plot__canvas" />
                    <span className="graph-plot__axis graph-plot__axis--x" aria-hidden="true">
                        x
                    </span>
                    <span className="graph-plot__axis graph-plot__axis--y" aria-hidden="true">
                        y
                    </span>
                    {isEmpty ? (
                        <div className="graph-plot__empty">
                            <StateMessage
                                kind="empty"
                                title="Nothing to plot"
                                detail="Enter a function like x^2 or sin(x)."
                            />
                        </div>
                    ) : null}
                </div>
                <p className="graph-plot__hint">
                    Hover the plot to trace a curve. Drag to pan, scroll to zoom.
                    {exportNote ? ` ${exportNote}` : ""}
                </p>
            </ResultCard>

            <div className="graph-panels">
                <ResultCard label="Detected features">
                    <FeaturesPanel summary={featureSummary} />
                </ResultCard>

                <ResultCard label="Table of values">
                    {tableRows.length ? (
                        <table className="graph-table">
                            <thead>
                                <tr>
                                    <th scope="col">x</th>
                                    <th scope="col">y</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tableRows.map((row, index) => (
                                    <tr key={index}>
                                        <td>{formatNumber(row.x, 2)}</td>
                                        <td>{formatNumber(row.y, 3)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="graph-features__empty">Nothing to tabulate.</p>
                    )}
                </ResultCard>

                <ResultCard label="Data & regression">
                    <Field label="CSV data (x,y per row)">
                        <textarea
                            className="graph-csv__input"
                            value={csvText}
                            aria-label="CSV data"
                            placeholder={"x,y\n1,2\n2,4\n3,9"}
                            onChange={(event) => setCsvText(event.target.value)}
                        />
                    </Field>
                    <div className="graph-csv__actions">
                        <Button onClick={applyCsv}>Add data</Button>
                        <Button appearance="subtle" onClick={clearCsv}>
                            Clear data
                        </Button>
                        <Field label="Regression">
                            <select
                                className="graph-select"
                                aria-label="Regression"
                                value={regressionKind}
                                onChange={(event) =>
                                    setRegressionKind(event.target.value as RegressionKind)
                                }
                            >
                                <option value="linear">Linear</option>
                                <option value="quadratic">Quadratic</option>
                                <option value="exponential">Exponential</option>
                            </select>
                        </Field>
                    </div>
                    {csvError ? (
                        <StateMessage kind="error" title="Check the data" detail={csvError} />
                    ) : null}
                    {regression && !regression.error ? (
                        <p className="graph-csv__fit">
                            {regression.expression} · R² = {formatNumber(regression.r2, 4)}
                        </p>
                    ) : null}
                    {regression?.error ? (
                        <p className="graph-csv__fit">{regression.error}</p>
                    ) : null}
                </ResultCard>
            </div>
        </div>
    );
}
