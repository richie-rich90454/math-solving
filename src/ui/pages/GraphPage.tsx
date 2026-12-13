import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Field, Input } from "@fluentui/react-components";
import { ArrowResetRegular } from "@fluentui/react-icons";
import { PageHeader } from "../components/PageHeader.js";
import { ResultCard } from "../components/ResultCard.js";
import { StateMessage } from "../components/StateMessage.js";
import { useFunctionPlot } from "../hooks/useFunctionPlot.js";
import type { GraphConfig } from "../../types/index.js";
import "../styles/graph.css";

interface RangeFields {
    xMin: string;
    xMax: string;
    yMin: string;
    yMax: string;
}

const DEFAULT_RANGES: RangeFields = {
    xMin: "-10",
    xMax: "10",
    yMin: "-10",
    yMax: "10",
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

export function GraphPage(): React.ReactElement {
    const containerRef = useRef<HTMLDivElement>(null);
    const { error: plotError, plot } = useFunctionPlot(containerRef);
    const [expression, setExpression] = useState("x^2");
    const [ranges, setRanges] = useState<RangeFields>(DEFAULT_RANGES);

    const expressions = useMemo(
        () =>
            expression
                .split(",")
                .map((part) => part.trim())
                .filter(Boolean),
        [expression],
    );
    const rangeMessage = useMemo(() => validateRanges(ranges), [ranges]);

    const draw = useCallback(
        (fields: RangeFields, functions: string[]): void => {
            if (functions.length === 0 || validateRanges(fields)) return;
            plot({
                expressions: functions,
                xRange: [Number(fields.xMin), Number(fields.xMax)],
                yRange: [Number(fields.yMin), Number(fields.yMax)],
                showGrid: true,
                showLabels: false,
            });
        },
        [plot],
    );

    useEffect(() => {
        draw(DEFAULT_RANGES, ["x^2"]);
    }, [draw]);

    const resetView = (): void => {
        setRanges(DEFAULT_RANGES);
        draw(DEFAULT_RANGES, expressions);
    };

    const updateRange = (key: keyof RangeFields, value: string): void => {
        setRanges((current) => ({ ...current, [key]: value }));
    };

    const rangeFields: { key: keyof RangeFields; label: string }[] = [
        { key: "xMin", label: "X min" },
        { key: "xMax", label: "X max" },
        { key: "yMin", label: "Y min" },
        { key: "yMax", label: "Y max" },
    ];

    return (
        <div className="page graph-page">
            <PageHeader title="Graph" subtitle="Plot functions and explore them." />

            <section className="graph-controls" aria-label="Plot settings">
                <div className="graph-controls__row">
                    <Field label="Functions" className="graph-expression">
                        <Input
                            value={expression}
                            placeholder="x^2, sin(x)"
                            onChange={(_, data) => setExpression(data.value)}
                            onKeyDown={(event) => {
                                if (event.key === "Enter") draw(ranges, expressions);
                            }}
                        />
                    </Field>
                    <Button appearance="primary" onClick={() => draw(ranges, expressions)}>
                        Plot
                    </Button>
                </div>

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
                    <Button
                        appearance="subtle"
                        size="small"
                        icon={<ArrowResetRegular />}
                        onClick={resetView}
                    >
                        Reset view
                    </Button>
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
                    {expressions.length === 0 ? (
                        <div className="graph-plot__empty">
                            <StateMessage
                                kind="empty"
                                title="Nothing to plot"
                                detail="Enter a function like x^2 or sin(x)."
                            />
                        </div>
                    ) : null}
                </div>
            </ResultCard>
        </div>
    );
}
