import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    Button,
    Checkbox,
    Dropdown,
    Field,
    Input,
    List,
    ListItem,
    Option,
    Slider,
    Table,
    TableBody,
    TableCell,
    TableHeader,
    TableHeaderCell,
    TableRow,
    Text,
    Textarea,
} from "@fluentui/react-components";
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
import { parseCsv, toCsv } from "../../graph/csv.js";
import { regress } from "../../graph/regression.js";
import type { RegressionKind } from "../../graph/regression.js";
import { downloadCsv, downloadPng, downloadSvg } from "../../graph/export.js";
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

interface ParameterRange {
    min: string;
    max: string;
    step: string;
}

const DEFAULT_PARAMETER_RANGE: ParameterRange = { min: "-5", max: "5", step: "0.01" };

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

const resolveParameterRange = (
    range: ParameterRange,
): { min: number; max: number; step: number } => {
    const min = parseNumber(range.min) ?? -5;
    const max = parseNumber(range.max) ?? 5;
    const step = parseNumber(range.step) ?? 0.01;
    if (!(min < max) || !(step > 0)) return { min: -5, max: 5, step: 0.01 };
    return { min, max, step };
};

const TABLE_STEPS = 10;

const shortNumber = (value: number): string => String(Number(value.toPrecision(6)));

/** Empty cell instead of the literal "undefined" for poles in exported CSV. */
const csvNumber = (value: number, digits: number): string =>
    Number.isFinite(value) ? formatNumber(value, digits) : "";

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
            <Text as="h2" weight="semibold" className="graph-features__title">
                {title}
            </Text>
            <List className="graph-features__list">
                {items.map((item, index) => (
                    <ListItem key={`${item}-${index}`}>{item}</ListItem>
                ))}
            </List>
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
        <div className="graph-features" role="group" aria-label="Detected features">
            {hasAny ? (
                <>
                    <FeatureList title="Intercepts" items={summary.intercepts} />
                    <FeatureList title="Extrema" items={summary.extrema} />
                    <FeatureList title="Intersections" items={summary.intersections} />
                    <FeatureList title="Asymptotes" items={summary.asymptotes} />
                </>
            ) : (
                <Text as="p" className="graph-features__empty">
                    No numeric features detected in the current window.
                </Text>
            )}
            {summary.errors.map((message, index) => (
                <Text as="p" className="graph-features__error" key={`${message}-${index}`}>
                    {message}
                </Text>
            ))}
        </div>
    );
}

export function GraphPage(): React.ReactElement {
    const containerRef = useRef<HTMLDivElement>(null);

    const [expressions, setExpressions] = useState<GraphExpression[]>(() => [
        { id: nextId(), source: "x^2", color: PALETTE[0] ?? "#00A6A6", visible: true },
    ]);
    const [ranges, setRanges] = useState<RangeFields>(DEFAULT_RANGES);
    const [parameters, setParameters] = useState<Record<string, number>>({ a: 1, b: 1, c: 1 });
    const [parameterRanges, setParameterRanges] = useState<Record<string, ParameterRange>>({
        a: { ...DEFAULT_PARAMETER_RANGE },
        b: { ...DEFAULT_PARAMETER_RANGE },
        c: { ...DEFAULT_PARAMETER_RANGE },
    });
    const [traceX, setTraceX] = useState<number | null>(null);
    const handleViewChange = useCallback((x: [number, number], y: [number, number]): void => {
        const next: RangeFields = {
            xMin: shortNumber(x[0]),
            xMax: shortNumber(x[1]),
            yMin: shortNumber(y[0]),
            yMax: shortNumber(y[1]),
        };
        setRanges((current) =>
            current.xMin === next.xMin &&
            current.xMax === next.xMax &&
            current.yMin === next.yMin &&
            current.yMax === next.yMax
                ? current
                : next,
        );
    }, []);
    const { error: plotError, plot } = useFunctionPlot(containerRef, setTraceX, handleViewChange);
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
    const parameterBounds = useMemo(() => {
        const bounds: Record<string, { min: number; max: number; step: number }> = {};
        for (const letter of PARAMETER_LETTERS) {
            bounds[letter] = resolveParameterRange(
                parameterRanges[letter] ?? DEFAULT_PARAMETER_RANGE,
            );
        }
        return bounds;
    }, [parameterRanges]);

    const effectiveParameters = useMemo(() => {
        const next: Record<string, number> = { ...parameters };
        for (const letter of PARAMETER_LETTERS) {
            const bounds = parameterBounds[letter];
            if (!bounds) continue;
            next[letter] = Math.min(Math.max(next[letter] ?? 1, bounds.min), bounds.max);
        }
        return next;
    }, [parameters, parameterBounds]);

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
            return summarizeFeatures(
                expressions,
                effectiveParameters,
                parsedRange.x[0],
                parsedRange.x[1],
            );
        } catch {
            return emptyFeatureSummary();
        }
    }, [showFeatures, expressions, effectiveParameters, parsedRange]);

    const tableXs = useMemo(() => {
        if (!parsedRange) return [];
        const [xMin, xMax] = parsedRange.x;
        return Array.from(
            { length: TABLE_STEPS + 1 },
            (_, index) => xMin + ((xMax - xMin) * index) / TABLE_STEPS,
        );
    }, [parsedRange]);

    const tableColumns = useMemo(() => {
        if (!parsedRange) return [];
        const columns: {
            id: string;
            label: string;
            color: string;
            evaluate: (x: number) => number;
            values: number[];
        }[] = [];
        for (const expression of expressions) {
            if (!expression.visible || !expression.source.trim()) continue;
            const parsed = parseExpression(expression.source);
            if (parsed.kind !== "explicit" || !parsed.primary) continue;
            const evaluate = createEvaluator(parsed.primary, "x", effectiveParameters);
            columns.push({
                id: expression.id,
                label: expression.source,
                color: expression.color,
                evaluate,
                values: tableXs.map((x) => evaluate(x)),
            });
        }
        return columns;
    }, [expressions, effectiveParameters, parsedRange, tableXs]);

    const traceReadout = useMemo(() => {
        if (traceX === null || tableColumns.length === 0) return "";
        const parts = tableColumns.map(
            (column) => `${column.label}: ${formatNumber(column.evaluate(traceX), 3)}`,
        );
        return `x = ${formatNumber(traceX, 2)}, ${parts.join(", ")}`;
    }, [traceX, tableColumns]);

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
            parameters: effectiveParameters,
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
        effectiveParameters,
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
                        const bounds =
                            parameterBounds[letter] ??
                            resolveParameterRange(DEFAULT_PARAMETER_RANGE);
                        const midpoint = (bounds.min + bounds.max) / 2;
                        const amplitude = (bounds.max - bounds.min) / 2;
                        next[letter] = Number(
                            (midpoint + amplitude * Math.sin(time + letter.charCodeAt(0))).toFixed(
                                3,
                            ),
                        );
                    }
                    return next;
                });
            }
            handle = requestAnimationFrame(tick);
        };
        handle = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(handle);
    }, [animating, usedParameters, parameterBounds]);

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

    const updateParameterRange = (
        letter: string,
        key: keyof ParameterRange,
        value: string,
    ): void => {
        setParameterRanges((current) => ({
            ...current,
            [letter]: {
                ...(current[letter] ?? DEFAULT_PARAMETER_RANGE),
                [key]: value,
            },
        }));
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
        try {
            const container = containerRef.current;
            const ok = container ? downloadSvg(container, "graph.svg") : false;
            setExportNote(ok ? "SVG exported." : "Nothing to export yet.");
        } catch {
            setExportNote("Could not export the graph.");
        }
    };

    const exportPng = async (): Promise<void> => {
        const container = containerRef.current;
        const ok = container ? await downloadPng(container, "graph.png") : false;
        setExportNote(ok ? "PNG exported." : "Could not export the plot.");
    };

    const exportTableCsv = (): void => {
        if (tableColumns.length === 0) {
            setExportNote("Nothing to export in the table.");
            return;
        }
        const content = toCsv(
            ["x", ...tableColumns.map((column) => column.label)],
            tableXs.map((x, index) => [
                csvNumber(x, 4),
                ...tableColumns.map((column) => csvNumber(column.values[index] ?? NaN, 4)),
            ]),
        );
        try {
            downloadCsv(content, "table.csv");
            setExportNote("Table exported as CSV.");
        } catch {
            setExportNote("Could not export the table.");
        }
    };

    const rangeFields: { key: keyof RangeFields; label: string }[] = [
        { key: "xMin", label: "X min" },
        { key: "xMax", label: "X max" },
        { key: "yMin", label: "Y min" },
        { key: "yMax", label: "Y max" },
    ];

    const isEmpty = expressions.every((item) => !item.source.trim()) && csvPoints.length === 0;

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
                        {usedParameters.map((letter) => {
                            const bounds =
                                parameterBounds[letter] ??
                                resolveParameterRange(DEFAULT_PARAMETER_RANGE);
                            const fields = parameterRanges[letter] ?? DEFAULT_PARAMETER_RANGE;
                            const value = effectiveParameters[letter] ?? 1;
                            return (
                                <Field key={letter} label={`${letter} = ${formatNumber(value, 2)}`}>
                                    <Slider
                                        min={bounds.min}
                                        max={bounds.max}
                                        step={bounds.step}
                                        value={value}
                                        aria-label={`Parameter ${letter}`}
                                        onChange={(_, data) =>
                                            setParameters((previous) => ({
                                                ...previous,
                                                [letter]: data.value,
                                            }))
                                        }
                                    />
                                    <div className="graph-parameter-range">
                                        {(["min", "max", "step"] as const).map((key) => (
                                            <Input
                                                key={key}
                                                type="number"
                                                size="small"
                                                aria-label={`${letter} ${key}`}
                                                value={fields[key]}
                                                onChange={(_, data) =>
                                                    updateParameterRange(letter, key, data.value)
                                                }
                                            />
                                        ))}
                                    </div>
                                </Field>
                            );
                        })}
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
                    <div className="graph-plot__actions">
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
                                void exportPng().catch(() =>
                                    setExportNote("Could not export the plot."),
                                );
                            }}
                        >
                            Export PNG
                        </Button>
                    </div>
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
                <Text as="p" className="graph-plot__hint">
                    Hover the plot to trace a curve. Drag to pan, scroll to zoom.
                    {exportNote ? ` ${exportNote}` : ""}
                </Text>
            </ResultCard>

            <div className="graph-panels">
                <ResultCard label="Detected features">
                    <FeaturesPanel summary={featureSummary} />
                </ResultCard>

                <ResultCard
                    label="Table of values"
                    actions={
                        <Button
                            appearance="subtle"
                            size="small"
                            onClick={exportTableCsv}
                            disabled={tableColumns.length === 0}
                        >
                            Export CSV
                        </Button>
                    }
                >
                    {tableColumns.length ? (
                        <>
                            <Text as="p" className="graph-trace" aria-live="polite">
                                {traceReadout || "Hover a row or the plot to trace values."}
                            </Text>
                            <div className="graph-table-wrap">
                                <Table className="graph-table" aria-label="Table of values">
                                    <TableHeader>
                                        <TableRow>
                                            <TableHeaderCell scope="col">x</TableHeaderCell>
                                            {tableColumns.map((column) => (
                                                <TableHeaderCell
                                                    key={column.id}
                                                    scope="col"
                                                    style={{ color: column.color }}
                                                >
                                                    {column.label}
                                                </TableHeaderCell>
                                            ))}
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {tableXs.map((x, index) => (
                                            <TableRow
                                                key={index}
                                                tabIndex={0}
                                                onMouseEnter={() => setTraceX(x)}
                                                onMouseLeave={() => setTraceX(null)}
                                                onFocus={() => setTraceX(x)}
                                                onBlur={() => setTraceX(null)}
                                            >
                                                <TableCell>{formatNumber(x, 2)}</TableCell>
                                                {tableColumns.map((column) => (
                                                    <TableCell key={column.id}>
                                                        {formatNumber(
                                                            column.values[index] ?? NaN,
                                                            3,
                                                        )}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </>
                    ) : (
                        <Text as="p" className="graph-features__empty">
                            Nothing to tabulate.
                        </Text>
                    )}
                </ResultCard>

                <ResultCard label="Data & regression">
                    <Field label="CSV data (x,y per row)">
                        <Textarea
                            value={csvText}
                            aria-label="CSV data"
                            placeholder={"x,y\n1,2\n2,4\n3,9"}
                            style={{ width: "100%", minHeight: 92 }}
                            onChange={(_, data) => setCsvText(data.value)}
                        />
                    </Field>
                    <div className="graph-csv__actions">
                        <Button onClick={applyCsv}>Add data</Button>
                        <Button appearance="subtle" onClick={clearCsv}>
                            Clear data
                        </Button>
                        <Field label="Regression">
                            <Dropdown
                                selectedOptions={[regressionKind]}
                                value={
                                    regressionKind.charAt(0).toUpperCase() + regressionKind.slice(1)
                                }
                                onOptionSelect={(_, data) => {
                                    if (data.optionValue) {
                                        setRegressionKind(data.optionValue as RegressionKind);
                                    }
                                }}
                            >
                                <Option value="linear">Linear</Option>
                                <Option value="quadratic">Quadratic</Option>
                                <Option value="exponential">Exponential</Option>
                            </Dropdown>
                        </Field>
                    </div>
                    {csvError ? (
                        <StateMessage kind="error" title="Check the data" detail={csvError} />
                    ) : null}
                    {regression && !regression.error ? (
                        <Text as="p" className="graph-csv__fit">
                            {regression.expression}, R² = {formatNumber(regression.r2, 4)}
                        </Text>
                    ) : null}
                    {regression?.error ? (
                        <Text as="p" className="graph-csv__fit">
                            {regression.error}
                        </Text>
                    ) : null}
                </ResultCard>
            </div>
        </div>
    );
}
