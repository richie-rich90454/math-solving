import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Dropdown, Option, Tooltip } from "@fluentui/react-components";
import {
    CameraRegular,
    CopyRegular,
    DeleteRegular,
    HistoryRegular,
    PenRegular,
} from "@fluentui/react-icons";
import { PageHeader } from "../components/PageHeader.js";
import { ExpressionInput } from "../components/ExpressionInput.js";
import { MathKeyboard } from "../components/MathKeyboard.js";
import { MathBlock } from "../components/MathBlock.js";
import { ResultCard } from "../components/ResultCard.js";
import { StepList } from "../components/StepList.js";
import { StateMessage } from "../components/StateMessage.js";
import { ScanPanel } from "../components/ScanPanel.js";
import { InkPanel } from "../components/InkPanel.js";
import { useTesseract } from "../hooks/useTesseract.js";
import { useHistory } from "../hooks/useHistory.js";
import { useNotify } from "../lib/toast.js";
import { SolverEngine } from "../../engine/SolverEngine.js";
import { SolverClient } from "../../engine/SolverClient.js";
import type { SolverCategory, SolverResult } from "../../types/index.js";

const CATEGORIES: { value: "auto" | SolverCategory; label: string }[] = [
    { value: "auto", label: "Auto detect" },
    { value: "algebra", label: "Algebra" },
    { value: "arithmetic", label: "Arithmetic" },
    { value: "calculus", label: "Calculus" },
    { value: "trigonometry", label: "Trigonometry" },
    { value: "statistics", label: "Statistics" },
];

export function SolvePage(): React.ReactElement {
    const clientRef = useRef<SolverClient | null>(null);
    clientRef.current ??= new SolverClient();
    const client = clientRef.current;

    useEffect(() => () => client.dispose(), [client]);

    const [expression, setExpression] = useState("");
    const [category, setCategory] = useState<"auto" | SolverCategory>("auto");
    const [result, setResult] = useState<SolverResult | null>(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [showScan, setShowScan] = useState(false);
    const [showInk, setShowInk] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const ocr = useTesseract();
    const history = useHistory();
    const notify = useNotify();

    const solve = useCallback(async () => {
        if (!expression.trim()) return;
        setBusy(true);
        setError("");
        try {
            const next = await client.solve(expression, category === "auto" ? undefined : category);
            setResult(next);
            if (!next.error) history.add(expression.trim(), next.resultLatex);
        } catch (e) {
            setResult(null);
            setError(String(e));
        } finally {
            setBusy(false);
        }
    }, [client, expression, category, history]);

    const clear = (): void => {
        setExpression("");
        setResult(null);
        setError("");
    };

    const insert = (text: string): void => {
        const ta = textareaRef.current;
        if (!ta) {
            setExpression((value) => value + text);
            return;
        }
        const start = ta.selectionStart ?? expression.length;
        const end = ta.selectionEnd ?? start;
        setExpression(expression.slice(0, start) + text + expression.slice(end));
        const caret = text.endsWith(")") ? start + text.length - 1 : start + text.length;
        requestAnimationFrame(() => {
            ta.focus();
            ta.setSelectionRange(caret, caret);
        });
    };

    const backspace = (): void => {
        const ta = textareaRef.current;
        if (!ta) return;
        const start = ta.selectionStart ?? expression.length;
        const end = ta.selectionEnd ?? start;
        if (start === 0 && end === 0) return;
        const from = start === end ? start - 1 : start;
        setExpression(expression.slice(0, from) + expression.slice(end));
        requestAnimationFrame(() => {
            ta.focus();
            ta.setSelectionRange(from, from);
        });
    };

    const applyOcr = (text: string | null): void => {
        if (!text) return;
        setExpression(text);
        setShowScan(false);
        setShowInk(false);
        notify("Text recognized", text);
        textareaRef.current?.focus();
    };

    const copy = async (text: string, label: string): Promise<void> => {
        try {
            await navigator.clipboard.writeText(text);
            notify(label, undefined, "success");
        } catch {
            notify("Could not copy", "Your browser blocked clipboard access.", "error");
        }
    };

    const currentCategory = CATEGORIES.find((c) => c.value === category);

    return (
        <div className="page solve-page">
            <PageHeader
                title="Solve"
                subtitle="Enter an expression, scan it, or write it by hand."
            />
            <div className="solve-layout">
                <section className="solve-input">
                    <ExpressionInput
                        value={expression}
                        onChange={setExpression}
                        textareaRef={textareaRef}
                        onSolve={solve}
                        onClear={clear}
                        toolbar={
                            <>
                                <Tooltip content="Scan from photo" relationship="label">
                                    <Button
                                        appearance="subtle"
                                        size="small"
                                        icon={<CameraRegular />}
                                        aria-label="Scan from photo"
                                        onClick={() => {
                                            setShowScan((value) => !value);
                                            setShowInk(false);
                                        }}
                                    />
                                </Tooltip>
                                <Tooltip content="Write by hand" relationship="label">
                                    <Button
                                        appearance="subtle"
                                        size="small"
                                        icon={<PenRegular />}
                                        aria-label="Write by hand"
                                        onClick={() => {
                                            setShowInk((value) => !value);
                                            setShowScan(false);
                                        }}
                                    />
                                </Tooltip>
                            </>
                        }
                    >
                        <div className="solve-options">
                            <Dropdown
                                aria-label="Category"
                                value={currentCategory?.label ?? "Auto detect"}
                                selectedOptions={[category]}
                                onOptionSelect={(_, data) =>
                                    setCategory(
                                        (data.optionValue ?? "auto") as "auto" | SolverCategory,
                                    )
                                }
                            >
                                {CATEGORIES.map((item) => (
                                    <Option key={item.value} value={item.value}>
                                        {item.label}
                                    </Option>
                                ))}
                            </Dropdown>
                        </div>
                        {showScan ? (
                            <ScanPanel
                                busy={ocr.busy}
                                progress={ocr.progress}
                                onFile={(file) => {
                                    void ocr.recognizeFile(file).then(applyOcr);
                                }}
                                onClose={() => setShowScan(false)}
                            />
                        ) : null}
                        {showInk ? (
                            <InkPanel
                                busy={ocr.busy}
                                onRecognize={(dataUrl) => {
                                    void ocr.recognizeDataUrl(dataUrl, true).then(applyOcr);
                                }}
                                onClose={() => setShowInk(false)}
                            />
                        ) : null}
                        {ocr.error ? <StateMessage kind="error" title={ocr.error} /> : null}
                        <MathKeyboard onInsert={insert} onDelete={backspace} />
                    </ExpressionInput>
                </section>

                <section className="solve-results" aria-live="polite">
                    {busy ? <StateMessage kind="loading" title="Solving" /> : null}
                    {!busy && error ? (
                        <StateMessage kind="error" title="Something went wrong" detail={error} />
                    ) : null}
                    {!busy && result?.error ? (
                        <StateMessage
                            kind="error"
                            title="Could not solve that"
                            detail={result.error}
                        />
                    ) : null}
                    {!busy && result && !result.error ? (
                        <>
                            <ResultCard
                                label="Result"
                                actions={
                                    <Button
                                        appearance="subtle"
                                        size="small"
                                        icon={<CopyRegular />}
                                        onClick={() =>
                                            void copy(
                                                result.raw || result.resultLatex,
                                                "Result copied",
                                            )
                                        }
                                    >
                                        Copy
                                    </Button>
                                }
                            >
                                <MathBlock latex={result.resultLatex || result.latex} />
                            </ResultCard>
                            {result.alternate ? (
                                <ResultCard label={result.alternate.label}>
                                    <MathBlock latex={result.alternate.resultLatex} />
                                    <StepList steps={result.alternate.steps} />
                                </ResultCard>
                            ) : null}
                            {result.steps.length ? (
                                <ResultCard
                                    label={`Steps (${result.steps.length})`}
                                    actions={
                                        <Button
                                            appearance="subtle"
                                            size="small"
                                            icon={<CopyRegular />}
                                            onClick={() =>
                                                void copy(
                                                    result.steps
                                                        .map((step) => step.expression)
                                                        .join("\n"),
                                                    "Steps copied",
                                                )
                                            }
                                        >
                                            Copy
                                        </Button>
                                    }
                                >
                                    <StepList steps={result.steps} />
                                </ResultCard>
                            ) : null}
                        </>
                    ) : null}
                    {!busy && !result && !error ? (
                        <StateMessage
                            kind="empty"
                            title="Nothing solved yet"
                            detail="The answer and steps will appear here."
                        />
                    ) : null}
                </section>
            </div>

            <section className="history">
                <div className="history__head">
                    <h2 className="history__title">
                        <HistoryRegular /> History
                    </h2>
                    {history.entries.length ? (
                        <Button appearance="subtle" size="small" onClick={history.clear}>
                            Clear
                        </Button>
                    ) : null}
                </div>
                {history.error ? <StateMessage kind="error" title={history.error} /> : null}
                {history.entries.length === 0 ? (
                    <p className="history__empty">Solved problems will be listed here.</p>
                ) : (
                    <ul className="history__list">
                        {history.entries.slice(0, 8).map((entry) => (
                            <li key={entry.id} className="history__item">
                                <button
                                    type="button"
                                    className="history__entry"
                                    onClick={() => {
                                        setExpression(entry.expression);
                                        setResult(null);
                                        setError("");
                                    }}
                                >
                                    {entry.expression}
                                </button>
                                <Button
                                    appearance="subtle"
                                    size="small"
                                    icon={<DeleteRegular />}
                                    aria-label={`Remove ${entry.expression}`}
                                    onClick={() => history.remove(entry.id)}
                                />
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}
