import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Dropdown, Option, Switch, Textarea, Tooltip } from "@fluentui/react-components";
import {
    ArrowDownloadRegular,
    ArrowRightRegular,
    CameraRegular,
    CheckmarkCircleRegular,
    CopyRegular,
    DeleteRegular,
    DismissCircleRegular,
    HistoryRegular,
    MathFormulaRegular,
    PenRegular,
    PrintRegular,
    ShareRegular,
} from "@fluentui/react-icons";
import { PageHeader } from "../components/PageHeader.js";
import { ExpressionInput } from "../components/ExpressionInput.js";
import { EquationEditor } from "../components/EquationEditor.js";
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
import type { CheckResult, ShareCategory } from "../lib/shareSolution.js";
import { downloadTex, solutionToTex } from "../lib/exportSolution.js";
import { toLatex } from "../lib/toLatex.js";
import { SolverClient } from "../../engine/SolverClient.js";
import { SystemSolver } from "../../tools/SystemSolver.js";
import type {
    SolverCategory,
    SolverResult,
    SystemEquation,
    SystemSolution,
} from "../../types/index.js";

const CATEGORIES: { value: "auto" | SolverCategory; label: string }[] = [
    { value: "auto", label: "Auto detect" },
    { value: "algebra", label: "Algebra" },
    { value: "arithmetic", label: "Arithmetic" },
    { value: "calculus", label: "Calculus" },
    { value: "trigonometry", label: "Trigonometry" },
    { value: "statistics", label: "Statistics" },
];

interface LinearSide {
    coeffs: Map<string, number>;
    constant: number;
}

function parseLinearSide(input: string): LinearSide | null {
    const text = input.replace(/\s+/g, "").replace(/\u2212/g, "-");
    const coeffs = new Map<string, number>();
    let constant = 0;
    if (!text) return { coeffs, constant };
    const terms = text.match(/[+-]?[^+-]+/g);
    if (!terms) return null;
    for (const term of terms) {
        const sign = term.startsWith("-") ? -1 : 1;
        const body = term.replace(/^[+-]/, "");
        if (!body) return null;
        if (/^\d*\.?\d+$/.test(body)) {
            constant += sign * Number(body);
            continue;
        }
        const match = body.match(/^(\d*\.?\d*)\*?([a-zA-Z])\*?$/);
        if (!match) return null;
        const [, coefficientText, name] = match;
        const coefficient = coefficientText === "" ? 1 : Number(coefficientText);
        if (!Number.isFinite(coefficient) || !name) return null;
        coeffs.set(name, (coeffs.get(name) ?? 0) + sign * coefficient);
    }
    return { coeffs, constant };
}

function parseLinearEquation(
    equation: string,
): { coeffs: Map<string, number>; constant: number } | null {
    const sides = equation.split("=");
    if (sides.length !== 2) return null;
    const [leftText, rightText] = sides;
    const left = parseLinearSide(leftText ?? "");
    const right = parseLinearSide(rightText ?? "");
    if (!left || !right) return null;
    const coeffs = new Map(left.coeffs);
    for (const [name, value] of right.coeffs) coeffs.set(name, (coeffs.get(name) ?? 0) - value);
    return { coeffs, constant: right.constant - left.constant };
}

function detectSystem(text: string): string[] | null {
    const parts = text
        .split(/[,\n]/)
        .map((part) => part.trim())
        .filter(Boolean);
    if (parts.length < 2 || !parts.every((part) => part.includes("="))) return null;
    return parts;
}

function parseSystem(lines: string[]): SystemEquation | null {
    const parsed: { coeffs: Map<string, number>; constant: number }[] = [];
    const variables: string[] = [];
    for (const line of lines) {
        const equation = parseLinearEquation(line);
        if (!equation) return null;
        for (const name of equation.coeffs.keys()) {
            if (!variables.includes(name)) variables.push(name);
        }
        parsed.push(equation);
    }
    if (variables.length !== parsed.length) return null;
    return {
        coefficients: parsed.map((equation) =>
            variables.map((name) => equation.coeffs.get(name) ?? 0),
        ),
        constants: parsed.map((equation) => equation.constant),
        variables,
    };
}

function formatValue(value: number): string {
    return Math.abs(value) < 1e-10 ? "0" : parseFloat(value.toFixed(6)).toString();
}

function systemToResult(expression: string, solution: SystemSolution): SolverResult {
    const values = Object.entries(solution.values);
    const resultLatex = values.length
        ? values.map(([name, value]) => `${name} = ${formatValue(value)}`).join(" \\quad ")
        : "\\text{No unique solution}";
    return {
        expression,
        latex: toLatex(expression),
        resultLatex,
        raw: values.map(([name, value]) => `${name} = ${formatValue(value)}`).join(", "),
        steps: solution.steps.map((text, index) => ({
            index,
            description: text,
            expression: text,
            latex: "",
        })),
    };
}

export function SolvePage(): React.ReactElement {
    const [client] = useState(() => new SolverClient());

    useEffect(() => () => client.dispose(), [client]);

    const [expression, setExpression] = useState("");
    const [category, setCategory] = useState<"auto" | SolverCategory>("auto");
    const [result, setResult] = useState<SolverResult | null>(null);
    const [systemResult, setSystemResult] = useState<SystemSolution | null>(null);
    const [systemError, setSystemError] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [showScan, setShowScan] = useState(false);
    const [showInk, setShowInk] = useState(false);
    const [showEquationEditor, setShowEquationEditor] = useState(false);
    const [tutorMode, setTutorMode] = useState(false);
    const [visibleSteps, setVisibleSteps] = useState(1);
    const [checkMode, setCheckMode] = useState(false);
    const [workText, setWorkText] = useState("");
    const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const solveRequest = useRef(0);
    const ocr = useTesseract();
    const history = useHistory();
    const notify = useNotify();
    const addHistory = history.add;

    const solveExpression = useCallback(
        async (raw: string, cat: "auto" | SolverCategory): Promise<void> => {
            const input = raw.trim();
            if (!input) return;
            const request = ++solveRequest.current;
            setBusy(true);
            setError("");
            setSystemError("");
            setResult(null);
            setSystemResult(null);
            setCheckResult(null);
            try {
                const systemLines = detectSystem(input);
                if (systemLines) {
                    const system = parseSystem(systemLines);
                    if (system) {
                        setSystemResult(new SystemSolver().solve(system));
                        addHistory(input, "");
                        return;
                    }
                }
                const next = await client.solve(input, cat === "auto" ? undefined : cat);
                // A newer solve or a clear happened while this one was running.
                if (solveRequest.current !== request) return;
                if (next.error && systemLines) {
                    setSystemError(
                        "Could not read that system. Use linear equations such as 2x + 3y = 7, x - y = 1.",
                    );
                    return;
                }
                setResult(next);
                setVisibleSteps(1);
                if (!next.error) addHistory(input, next.resultLatex);
            } catch (e) {
                if (solveRequest.current !== request) return;
                setResult(null);
                setError(e instanceof Error ? e.message : String(e));
            } finally {
                if (solveRequest.current === request) setBusy(false);
            }
        },
        [client, addHistory],
    );

    const solve = useCallback((): void => {
        void solveExpression(expression, category);
    }, [solveExpression, expression, category]);

    useEffect(() => {
        let active = true;
        let timer: ReturnType<typeof setTimeout> | undefined;
        void import("../lib/shareSolution.js")
            .then((m) => {
                const shared = m.decodeShare(window.location.search);
                if (!active || !shared) return;
                setExpression(shared.q);
                setCategory(shared.category);
                // Defer past StrictMode's mount/unmount remount so the solver client is not disposed mid-solve.
                timer = setTimeout(() => {
                    void solveExpression(shared.q, shared.category);
                }, 0);
            })
            .catch(() => {
                // The sharing module failed to load; the page still works without it.
            });
        return () => {
            active = false;
            if (timer) clearTimeout(timer);
        };
    }, [solveExpression]);

    const clear = (): void => {
        // Invalidate any solve still in flight so its result cannot repopulate the page.
        solveRequest.current++;
        setBusy(false);
        setExpression("");
        setResult(null);
        setSystemResult(null);
        setSystemError("");
        setError("");
        setCheckResult(null);
    };

    const insert = (text: string): void => {
        const ta = textareaRef.current;
        if (!ta) {
            setExpression((value) => value + text);
            return;
        }
        const start = ta.selectionStart ?? 0;
        const end = ta.selectionEnd ?? start;
        setExpression((value) => value.slice(0, start) + text + value.slice(end));
        const caret = text.endsWith(")") ? start + text.length - 1 : start + text.length;
        requestAnimationFrame(() => {
            ta.focus();
            ta.setSelectionRange(caret, caret);
        });
    };

    const backspace = (): void => {
        const ta = textareaRef.current;
        if (!ta) {
            setExpression((value) => value.slice(0, -1));
            return;
        }
        const start = ta.selectionStart ?? 0;
        const end = ta.selectionEnd ?? start;
        if (start === 0 && end === 0) return;
        const from = start === end ? start - 1 : start;
        setExpression((value) => value.slice(0, from) + value.slice(end));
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

    const runCheck = (): void => {
        if (!expression.trim()) {
            setCheckResult(null);
            return;
        }
        void import("../lib/shareSolution.js").then(
            (m) => setCheckResult(m.checkWork(expression, workText.split(/\r?\n/))),
            () => setCheckResult(null),
        );
    };

    const exportable = useMemo<SolverResult | null>(() => {
        if (result && !result.error) return result;
        if (systemResult) return systemToResult(expression, systemResult);
        return null;
    }, [result, systemResult, expression]);

    const currentCategory = CATEGORIES.find((c) => c.value === category);
    const tutorSteps =
        tutorMode && result ? result.steps.slice(0, visibleSteps) : (result?.steps ?? []);
    const noSystemValues = systemResult !== null && Object.keys(systemResult.values).length === 0;
    const systemMessage = systemResult
        ? (systemResult.steps.find((step) => step.startsWith("The system")) ?? "")
        : "";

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
                                <Tooltip content="Visual equation editor" relationship="label">
                                    <Button
                                        appearance={showEquationEditor ? "primary" : "subtle"}
                                        size="small"
                                        icon={<MathFormulaRegular />}
                                        aria-label="Visual equation editor"
                                        aria-pressed={showEquationEditor}
                                        onClick={() => setShowEquationEditor((value) => !value)}
                                    />
                                </Tooltip>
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
                            <Switch
                                label="Tutor mode"
                                checked={tutorMode}
                                onChange={(_, data) => setTutorMode(data.checked)}
                            />
                            <Switch
                                label="Check my work"
                                checked={checkMode}
                                onChange={(_, data) => setCheckMode(data.checked)}
                            />
                        </div>
                        {checkMode ? (
                            <div className="check-work">
                                <Textarea
                                    aria-label="Your work"
                                    rows={4}
                                    resize="vertical"
                                    placeholder={
                                        "Paste each line of your work, one per line.\ne.g. 2x = 4"
                                    }
                                    value={workText}
                                    onChange={(_, data) => setWorkText(data.value)}
                                />
                                <div className="check-work__actions">
                                    <Button appearance="primary" size="small" onClick={runCheck}>
                                        Check
                                    </Button>
                                    {checkResult ? (
                                        <span
                                            className={`check-work__verdict ${
                                                checkResult.checks.length === 0
                                                    ? ""
                                                    : checkResult.valid
                                                      ? "is-ok"
                                                      : "is-wrong"
                                            }`}
                                        >
                                            {checkResult.checks.length === 0
                                                ? "Add at least one line of work."
                                                : checkResult.valid
                                                  ? "All lines are correct."
                                                  : "Found a mistake."}
                                        </span>
                                    ) : null}
                                </div>
                                {checkResult ? (
                                    <ul className="check-work__list">
                                        {checkResult.checks.map((check, index) => (
                                            <li
                                                key={`${index}-${check.line}`}
                                                className={`check-work__line ${check.ok ? "is-ok" : "is-wrong"} ${
                                                    index === checkResult.firstWrong
                                                        ? "is-first-wrong"
                                                        : ""
                                                }`}
                                            >
                                                <code>{check.line}</code>
                                                {check.ok ? (
                                                    <CheckmarkCircleRegular className="check-work__icon" />
                                                ) : (
                                                    <DismissCircleRegular className="check-work__icon" />
                                                )}
                                                {check.reason ? (
                                                    <p className="check-work__reason">
                                                        {check.reason}
                                                    </p>
                                                ) : null}
                                            </li>
                                        ))}
                                    </ul>
                                ) : null}
                            </div>
                        ) : null}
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
                        {showEquationEditor ? (
                            <EquationEditor
                                onChange={setExpression}
                                onSolve={solve}
                                onClose={() => setShowEquationEditor(false)}
                            />
                        ) : null}
                    </ExpressionInput>
                </section>

                <section className="solve-results" aria-live="polite">
                    {busy ? <StateMessage kind="loading" title="Solving" /> : null}
                    {!busy && error ? (
                        <StateMessage kind="error" title="Something went wrong" detail={error} />
                    ) : null}
                    {!busy && systemError ? (
                        <StateMessage
                            kind="error"
                            title="Could not solve that system"
                            detail={systemError}
                        />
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
                                    <StepList steps={tutorSteps} />
                                    {tutorMode ? (
                                        <div className="tutor-controls">
                                            <span className="tutor-controls__count">
                                                {Math.min(visibleSteps, result.steps.length)} of{" "}
                                                {result.steps.length} steps
                                            </span>
                                            {visibleSteps < result.steps.length ? (
                                                <Button
                                                    appearance="primary"
                                                    size="small"
                                                    icon={<ArrowRightRegular />}
                                                    onClick={() =>
                                                        setVisibleSteps((value) => value + 1)
                                                    }
                                                >
                                                    Next step
                                                </Button>
                                            ) : (
                                                <span className="tutor-controls__done">
                                                    All steps shown.
                                                </span>
                                            )}
                                        </div>
                                    ) : null}
                                </ResultCard>
                            ) : null}
                        </>
                    ) : null}
                    {!busy && systemResult ? (
                        <>
                            <ResultCard label="System solution">
                                {noSystemValues ? (
                                    <p className="system-value">
                                        {systemMessage || "No solution."}
                                    </p>
                                ) : (
                                    <div className="system-values">
                                        {Object.entries(systemResult.values).map(
                                            ([name, value]) => (
                                                <span key={name} className="system-value">
                                                    <strong>{name}</strong> = {formatValue(value)}
                                                </span>
                                            ),
                                        )}
                                    </div>
                                )}
                            </ResultCard>
                            {systemResult.steps.length ? (
                                <ResultCard label={`Steps (${systemResult.steps.length})`}>
                                    <ol className="system-steps">
                                        {systemResult.steps.map((step, index) => (
                                            <li key={index}>
                                                <code>{step}</code>
                                            </li>
                                        ))}
                                    </ol>
                                </ResultCard>
                            ) : null}
                        </>
                    ) : null}
                    {!busy && exportable ? (
                        <div className="solution-actions">
                            <Tooltip content="Copy a link to this solution" relationship="label">
                                <Button
                                    appearance="subtle"
                                    size="small"
                                    icon={<ShareRegular />}
                                    aria-label="Share"
                                    onClick={() => {
                                        void import("../lib/shareSolution.js")
                                            .then((m) =>
                                                copy(
                                                    m.shareUrl(
                                                        expression,
                                                        category as ShareCategory,
                                                    ),
                                                    "Link copied",
                                                ),
                                            )
                                            .catch(() =>
                                                notify(
                                                    "Could not share",
                                                    "The sharing module could not be loaded.",
                                                    "error",
                                                ),
                                            );
                                    }}
                                >
                                    Share
                                </Button>
                            </Tooltip>
                            <Tooltip content="Copy the LaTeX source" relationship="label">
                                <Button
                                    appearance="subtle"
                                    size="small"
                                    icon={<CopyRegular />}
                                    aria-label="Copy LaTeX"
                                    onClick={() =>
                                        void copy(
                                            solutionToTex(expression, exportable),
                                            "LaTeX copied",
                                        )
                                    }
                                >
                                    Copy LaTeX
                                </Button>
                            </Tooltip>
                            <Tooltip content="Download a .tex file" relationship="label">
                                <Button
                                    appearance="subtle"
                                    size="small"
                                    icon={<ArrowDownloadRegular />}
                                    aria-label="Download .tex"
                                    onClick={() => {
                                        try {
                                            downloadTex(
                                                "solution.tex",
                                                solutionToTex(expression, exportable),
                                            );
                                        } catch {
                                            notify(
                                                "Could not download",
                                                "Your browser blocked the file download.",
                                                "error",
                                            );
                                        }
                                    }}
                                >
                                    .tex
                                </Button>
                            </Tooltip>
                            <Tooltip content="Print this solution" relationship="label">
                                <Button
                                    appearance="subtle"
                                    size="small"
                                    icon={<PrintRegular />}
                                    aria-label="Print"
                                    onClick={() => window.print()}
                                >
                                    Print
                                </Button>
                            </Tooltip>
                        </div>
                    ) : null}
                    {!busy && !result && !systemResult && !error && !systemError ? (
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
                                        setSystemResult(null);
                                        setSystemError("");
                                        setError("");
                                        setCheckResult(null);
                                        textareaRef.current?.focus();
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
