import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
    Button,
    Card,
    Checkbox,
    ColorArea,
    ColorPicker,
    ColorSlider,
    Dialog,
    DialogBody,
    DialogContent,
    DialogSurface,
    DialogTitle,
    Divider,
    Dropdown,
    Field,
    Input,
    Link,
    List,
    ListItem,
    Option,
    Popover,
    PopoverSurface,
    PopoverTrigger,
    Slider,
    Subtitle2,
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
import type { FeatureSummary } from "../../graph/features.js";
import type { GraphMessage } from "../../graph/messages.js";
import { parseCsv, toCsv } from "../../graph/csv.js";
import { regress } from "../../graph/regression.js";
import type { RegressionKind } from "../../graph/regression.js";
import { downloadCsv, downloadPng, downloadSvg } from "../../graph/export.js";
import { formatNumber } from "../../graph/format.js";
import { clampPoint, defaultPoints, polygonMetrics } from "../../graph/geometry.js";
import type { ShapeKind, Vec2 } from "../../graph/geometry.js";
import { traceStore } from "../../graph/traceStore.js";
import { createFeatureAnalyzer } from "../../graph/analysisClient.js";
import type { FeatureAnalyzer } from "../../graph/analysisClient.js";
import { findRoots } from "../../engine/numeric.js";
import { useI18n } from "../../i18n/I18nProvider.js";
import { useLocalizedHref } from "../../i18n/useLocalizedHref.js";
import { useWorkspace } from "../../session/workspace.js";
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

interface TableColumn {
    id: string;
    label: string;
    color: string;
    /** Normalized single-variable expression behind the column. */
    fn: string;
    evaluate: (x: number) => number;
    values: number[];
}

const DEFAULT_PARAMETER_RANGE: ParameterRange = { min: "-5", max: "5", step: "0.01" };

const DEFAULT_RANGES: RangeFields = {
    xMin: "-10",
    xMax: "10",
    yMin: "-10",
    yMax: "10",
};

const PALETTE = ["#00A6A6", "#FF8C00", "#0078D4", "#107C10", "#C42B1C", "#8a8a8a", "#E3008C"];

interface Hsv {
    h: number;
    s: number;
    v: number;
}

export function hexToHsv(hex: string): Hsv {
    const value = hex.replace("#", "");
    const r = parseInt(value.slice(0, 2), 16) / 255;
    const g = parseInt(value.slice(2, 4), 16) / 255;
    const b = parseInt(value.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    let h = 0;
    if (delta !== 0) {
        if (max === r) h = ((g - b) / delta) % 6;
        else if (max === g) h = (b - r) / delta + 2;
        else h = (r - g) / delta + 4;
        h = (h * 60 + 360) % 360;
    }
    return { h, s: max === 0 ? 0 : delta / max, v: max };
}

export function hsvToHex({ h, s, v }: Hsv): string {
    const chroma = v * s;
    const x = chroma * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - chroma;
    const [r, g, b] =
        h < 60
            ? [chroma, x, 0]
            : h < 120
              ? [x, chroma, 0]
              : h < 180
                ? [0, chroma, x]
                : h < 240
                  ? [0, x, chroma]
                  : h < 300
                    ? [x, 0, chroma]
                    : [chroma, 0, x];
    const channel = (part: number): string =>
        Math.round((part + m) * 255)
            .toString(16)
            .padStart(2, "0");
    return `#${channel(r)}${channel(g)}${channel(b)}`;
}

const PARAMETER_LETTERS = ["a", "b", "c"] as const;

const PARAMETER_BOUND_KEYS = {
    min: "graph.parameterMin",
    max: "graph.parameterMax",
    step: "graph.parameterStep",
} as const;

const REGRESSION_LABEL_KEYS: Record<RegressionKind, string> = {
    linear: "graph.data.linear",
    quadratic: "graph.data.quadratic",
    exponential: "graph.data.exponential",
};

const EMPTY_SUMMARY: FeatureSummary = {
    intercepts: [],
    extrema: [],
    intersections: [],
    asymptotes: [],
    markers: [],
    errors: [],
};

const GEOMETRY_GRID = 120;
const GEOMETRY_SCALE = 20;
const GEOMETRY_EXTENT = 5;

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

/** Returns a message key, or "" when the ranges are valid. */
const validateRanges = (fields: RangeFields): string => {
    const xMin = parseNumber(fields.xMin);
    const xMax = parseNumber(fields.xMax);
    const yMin = parseNumber(fields.yMin);
    const yMax = parseNumber(fields.yMax);

    if (xMin === null || xMax === null || yMin === null || yMax === null) {
        return "graph.ranges.numbers";
    }
    if (xMin >= xMax) return "graph.ranges.xOrder";
    if (yMin >= yMax) return "graph.ranges.yOrder";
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

const GRAPH_SEED_HANDLED_KEY = "kalveriel-graph-seed";

function readHandledGraphSeed(): number | null {
    try {
        const raw = sessionStorage.getItem(GRAPH_SEED_HANDLED_KEY);
        return raw ? Number(raw) : null;
    } catch {
        return null;
    }
}

function writeHandledGraphSeed(revision: number): void {
    try {
        sessionStorage.setItem(GRAPH_SEED_HANDLED_KEY, String(revision));
    } catch {
        // Storage can be unavailable; the in-memory ref still guards this mount.
    }
}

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
    items: GraphMessage[];
}): React.ReactElement | null {
    const { t } = useI18n();
    if (items.length === 0) return null;
    return (
        <div className="graph-features__group">
            <Text as="h2" weight="semibold" className="graph-features__title">
                {title}
            </Text>
            <List className="graph-features__list">
                {items.map((item, index) => (
                    <ListItem key={`${item.key}-${index}`}>{t(item.key, item.params)}</ListItem>
                ))}
            </List>
        </div>
    );
}

function FeaturesPanel({ summary }: { summary: FeatureSummary }): React.ReactElement {
    const { t } = useI18n();
    const hasAny =
        summary.intercepts.length > 0 ||
        summary.extrema.length > 0 ||
        summary.intersections.length > 0 ||
        summary.asymptotes.length > 0;
    return (
        <div className="graph-features" role="group" aria-label={t("graph.features.aria")}>
            {hasAny ? (
                <>
                    <FeatureList
                        title={t("graph.features.intercepts")}
                        items={summary.intercepts}
                    />
                    <FeatureList title={t("graph.features.extrema")} items={summary.extrema} />
                    <FeatureList
                        title={t("graph.features.intersections")}
                        items={summary.intersections}
                    />
                    <FeatureList
                        title={t("graph.features.asymptotes")}
                        items={summary.asymptotes}
                    />
                </>
            ) : (
                <Text as="p" className="graph-features__empty">
                    {t("graph.features.empty")}
                </Text>
            )}
            {summary.errors.map((message, index) => (
                <Text as="p" className="graph-features__error" key={`${message.key}-${index}`}>
                    {t(message.key, message.params)}
                </Text>
            ))}
        </div>
    );
}

/**
 * Leaf subscriber of the trace store: pointer moves update this component
 * only, never the page around it.
 */
function TraceReadout({ columns }: { columns: TableColumn[] }): React.ReactElement {
    const { t } = useI18n();
    const traceX = useSyncExternalStore(traceStore.subscribe, traceStore.get, traceStore.get);

    if (traceX === null || columns.length === 0) {
        return (
            <Text as="p" className="graph-trace" aria-live="polite">
                {t("graph.table.traceHint")}
            </Text>
        );
    }

    const parts = columns.map(
        (column) => `${column.label}: ${formatNumber(column.evaluate(traceX), 3)}`,
    );
    const first = columns[0]!;
    const step = Math.max(1e-6, Math.abs(traceX) * 1e-6);
    const slope = (first.evaluate(traceX + step) - first.evaluate(traceX - step)) / (2 * step);
    const tangent = Number.isFinite(slope)
        ? ` · ${t("graph.tangent.slope")} ${formatNumber(slope, 3)}`
        : "";

    return (
        <Text as="p" className="graph-trace" aria-live="polite">
            {`x = ${formatNumber(traceX, 2)}, ${parts.join(", ")}${tangent}`}
        </Text>
    );
}

/**
 * Owns one function-plot instance. Rendered either in the page or inside the
 * present-mode dialog, never both, so there is only ever one chart.
 */
function PlotSection({
    config,
    empty,
    exportNote,
    present,
    tangent,
    onTrace,
    onViewChange,
    onZoomIn,
    onZoomOut,
    onReset,
    onExportSvg,
    onExportPng,
}: {
    config: PlotConfig | null;
    empty: boolean;
    exportNote: string;
    present: boolean;
    tangent: (x: number) => { y: number; slope: number } | null;
    onTrace: (x: number | null) => void;
    onViewChange: (x: [number, number], y: [number, number]) => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onReset: () => void;
    onExportSvg: (container: HTMLElement | null) => void;
    onExportPng: (container: HTMLElement | null) => void;
}): React.ReactElement {
    const containerRef = useRef<HTMLDivElement>(null);
    const { t } = useI18n();
    const { error, plot } = useFunctionPlot(containerRef, onTrace, onViewChange, tangent);

    useEffect(() => {
        if (config) plot(config);
    }, [config, plot]);

    return (
        <ResultCard
            label={t("graph.plotCard")}
            actions={
                <div className="graph-plot__actions">
                    <Button
                        appearance="subtle"
                        size="small"
                        icon={<ZoomInRegular />}
                        aria-label={t("graph.zoomIn")}
                        onClick={onZoomIn}
                    />
                    <Button
                        appearance="subtle"
                        size="small"
                        icon={<ZoomOutRegular />}
                        aria-label={t("graph.zoomOut")}
                        onClick={onZoomOut}
                    />
                    <Button
                        appearance="subtle"
                        size="small"
                        icon={<ArrowResetRegular />}
                        onClick={onReset}
                    >
                        {t("graph.resetView")}
                    </Button>
                    <Button
                        appearance="subtle"
                        size="small"
                        onClick={() => onExportSvg(containerRef.current)}
                    >
                        {t("graph.exportSvg")}
                    </Button>
                    <Button
                        appearance="subtle"
                        size="small"
                        onClick={() => onExportPng(containerRef.current)}
                    >
                        {t("graph.exportPng")}
                    </Button>
                </div>
            }
        >
            <div className="graph-plot">
                <div ref={containerRef} className="graph-plot__canvas" />
                <Text className="graph-plot__axis graph-plot__axis--x" aria-hidden="true">
                    x
                </Text>
                <Text className="graph-plot__axis graph-plot__axis--y" aria-hidden="true">
                    y
                </Text>
                {empty ? (
                    <div className="graph-plot__empty">
                        <StateMessage
                            kind="empty"
                            title={t("graph.empty.title")}
                            detail={t("graph.empty.detail")}
                        />
                    </div>
                ) : null}
            </div>
            {error ? (
                <StateMessage kind="error" title={t("graph.plot.failed")} detail={t(error)} />
            ) : null}
            <Text as="p" className="graph-plot__hint">
                {t("graph.plotHint")}
                {exportNote ? ` ${t(exportNote)}` : ""}
                {present ? ` ${t("graph.presentHint")}` : ""}
            </Text>
        </ResultCard>
    );
}

export function GraphPage(): React.ReactElement {
    const { t } = useI18n();
    const localizedHref = useLocalizedHref();
    const workspace = useWorkspace();

    const [expressions, setExpressions] = useState<GraphExpression[]>(() => [
        { id: nextId(), source: "x^2", color: PALETTE[0]!, visible: true },
    ]);
    const [ranges, setRanges] = useState<RangeFields>(DEFAULT_RANGES);
    const [parameters, setParameters] = useState<Record<string, number>>({ a: 1, b: 1, c: 1 });
    const [parameterRanges, setParameterRanges] = useState<Record<string, ParameterRange>>({
        a: { ...DEFAULT_PARAMETER_RANGE },
        b: { ...DEFAULT_PARAMETER_RANGE },
        c: { ...DEFAULT_PARAMETER_RANGE },
    });
    const [featureSummary, setFeatureSummary] = useState<FeatureSummary>(EMPTY_SUMMARY);
    const analyzerRef = useRef<FeatureAnalyzer | null>(null);
    const [traceLocked, setTraceLocked] = useState(false);
    const [present, setPresent] = useState(false);
    const [shadeEnabled, setShadeEnabled] = useState(false);
    const [shadeFrom, setShadeFrom] = useState("0");
    const [shadeTo, setShadeTo] = useState("2");
    const [shapeKind, setShapeKind] = useState<ShapeKind>("triangle");
    const [shapePoints, setShapePoints] = useState<Vec2[]>(() => defaultPoints("triangle"));
    const dragIndexRef = useRef<number | null>(null);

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
            bounds[letter] = resolveParameterRange(parameterRanges[letter]!);
        }
        return bounds;
    }, [parameterRanges]);

    const effectiveParameters = useMemo(() => {
        const next: Record<string, number> = { ...parameters };
        for (const letter of PARAMETER_LETTERS) {
            const bounds = parameterBounds[letter]!;
            next[letter] = Math.min(Math.max(next[letter]!, bounds.min), bounds.max);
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

    // Hand off expressions sent from Solve (or another section) exactly once
    // per workspace revision. The handled revision survives a remount so the
    // seed cannot overwrite edits made after it was applied.
    const workspaceRevision = useRef<number | null>(readHandledGraphSeed());
    useEffect(() => {
        const seed = workspace.graph;
        if (!seed || seed.revision === workspaceRevision.current) return;
        workspaceRevision.current = seed.revision;
        writeHandledGraphSeed(seed.revision);
        setExpressions(
            seed.expressions.map((source, index) => ({
                id: nextId(),
                source,
                color: PALETTE[index % PALETTE.length]!,
                visible: true,
            })),
        );
    }, [workspace.graph]);

    useEffect(() => {
        if (!showFeatures || !parsedRange) return;
        if (!analyzerRef.current) {
            analyzerRef.current = createFeatureAnalyzer(setFeatureSummary);
        }
        analyzerRef.current.request({
            expressions,
            scope: effectiveParameters,
            min: parsedRange.x[0],
            max: parsedRange.x[1],
        });
    }, [showFeatures, expressions, effectiveParameters, parsedRange]);

    // A stale summary from before the toggle was turned off must not leak back
    // into the plot, so the active value is derived instead of reset in an effect.
    const activeSummary = showFeatures && parsedRange ? featureSummary : EMPTY_SUMMARY;

    useEffect(
        () => () => {
            analyzerRef.current?.dispose();
            analyzerRef.current = null;
        },
        [],
    );

    useEffect(() => {
        traceStore.setLocked(traceLocked);
    }, [traceLocked]);

    useEffect(
        () => () => {
            traceStore.reset();
        },
        [],
    );

    useEffect(() => {
        if (!present) return;
        const onKey = (event: KeyboardEvent): void => {
            if (event.key === "Escape") setPresent(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [present]);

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
        const columns: TableColumn[] = [];
        for (const expression of expressions) {
            if (!expression.visible || !expression.source.trim()) continue;
            const parsed = parseExpression(expression.source);
            if (parsed.kind !== "explicit" || !parsed.primary) continue;
            const evaluate = createEvaluator(parsed.primary, "x", effectiveParameters);
            columns.push({
                id: expression.id,
                label: expression.source,
                color: expression.color,
                fn: parsed.primary,
                evaluate,
                values: tableXs.map((x) => evaluate(x)),
            });
        }
        return columns;
    }, [expressions, effectiveParameters, parsedRange, tableXs]);

    const tangentProvider = useCallback(
        (x: number): { y: number; slope: number } | null => {
            const column = tableColumns[0];
            if (!column) return null;
            const y = column.evaluate(x);
            const step = Math.max(1e-6, Math.abs(x) * 1e-6);
            const slope = (column.evaluate(x + step) - column.evaluate(x - step)) / (2 * step);
            if (!Number.isFinite(y) || !Number.isFinite(slope)) return null;
            return { y, slope };
        },
        [tableColumns],
    );

    const regression = useMemo(() => {
        if (csvPoints.length < 2) return null;
        return regress(csvPoints, regressionKind);
    }, [csvPoints, regressionKind]);

    const shadeBounds = useMemo((): [number, number] | null => {
        const from = parseNumber(shadeFrom);
        const to = parseNumber(shadeTo);
        if (from === null || to === null || from === to) return null;
        return [Math.min(from, to), Math.max(from, to)];
    }, [shadeFrom, shadeTo]);

    const shadedArea = useMemo((): number | null => {
        const column = tableColumns[0];
        if (!shadeEnabled || !shadeBounds || !column) return null;
        const [from, to] = shadeBounds;
        const steps = 400;
        const step = (to - from) / steps;
        let sum = 0;
        let previous: number | null = null;
        for (let index = 0; index <= steps; index += 1) {
            const y = column.evaluate(from + index * step);
            // A pole inside the interval makes the area meaningless: report it
            // as undefined instead of quietly summing a finite wrong value.
            if (!Number.isFinite(y)) return null;
            if (
                previous !== null &&
                Math.sign(y) !== Math.sign(previous) &&
                Math.abs(y - previous) > 1 / Math.abs(step)
            ) {
                return null;
            }
            previous = y;
            const weight = index === 0 || index === steps ? 1 : index % 2 === 0 ? 2 : 4;
            sum += weight * y;
        }
        const area = (sum * step) / 3;
        return Number.isFinite(area) ? area : null;
    }, [shadeEnabled, shadeBounds, tableColumns]);

    const curveRoots = useMemo(() => {
        const column = tableColumns[0];
        if (!parsedRange || !column) return [];
        return findRoots(column.evaluate, parsedRange.x[0], parsedRange.x[1], 400).slice(0, 6);
    }, [tableColumns, parsedRange]);

    const solveHref = useCallback(
        (expression: string): string =>
            `${localizedHref("/solve")}?q=${encodeURIComponent(expression.trim())}`,
        [localizedHref],
    );

    const config = useMemo<PlotConfig | null>(() => {
        if (!parsedRange) return null;
        const firstColumn = tableColumns[0];
        return {
            expressions,
            xRange: parsedRange.x,
            yRange: parsedRange.y,
            showGrid: true,
            showLabels: false,
            parameters: effectiveParameters,
            markers: activeSummary.markers.map((marker) => ({
                kind: marker.kind,
                x: marker.x,
                y: marker.y,
                color: marker.color,
                label: t(marker.label.key, marker.label.params),
            })),
            points: csvPoints,
            regression:
                regression && !regression.error
                    ? {
                          fn: regression.expression.replace(/^y\s*=\s*/, ""),
                          color: "#C42B1C",
                      }
                    : null,
            area:
                shadeEnabled && shadeBounds && firstColumn
                    ? {
                          fn: firstColumn.fn,
                          from: shadeBounds[0],
                          to: shadeBounds[1],
                          color: firstColumn.color,
                          scope: effectiveParameters,
                      }
                    : null,
            viewRevision,
        };
    }, [
        expressions,
        parsedRange,
        effectiveParameters,
        activeSummary,
        csvPoints,
        regression,
        shadeEnabled,
        shadeBounds,
        tableColumns,
        viewRevision,
        t,
    ]);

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
                        const bounds = parameterBounds[letter]!;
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
                color: PALETTE[current.length % PALETTE.length]!,
                visible: true,
            },
        ]);
    };

    const removeExpression = (id: string): void => {
        setExpressions((current) => {
            const next = current.filter((item) => item.id !== id);
            return next.length
                ? next
                : [{ id: nextId(), source: "", color: PALETTE[0]!, visible: true }];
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
                ...current[letter]!,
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

    const exportSvg = (container: HTMLElement | null): void => {
        try {
            const ok = downloadSvg(container as HTMLElement, "graph.svg");
            setExportNote(ok ? "graph.export.svg" : "graph.export.nothing");
        } catch {
            setExportNote("graph.export.graphFailed");
        }
    };

    const exportPng = async (container: HTMLElement | null): Promise<void> => {
        const ok = await downloadPng(container as HTMLElement, "graph.png");
        setExportNote(ok ? "graph.export.png" : "graph.export.plotFailed");
    };

    const exportTableCsv = (): void => {
        const content = toCsv(
            ["x", ...tableColumns.map((column) => column.label)],
            tableXs.map((x, index) => [
                csvNumber(x, 4),
                ...tableColumns.map((column) => csvNumber(column.values[index]!, 4)),
            ]),
        );
        try {
            downloadCsv(content, "table.csv");
            setExportNote("graph.export.table");
        } catch {
            setExportNote("graph.export.tableFailed");
        }
    };

    const rangeFields: { key: keyof RangeFields; label: string }[] = [
        { key: "xMin", label: t("graph.ranges.xMin") },
        { key: "xMax", label: t("graph.ranges.xMax") },
        { key: "yMin", label: t("graph.ranges.yMin") },
        { key: "yMax", label: t("graph.ranges.yMax") },
    ];

    const isEmpty = expressions.every((item) => !item.source.trim()) && csvPoints.length === 0;

    const shapeMetrics = useMemo(() => polygonMetrics(shapePoints), [shapePoints]);

    const toScreen = (point: Vec2): { x: number; y: number } => ({
        x: GEOMETRY_GRID + point.x * GEOMETRY_SCALE,
        y: GEOMETRY_GRID - point.y * GEOMETRY_SCALE,
    });

    const fromPointer = (event: React.PointerEvent<SVGSVGElement>): Vec2 => {
        const rect = event.currentTarget.getBoundingClientRect();
        const px = ((event.clientX - rect.left) / rect.width) * 240;
        const py = ((event.clientY - rect.top) / rect.height) * 240;
        return clampPoint(
            { x: (px - GEOMETRY_GRID) / GEOMETRY_SCALE, y: (GEOMETRY_GRID - py) / GEOMETRY_SCALE },
            -GEOMETRY_EXTENT,
            GEOMETRY_EXTENT,
        );
    };

    const moveVertex = (index: number, point: Vec2): void => {
        setShapePoints((current) => current.map((item, at) => (at === index ? point : item)));
    };

    // Solve evaluates single expressions (and treats comma-separated inputs as a
    // linear system), so the two measurements travel as one vector expression:
    // [area, perimeter]. Verified against SolverEngine, which returns [6,12].
    const geometrySolveText = `[${Number(shapeMetrics.area.toFixed(4))}, ${Number(
        shapeMetrics.perimeter.toFixed(4),
    )}]`;

    return (
        <div className="page graph-page">
            <PageHeader title={t("graph.title")} subtitle={t("graph.subtitle")} />

            <Card className="graph-controls" role="region" aria-label={t("graph.controls.aria")}>
                <div className="graph-controls__head">
                    <Subtitle2 as="h2" className="graph-controls__title">
                        {t("graph.functions")}
                    </Subtitle2>
                    <Button appearance="primary" onClick={applyExpressions}>
                        {t("graph.plot")}
                    </Button>
                </div>
                <div className="graph-controls__row">
                    <Button icon={<AddRegular />} onClick={addExpression}>
                        {t("graph.addExpression")}
                    </Button>
                    <Checkbox
                        label={t("graph.featureDetection")}
                        checked={showFeatures}
                        onChange={(_, data) => setShowFeatures(Boolean(data.checked))}
                    />
                    <Button appearance="subtle" onClick={() => setPresent(true)}>
                        {t("graph.present")}
                    </Button>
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
                                aria-label={t("graph.showExpression", { index: index + 1 })}
                            />
                            <Input
                                className="graph-expression-input"
                                value={expression.source}
                                placeholder={
                                    index === 0
                                        ? t("graph.expressionPlaceholder")
                                        : t("graph.expressionPlaceholderMore")
                                }
                                aria-label={
                                    index === 0
                                        ? t("graph.functions")
                                        : t("graph.expression", { index: index + 1 })
                                }
                                onChange={(_, data) =>
                                    updateExpression(expression.id, { source: data.value })
                                }
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") applyExpressions();
                                }}
                            />
                            <Popover>
                                <PopoverTrigger disableButtonEnhancement>
                                    <Button
                                        className="graph-expression-color"
                                        appearance="subtle"
                                        aria-label={t("graph.colorExpression", {
                                            index: index + 1,
                                        })}
                                        style={{
                                            backgroundColor: expression.color,
                                            width: 34,
                                            minWidth: 34,
                                            height: 32,
                                            padding: 2,
                                        }}
                                    />
                                </PopoverTrigger>
                                <PopoverSurface>
                                    <ColorPicker
                                        color={hexToHsv(expression.color)}
                                        style={{ display: "grid", gap: 8 }}
                                        onColorChange={(_, data) =>
                                            updateExpression(expression.id, {
                                                color: hsvToHex(data.color),
                                            })
                                        }
                                    >
                                        <ColorArea />
                                        <ColorSlider />
                                    </ColorPicker>
                                </PopoverSurface>
                            </Popover>
                            <Button
                                appearance="subtle"
                                size="small"
                                icon={<DeleteRegular />}
                                aria-label={t("graph.removeExpression", { index: index + 1 })}
                                onClick={() => removeExpression(expression.id)}
                            />
                            {expression.source.trim() ? (
                                <Link
                                    className="graph-expression-link"
                                    href={solveHref(expression.source)}
                                >
                                    {t("graph.openInSolve")}
                                </Link>
                            ) : null}
                        </div>
                    ))}
                </div>

                {usedParameters.length > 0 ? (
                    <div className="graph-parameters">
                        {usedParameters.map((letter) => {
                            const bounds = parameterBounds[letter]!;
                            const fields = parameterRanges[letter]!;
                            const value = effectiveParameters[letter]!;
                            return (
                                <Field
                                    key={letter}
                                    label={t("graph.parameterLabel", {
                                        letter,
                                        value: formatNumber(value, 2),
                                    })}
                                >
                                    <Slider
                                        min={bounds.min}
                                        max={bounds.max}
                                        step={bounds.step}
                                        value={value}
                                        aria-label={t("graph.parameterAria", { letter })}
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
                                                aria-label={t("graph.parameterBound", {
                                                    letter,
                                                    key: t(PARAMETER_BOUND_KEYS[key]),
                                                })}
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
                            {animating ? t("graph.stop") : t("graph.animate")}
                        </Button>
                    </div>
                ) : null}

                <Divider />
                <Subtitle2 as="h2" className="graph-controls__title">
                    {t("graph.window")}
                </Subtitle2>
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
                    <StateMessage
                        kind="error"
                        title={t("graph.ranges.check")}
                        detail={t(rangeMessage)}
                    />
                ) : null}
            </Card>

            {present ? null : (
                <PlotSection
                    config={config}
                    empty={isEmpty}
                    exportNote={exportNote}
                    present={false}
                    tangent={tangentProvider}
                    onTrace={traceStore.set}
                    onViewChange={handleViewChange}
                    onZoomIn={() => zoomView(0.8)}
                    onZoomOut={() => zoomView(1.25)}
                    onReset={resetView}
                    onExportSvg={exportSvg}
                    onExportPng={(container) => {
                        void exportPng(container).catch(() =>
                            setExportNote("graph.export.plotFailed"),
                        );
                    }}
                />
            )}

            <Dialog
                open={present}
                onOpenChange={(_, data) => setPresent(data.open)}
                modalType="modal"
            >
                <DialogSurface className="graph-present-surface">
                    <DialogBody>
                        <DialogTitle
                            action={
                                <Button appearance="subtle" onClick={() => setPresent(false)}>
                                    {t("graph.exitPresent")}
                                </Button>
                            }
                        >
                            {t("graph.title")}
                        </DialogTitle>
                        <DialogContent>
                            {present ? (
                                <PlotSection
                                    config={config}
                                    empty={isEmpty}
                                    exportNote={exportNote}
                                    present
                                    tangent={tangentProvider}
                                    onTrace={traceStore.set}
                                    onViewChange={handleViewChange}
                                    onZoomIn={() => zoomView(0.8)}
                                    onZoomOut={() => zoomView(1.25)}
                                    onReset={resetView}
                                    onExportSvg={exportSvg}
                                    onExportPng={(container) => {
                                        void exportPng(container).catch(() =>
                                            setExportNote("graph.export.plotFailed"),
                                        );
                                    }}
                                />
                            ) : null}
                        </DialogContent>
                    </DialogBody>
                </DialogSurface>
            </Dialog>

            <div className="graph-panels">
                <ResultCard label={t("graph.features.title")}>
                    <FeaturesPanel summary={activeSummary} />
                </ResultCard>

                <ResultCard
                    label={t("graph.table.title")}
                    actions={
                        <Button
                            appearance="subtle"
                            size="small"
                            onClick={exportTableCsv}
                            disabled={tableColumns.length === 0}
                        >
                            {t("graph.table.export")}
                        </Button>
                    }
                >
                    {tableColumns.length ? (
                        <>
                            <TraceReadout columns={tableColumns} />
                            <div className="graph-table-wrap">
                                <Table className="graph-table" aria-label={t("graph.table.title")}>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHeaderCell scope="col">
                                                {t("graph.table.x")}
                                            </TableHeaderCell>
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
                                                aria-label={t("graph.table.row", {
                                                    x: formatNumber(x, 2),
                                                })}
                                                onMouseEnter={() => traceStore.set(x)}
                                                onMouseLeave={() => traceStore.set(null)}
                                                onFocus={() => traceStore.set(x)}
                                                onBlur={() => traceStore.set(null)}
                                            >
                                                <TableCell>{formatNumber(x, 2)}</TableCell>
                                                {tableColumns.map((column) => (
                                                    <TableCell key={column.id}>
                                                        {formatNumber(column.values[index]!, 3)}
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
                            {t("graph.table.empty")}
                        </Text>
                    )}
                </ResultCard>

                <ResultCard label={t("graph.tools.title")}>
                    <div className="graph-tools">
                        <div className="graph-tools__row">
                            <Button
                                appearance={traceLocked ? "primary" : "subtle"}
                                onClick={() => setTraceLocked((value) => !value)}
                            >
                                {traceLocked ? t("graph.trace.unlock") : t("graph.trace.lock")}
                            </Button>
                            <Link href={solveHref(`${tableColumns[0]?.label ?? "x^2"} = 0`)}>
                                {t("graph.solveRoots")}
                            </Link>
                        </div>
                        {curveRoots.length ? (
                            <Text as="p" className="graph-tools__value">
                                {`${t("graph.roots.label")}: ${curveRoots
                                    .map((root) => formatNumber(root, 3))
                                    .join(", ")}`}
                            </Text>
                        ) : null}

                        <div className="graph-tools__area">
                            <Checkbox
                                label={t("graph.area.show")}
                                checked={shadeEnabled}
                                onChange={(_, data) => setShadeEnabled(Boolean(data.checked))}
                            />
                            <Field label={t("graph.area.from")}>
                                <Input
                                    type="number"
                                    value={shadeFrom}
                                    onChange={(_, data) => setShadeFrom(data.value)}
                                />
                            </Field>
                            <Field label={t("graph.area.to")}>
                                <Input
                                    type="number"
                                    value={shadeTo}
                                    onChange={(_, data) => setShadeTo(data.value)}
                                />
                            </Field>
                            <Text as="p" className="graph-tools__value">
                                {`${t("graph.area.value")}: ${
                                    shadedArea === null ? "—" : formatNumber(shadedArea, 4)
                                }`}
                            </Text>
                        </div>
                    </div>
                </ResultCard>

                <ResultCard label={t("graph.geometry.title")}>
                    <div className="graph-geometry">
                        <Field label={t("graph.geometry.shape")}>
                            <Dropdown
                                selectedOptions={[shapeKind]}
                                value={
                                    shapeKind === "triangle"
                                        ? t("graph.geometry.triangle")
                                        : t("graph.geometry.rectangle")
                                }
                                onOptionSelect={(_, data) => {
                                    const kind = data.optionValue as ShapeKind;
                                    setShapeKind(kind);
                                    setShapePoints(defaultPoints(kind));
                                }}
                            >
                                <Option value="triangle">{t("graph.geometry.triangle")}</Option>
                                <Option value="rectangle">{t("graph.geometry.rectangle")}</Option>
                            </Dropdown>
                        </Field>
                        <svg
                            className="graph-geometry__canvas"
                            viewBox="0 0 240 240"
                            role="group"
                            aria-label={t("graph.geometry.vertices")}
                            onPointerMove={(event) => {
                                const index = dragIndexRef.current;
                                if (index === null) return;
                                moveVertex(index, fromPointer(event));
                            }}
                            onPointerUp={() => {
                                dragIndexRef.current = null;
                            }}
                            onPointerLeave={() => {
                                dragIndexRef.current = null;
                            }}
                        >
                            {Array.from({ length: 13 }, (_, index) => (
                                <g key={index}>
                                    <line
                                        x1={index * 20}
                                        y1={0}
                                        x2={index * 20}
                                        y2={240}
                                        className="graph-geometry__grid"
                                    />
                                    <line
                                        x1={0}
                                        y1={index * 20}
                                        x2={240}
                                        y2={index * 20}
                                        className="graph-geometry__grid"
                                    />
                                </g>
                            ))}
                            <polygon
                                className="graph-geometry__polygon"
                                points={shapePoints
                                    .map((point) => {
                                        const screen = toScreen(point);
                                        return `${screen.x},${screen.y}`;
                                    })
                                    .join(" ")}
                            />
                            {shapePoints.map((point, index) => {
                                const screen = toScreen(point);
                                return (
                                    <circle
                                        key={index}
                                        className="graph-geometry__vertex"
                                        cx={screen.x}
                                        cy={screen.y}
                                        r={7}
                                        tabIndex={0}
                                        role="button"
                                        aria-label={t("graph.geometry.vertex", {
                                            index: index + 1,
                                        })}
                                        onPointerDown={() => {
                                            dragIndexRef.current = index;
                                        }}
                                        onKeyDown={(event) => {
                                            const delta = event.shiftKey ? 0.5 : 0.1;
                                            let dx = 0;
                                            let dy = 0;
                                            if (event.key === "ArrowLeft") dx = -delta;
                                            else if (event.key === "ArrowRight") dx = delta;
                                            else if (event.key === "ArrowUp") dy = delta;
                                            else if (event.key === "ArrowDown") dy = -delta;
                                            else return;
                                            event.preventDefault();
                                            moveVertex(
                                                index,
                                                clampPoint(
                                                    { x: point.x + dx, y: point.y + dy },
                                                    -GEOMETRY_EXTENT,
                                                    GEOMETRY_EXTENT,
                                                ),
                                            );
                                        }}
                                    />
                                );
                            })}
                        </svg>
                        <dl className="graph-geometry__metrics">
                            <div>
                                <dt>{t("graph.geometry.sides")}</dt>
                                <dd>
                                    {shapeMetrics.sides
                                        .map((side) => formatNumber(side, 2))
                                        .join(" · ")}
                                </dd>
                            </div>
                            <div>
                                <dt>{t("graph.geometry.angles")}</dt>
                                <dd>
                                    {shapeMetrics.angles
                                        .map((angle) => `${formatNumber(angle, 1)}°`)
                                        .join(" · ")}
                                </dd>
                            </div>
                            <div>
                                <dt>{t("graph.geometry.area")}</dt>
                                <dd>{formatNumber(shapeMetrics.area, 3)}</dd>
                            </div>
                            <div>
                                <dt>{t("graph.geometry.perimeter")}</dt>
                                <dd>{formatNumber(shapeMetrics.perimeter, 3)}</dd>
                            </div>
                        </dl>
                        <Link href={solveHref(geometrySolveText)}>{t("graph.geometry.send")}</Link>
                    </div>
                </ResultCard>

                <ResultCard label={t("graph.data.title")}>
                    <Field label={t("graph.data.csvLabel")}>
                        <Textarea
                            value={csvText}
                            aria-label={t("graph.data.csvAria")}
                            placeholder={"x,y\n1,2\n2,4\n3,9"}
                            style={{ width: "100%", minHeight: 92 }}
                            onChange={(_, data) => setCsvText(data.value)}
                        />
                    </Field>
                    <div className="graph-csv__actions">
                        <Button onClick={applyCsv}>{t("graph.data.add")}</Button>
                        <Button appearance="subtle" onClick={clearCsv}>
                            {t("graph.data.clear")}
                        </Button>
                        <Field label={t("graph.data.regression")}>
                            <Dropdown
                                selectedOptions={[regressionKind]}
                                value={t(REGRESSION_LABEL_KEYS[regressionKind])}
                                onOptionSelect={(_, data) => {
                                    setRegressionKind(data.optionValue as RegressionKind);
                                }}
                            >
                                <Option value="linear">{t("graph.data.linear")}</Option>
                                <Option value="quadratic">{t("graph.data.quadratic")}</Option>
                                <Option value="exponential">{t("graph.data.exponential")}</Option>
                            </Dropdown>
                        </Field>
                    </div>
                    {csvError ? (
                        <StateMessage
                            kind="error"
                            title={t("graph.data.check")}
                            detail={t(csvError)}
                        />
                    ) : null}
                    {regression && !regression.error ? (
                        <Text as="p" className="graph-csv__fit">
                            {regression.expression}, R² = {formatNumber(regression.r2, 4)}
                        </Text>
                    ) : null}
                    {regression?.error ? (
                        <Text as="p" className="graph-csv__fit">
                            {t(regression.error)}
                        </Text>
                    ) : null}
                </ResultCard>
            </div>
        </div>
    );
}
