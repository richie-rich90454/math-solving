import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ClipboardEvent, DragEvent } from "react";
import {
    Accordion,
    AccordionHeader,
    AccordionItem,
    AccordionPanel,
    Button,
    Card,
    Dropdown,
    Input,
    List,
    ListItem,
    MessageBar,
    MessageBarBody,
    Option,
    Switch,
    Tab,
    TabList,
    Text,
    Textarea,
    Tooltip,
} from "@fluentui/react-components";
import {
    ArrowDownloadRegular,
    ArrowRightRegular,
    CheckmarkCircleRegular,
    CopyRegular,
    DeleteRegular,
    DismissCircleRegular,
    HistoryRegular,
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
import type { CheckResult, ShareCategory, SharedSolution } from "../lib/shareSolution.js";
import {
    downloadTex,
    downloadText,
    solutionToHtml,
    solutionToMarkdown,
    solutionToTex,
    toMathML,
} from "../lib/exportSolution.js";
import { toLatex } from "../lib/toLatex.js";
import { SolverClient } from "../../engine/SolverClient.js";
import { SystemSolver } from "../../tools/SystemSolver.js";
import * as workspace from "../../session/workspace.js";
import { useI18n } from "../../i18n/I18nProvider.js";
import { useLocalizedHref } from "../../i18n/useLocalizedHref.js";
import { classifyIntent, evaluateAt, parseUnitExpression } from "../../input/intent.js";
import type { IntentKind } from "../../input/intent.js";
import type {
    SolverCategory,
    SolverResult,
    SystemEquation,
    SystemSolution,
} from "../../types/index.js";
import "../styles/solve.css";

type InputMode = "text" | "keyboard" | "scan" | "ink" | "editor";
type ResultFormat = "exact" | "decimal" | "degrees";

const INPUT_MODES: { value: InputMode; labelKey: string }[] = [
    { value: "text", labelKey: "solve.modeText" },
    { value: "keyboard", labelKey: "solve.modeKeyboard" },
    { value: "scan", labelKey: "solve.modeScan" },
    { value: "ink", labelKey: "solve.modeInk" },
    { value: "editor", labelKey: "solve.modeEditor" },
];

const CATEGORIES: { value: "auto" | SolverCategory; labelKey: string }[] = [
    { value: "auto", labelKey: "solve.categoryAuto" },
    { value: "algebra", labelKey: "solve.categoryAlgebra" },
    { value: "arithmetic", labelKey: "solve.categoryArithmetic" },
    { value: "calculus", labelKey: "solve.categoryCalculus" },
    { value: "trigonometry", labelKey: "solve.categoryTrigonometry" },
    { value: "statistics", labelKey: "solve.categoryStatistics" },
];

const INTENT_OPTIONS: { value: IntentKind; labelKey: string }[] = [
    { value: "solve", labelKey: "solve.intentSolve" },
    { value: "simplify", labelKey: "solve.intentSimplify" },
    { value: "derivative", labelKey: "solve.intentDerivative" },
    { value: "integral", labelKey: "solve.intentIntegral" },
    { value: "limit", labelKey: "solve.intentLimit" },
    { value: "statistics", labelKey: "solve.intentStatistics" },
    { value: "convert", labelKey: "solve.intentConvert" },
    { value: "graph", labelKey: "solve.intentGraph" },
    { value: "latex", labelKey: "solve.intentLatex" },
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
    const left = parseLinearSide(sides[0]!);
    const right = parseLinearSide(sides[1]!);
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

function systemToResult(
    expression: string,
    solution: SystemSolution,
    noSolutionLabel: string,
): SolverResult {
    const values = Object.entries(solution.values);
    const resultLatex = values.length
        ? values.map(([name, value]) => `${name} = ${formatValue(value)}`).join(" \\quad ")
        : `\\text{${noSolutionLabel}}`;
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

function normalizeStep(text: string): string {
    return text
        .replace(/\s+/g, "")
        .replace(/\u2212/g, "-")
        .toLowerCase();
}

function termsOf(text: string): string[] {
    return normalizeStep(text)
        .split(/(?=[+-])/)
        .map((term) => term.replace(/^\+/, ""))
        .filter(Boolean);
}

type StepVerdict = "correct" | "sign" | "dropped" | "side" | "wrong";

/** Compares a typed step with the real one and names the most likely mistake. */
export function diagnoseStep(user: string, expected: string): StepVerdict {
    const typed = normalizeStep(user);
    const real = normalizeStep(expected);
    if (!typed) return "wrong";
    if (typed === real) return "correct";

    const unsigned = (text: string): string => text.replace(/[+-]/g, "");
    if (unsigned(typed) === unsigned(real)) return "sign";

    const typedTerms = termsOf(user);
    const realTerms = termsOf(expected);
    if (
        typedTerms.length < realTerms.length &&
        typedTerms.every((term) => realTerms.includes(term))
    ) {
        return "dropped";
    }

    const [typedLeft, typedRight] = typed.split("=");
    const [realLeft, realRight] = real.split("=");
    if (typedLeft && typedRight && realLeft && realRight) {
        if (typedLeft === realRight && typedRight === realLeft) return "side";
        if (typedLeft.includes(realRight) || typedRight.includes(realLeft)) return "side";
    }
    return "wrong";
}

function imageFrom(items: DataTransferItemList | null | undefined): File | null {
    if (!items) return null;
    for (const item of Array.from(items)) {
        if (item.kind === "file" && item.type.startsWith("image/")) {
            const file = item.getAsFile();
            if (file) return file;
        }
    }
    return null;
}

function looksLikeLatex(text: string): boolean {
    return /\\[a-zA-Z]+|[{}]/.test(text);
}

export function SolvePage(): React.ReactElement {
    const { t } = useI18n();
    const href = useLocalizedHref();
    const [client] = useState(() => new SolverClient());

    useEffect(() => () => client.dispose(), [client]);

    const [expression, setExpression] = useState("");
    const [category, setCategory] = useState<"auto" | SolverCategory>("auto");
    const [result, setResult] = useState<SolverResult | null>(null);
    const [systemResult, setSystemResult] = useState<SystemSolution | null>(null);
    const [systemError, setSystemError] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [inputMode, setInputMode] = useState<InputMode>("text");
    const [tutorMode, setTutorMode] = useState(false);
    const [visibleSteps, setVisibleSteps] = useState(1);
    const [checkMode, setCheckMode] = useState(false);
    const [workText, setWorkText] = useState("");
    const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
    const [intentChoice, setIntentChoice] = useState<{
        expression: string;
        kind: IntentKind;
    } | null>(null);
    const [latexSeed, setLatexSeed] = useState<string | undefined>(undefined);
    const [formatMode, setFormatMode] = useState<ResultFormat>("exact");
    const [selectedText, setSelectedText] = useState("");
    const [turnState, setTurnState] = useState<{
        step: number;
        input: string;
        feedback: { message: string } | null;
    }>({ step: 0, input: "", feedback: null });
    const [hintState, setHintState] = useState<{ step: number; level: number }>({
        step: 0,
        level: 0,
    });
    const [restoredShare, setRestoredShare] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const resultsRef = useRef<HTMLElement>(null);
    const solveRequest = useRef(0);
    const turnRequest = useRef(0);
    const bootstrapped = useRef(false);
    const lastSolvedExpression = useRef<string | null>(null);
    const expressionRef = useRef(expression);
    const ocr = useTesseract();
    const history = useHistory();
    const notify = useNotify();
    const addHistory = history.add;

    const detected = useMemo(() => classifyIntent(expression), [expression]);
    // An intent choice only applies to the expression it was made for.
    const intentOverride =
        intentChoice && intentChoice.expression === expression ? intentChoice.kind : null;
    const intentKind: IntentKind = intentOverride ?? detected.kind;
    const turnInput = turnState.step === visibleSteps ? turnState.input : "";
    const turnFeedback = turnState.step === visibleSteps ? turnState.feedback : null;
    const hintLevel = hintState.step === visibleSteps ? hintState.level : 0;

    const navigateTo = useCallback(
        (path: string): void => {
            const target = href(path);
            window.history.pushState(null, "", target);
            window.dispatchEvent(new PopStateEvent("popstate"));
        },
        [href],
    );

    const solveExpression = useCallback(
        async (raw: string, cat: "auto" | SolverCategory): Promise<void> => {
            const input = raw.trim();
            if (!input) return;
            const request = ++solveRequest.current;
            // The text the user had when this solve started; routing may change the
            // expression actually sent to the engine.
            const source = expressionRef.current;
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
                        lastSolvedExpression.current = expressionRef.current;
                        setSystemResult(new SystemSolver().solve(system));
                        addHistory(input, "");
                        return;
                    }
                }
                const next = await client.solve(input, cat === "auto" ? undefined : cat);
                // A newer solve, an edit or a clear happened while this one was running.
                if (solveRequest.current !== request || expressionRef.current !== source) return;
                lastSolvedExpression.current = expressionRef.current;
                if (next.error && systemLines) {
                    setSystemError(t("solve.systemError"));
                    return;
                }
                setResult(next);
                setVisibleSteps(1);
                setTurnState({ step: 0, input: "", feedback: null });
                setHintState({ step: 0, level: 0 });
                turnRequest.current++;
                if (!next.error) addHistory(input, next.resultLatex);
            } catch (e) {
                if (solveRequest.current !== request) return;
                lastSolvedExpression.current = expressionRef.current;
                setResult(null);
                setError(e instanceof Error ? e.message : String(e));
            } finally {
                if (solveRequest.current === request) setBusy(false);
            }
        },
        [client, addHistory, t],
    );

    const solve = useCallback((): void => {
        const intent = detected;
        const kind = intentKind;

        if (kind === "graph") {
            const list = intent.graph?.length ? intent.graph : [intent.expression];
            workspace.sendToGraph(list);
            // In a split view the graph is already on screen; navigating would close it.
            if (workspace.getWorkspace().split === "none") navigateTo("/graph");
            notify(t("solve.sentToGraph"));
            return;
        }
        if (kind === "latex") {
            setLatexSeed(intent.editorLatex ?? expression);
            setInputMode("editor");
            return;
        }
        // A locally computed answer (units, limits, bounded integrals, series).
        if (intent.result && kind === intent.kind) {
            solveRequest.current++;
            setBusy(false);
            setError("");
            setSystemError("");
            setSystemResult(null);
            setCheckResult(null);
            setResult(intent.result);
            setVisibleSteps(1);
            lastSolvedExpression.current = expression;
            setTurnState({ step: 0, input: "", feedback: null });
            setHintState({ step: 0, level: 0 });
            turnRequest.current++;
            addHistory(expression, intent.result.resultLatex);
            return;
        }

        let routed = intent.expression;
        if (kind === "derivative") routed = `d/dx (${intent.expression})`;
        else if (kind === "integral") routed = `integral (${intent.expression})`;
        else if (kind === "convert" && !intent.result) {
            const conversion = parseUnitExpression(expression);
            if (conversion) routed = String(conversion.value);
        }

        void solveExpression(routed, intent.category ?? category);
    }, [
        detected,
        intentKind,
        expression,
        category,
        solveExpression,
        navigateTo,
        notify,
        t,
        addHistory,
    ]);

    useEffect(() => {
        if (bootstrapped.current) return;
        let active = true;
        let timer: ReturnType<typeof setTimeout> | undefined;
        void import("../lib/shareSolution.js")
            .then(async (m) => {
                const sharedSolution = await m.decodeSolution(window.location.search);
                if (!active) return;
                if (sharedSolution) {
                    setExpression(sharedSolution.q);
                    // decodeSolution already validates the category.
                    setCategory(sharedSolution.c);
                    setResult({
                        expression: sharedSolution.q,
                        latex: toLatex(sharedSolution.q),
                        resultLatex: sharedSolution.r,
                        raw: sharedSolution.raw,
                        steps: sharedSolution.s.map((step, index) => ({
                            index,
                            description: step.d,
                            expression: step.e,
                            latex: step.l,
                        })),
                    });
                    setVisibleSteps(1);
                    setRestoredShare(true);
                    lastSolvedExpression.current = sharedSolution.q;
                    bootstrapped.current = true;
                    return;
                }
                const shared = m.decodeShare(window.location.search);
                if (!shared) {
                    bootstrapped.current = true;
                    return;
                }
                setExpression(shared.q);
                setCategory(shared.category);
                // Defer past StrictMode's mount/unmount remount so the solver client is not disposed mid-solve.
                timer = setTimeout(() => {
                    bootstrapped.current = true;
                    // The invalidation effect may not have run for the state set
                    // above yet, so the ref must match what the user sees.
                    expressionRef.current = shared.q;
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

    // Selecting a rendered result opens the math lens action bar.
    useEffect(() => {
        const onSelectionChange = (): void => {
            const selection = window.getSelection();
            if (
                !selection ||
                selection.isCollapsed ||
                !selection.anchorNode ||
                !resultsRef.current?.contains(selection.anchorNode)
            ) {
                // The lens must not outlive the selection it was opened for.
                setSelectedText("");
                return;
            }
            const text = selection.toString().trim();
            setSelectedText(text);
        };
        document.addEventListener("selectionchange", onSelectionChange);
        return () => document.removeEventListener("selectionchange", onSelectionChange);
    }, []);

    // Editing the expression cancels an in-flight solve and invalidates the
    // shown answer, its share badge and check results, so new text is never
    // paired with an old result.
    useEffect(() => {
        expressionRef.current = expression;
        if (lastSolvedExpression.current === null || lastSolvedExpression.current === expression) {
            return;
        }
        solveRequest.current++;
        turnRequest.current++;
        setResult(null);
        setSystemResult(null);
        setSystemError("");
        setError("");
        setCheckResult(null);
        setRestoredShare(false);
    }, [expression]);

    const clear = (): void => {
        // Invalidate any solve still in flight so its result cannot repopulate the page.
        solveRequest.current++;
        turnRequest.current++;
        setBusy(false);
        setExpression("");
        setResult(null);
        setSystemResult(null);
        setSystemError("");
        setError("");
        setCheckResult(null);
        setSelectedText("");
        setRestoredShare(false);
        setTurnState({ step: 0, input: "", feedback: null });
        setHintState({ step: 0, level: 0 });
    };

    const insert = (text: string): void => {
        // ExpressionInput always renders the textarea this ref points at.
        const ta = textareaRef.current!;
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        setExpression((value) => value.slice(0, start) + text + value.slice(end));
        const caret = text.endsWith(")") ? start + text.length - 1 : start + text.length;
        requestAnimationFrame(() => {
            ta.focus();
            ta.setSelectionRange(caret, caret);
        });
    };

    const backspace = (): void => {
        const ta = textareaRef.current!;
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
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
        setInputMode("text");
        notify(t("solve.scanRecognized"), text);
        textareaRef.current?.focus();
    };

    const copy = async (text: string, label: string): Promise<void> => {
        try {
            await navigator.clipboard.writeText(text);
            notify(label, undefined, "success");
        } catch {
            notify(t("solve.copyFailed"), t("solve.clipboardBlocked"), "error");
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
        if (systemResult) return systemToResult(expression, systemResult, t("solve.noSolution"));
        return null;
    }, [result, systemResult, expression, t]);

    const currentCategory = CATEGORIES.find((entry) => entry.value === category)!;
    const tutorSteps =
        tutorMode && result ? result.steps.slice(0, visibleSteps) : (result?.steps ?? []);
    const noSystemValues = systemResult !== null && Object.keys(systemResult.values).length === 0;
    const systemMessage = systemResult
        ? (systemResult.steps.find((step) => step.startsWith("The system")) ?? "")
        : "";

    const availableFormats = useMemo<ResultFormat[]>(() => {
        if (!exportable) return ["exact"];
        const formats: ResultFormat[] = ["exact"];
        if (/\d\s*\/\s*\d|sqrt|\^/.test(exportable.raw)) formats.push("decimal");
        if (/pi|\\pi/.test(`${exportable.raw} ${exportable.resultLatex}`)) formats.push("degrees");
        return formats;
    }, [exportable]);

    const activeFormat = availableFormats.includes(formatMode) ? formatMode : "exact";
    const formattedResult = useMemo(() => {
        if (!exportable || activeFormat === "exact") return "";
        const value = evaluateAt(exportable.raw, 0);
        if (!Number.isFinite(value)) return "";
        if (activeFormat === "decimal") return formatValue(value);
        return `${formatValue((value * 180) / Math.PI)}\u00B0`;
    }, [exportable, activeFormat]);

    const hints = useMemo(() => {
        const current = result?.steps[visibleSteps];
        if (!current) return [];
        return [
            t("solve.hintLevel1", { rule: current.rule ?? current.description }),
            t("solve.hintLevel2", { description: current.description }),
            t("solve.hintLevel3", {
                prefix: current.expression.slice(
                    0,
                    Math.max(6, Math.ceil(current.expression.length * 0.6)),
                ),
            }),
        ];
    }, [result, visibleSteps, t]);

    const checkTurn = (): void => {
        // Rendered only while another step exists, so the step is always there.
        const expected = result!.steps[visibleSteps]!;
        const verdict = diagnoseStep(turnInput, expected.expression);
        if (verdict === "correct") {
            setVisibleSteps((value) => value + 1);
            setTurnState({ step: visibleSteps + 1, input: "", feedback: null });
            return;
        }
        const reasonKey =
            verdict === "sign"
                ? "solve.yourTurnSignError"
                : verdict === "dropped"
                  ? "solve.yourTurnDroppedTerm"
                  : verdict === "side"
                    ? "solve.yourTurnWrongSide"
                    : "solve.yourTurnWrong";
        setTurnState({
            step: visibleSteps,
            input: turnInput,
            feedback: { message: t(reasonKey) },
        });
        // The check-my-work engine can add a concrete reason on top of the guess.
        const request = ++turnRequest.current;
        void import("../lib/shareSolution.js").then((m) => {
            if (turnRequest.current !== request) return;
            const check = m.checkWork(expression, [turnInput]);
            const line = check.checks[0];
            if (line && !line.ok && line.reason) {
                setTurnState((current) =>
                    current.step === visibleSteps
                        ? {
                              ...current,
                              feedback: {
                                  message: `${t(reasonKey)} (${line.reason})`,
                              },
                          }
                        : current,
                );
            }
        });
    };

    const handlePaste = (event: ClipboardEvent<HTMLTextAreaElement>): void => {
        // The scan panel listens on the window and would read the same image twice.
        if (inputMode === "scan") return;
        const image = imageFrom(event.clipboardData?.items);
        if (image) {
            event.preventDefault();
            void ocr.recognizeFile(image).then(applyOcr);
            return;
        }
        const text = event.clipboardData?.getData("text") ?? "";
        if (text && looksLikeLatex(text)) {
            event.preventDefault();
            setLatexSeed(text);
            setInputMode("editor");
        }
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>): void => {
        const file = Array.from(event.dataTransfer.files).find((item) =>
            item.type.startsWith("image/"),
        );
        if (!file) return;
        event.preventDefault();
        void ocr.recognizeFile(file).then(applyOcr);
    };

    const graphSelection = (): void => {
        workspace.sendToGraph([selectedText]);
        navigateTo("/graph");
        notify(t("solve.sentToGraph"));
    };

    const notebookSelection = (): void => {
        workspace.sendToNotebook([{ kind: "expression", text: selectedText }]);
        notify(t("solve.sentToNotebook"));
        navigateTo("/notebook");
    };

    const shareSolution = (target: SolverResult): void => {
        const payload: SharedSolution = {
            q: expression,
            c: category as ShareCategory,
            r: target.resultLatex,
            raw: target.raw,
            s: target.steps.map((step) => ({
                d: step.description,
                e: step.expression,
                l: step.latex,
            })),
        };
        void import("../lib/shareSolution.js")
            .then(async (m) => {
                const url = await m.solutionShareUrl(payload);
                await copy(url, t("solve.copied"));
            })
            .catch(() => notify(t("solve.copyFailed"), t("solve.clipboardBlocked"), "error"));
    };

    return (
        <div
            className="page solve-page"
            onDragOver={(event) => {
                if (Array.from(event.dataTransfer.types).includes("Files")) {
                    event.preventDefault();
                }
            }}
            onDrop={handleDrop}
        >
            <PageHeader title={t("solve.title")} subtitle={t("solve.subtitle")} />
            <div className="solve-layout">
                <section className="solve-input">
                    <ExpressionInput
                        value={expression}
                        onChange={setExpression}
                        textareaRef={textareaRef}
                        onSolve={solve}
                        onClear={clear}
                        onPaste={handlePaste}
                        intent={
                            expression.trim() ? (
                                <div className="intent-chip-row">
                                    <Dropdown
                                        className="intent-chip"
                                        size="small"
                                        aria-label={t("solve.intent")}
                                        value={t(
                                            INTENT_OPTIONS.find(
                                                (option) => option.value === intentKind,
                                            )!.labelKey,
                                        )}
                                        selectedOptions={[intentKind]}
                                        onOptionSelect={(_, data) =>
                                            setIntentChoice({
                                                expression,
                                                kind: data.optionValue as IntentKind,
                                            })
                                        }
                                    >
                                        {INTENT_OPTIONS.map((option) => (
                                            <Option key={option.value} value={option.value}>
                                                {t(option.labelKey)}
                                            </Option>
                                        ))}
                                    </Dropdown>
                                    {detected.detail ? (
                                        <Text className="intent-chip__detail">
                                            {detected.detail}
                                        </Text>
                                    ) : null}
                                </div>
                            ) : null
                        }
                    >
                        <div className="solve-options">
                            <Dropdown
                                aria-label={t("solve.category")}
                                value={t(currentCategory.labelKey)}
                                selectedOptions={[category]}
                                onOptionSelect={(_, data) =>
                                    setCategory(data.optionValue as "auto" | SolverCategory)
                                }
                            >
                                {CATEGORIES.map((item) => (
                                    <Option key={item.value} value={item.value}>
                                        {t(item.labelKey)}
                                    </Option>
                                ))}
                            </Dropdown>
                            <Switch
                                label={t("solve.tutorMode")}
                                checked={tutorMode}
                                onChange={(_, data) => setTutorMode(data.checked)}
                            />
                            <Switch
                                label={t("solve.checkMode")}
                                checked={checkMode}
                                onChange={(_, data) => setCheckMode(data.checked)}
                            />
                        </div>
                        {checkMode ? (
                            <Card className="check-work">
                                <Textarea
                                    aria-label={t("solve.workLabel")}
                                    rows={4}
                                    resize="vertical"
                                    placeholder={t("solve.workPlaceholder")}
                                    value={workText}
                                    onChange={(_, data) => setWorkText(data.value)}
                                />
                                <div className="check-work__actions">
                                    <Button appearance="primary" size="small" onClick={runCheck}>
                                        {t("solve.check")}
                                    </Button>
                                    {checkResult ? (
                                        <Text
                                            weight="semibold"
                                            className={`check-work__verdict ${
                                                checkResult.checks.length === 0
                                                    ? ""
                                                    : checkResult.valid
                                                      ? "is-ok"
                                                      : "is-wrong"
                                            }`}
                                        >
                                            {checkResult.checks.length === 0
                                                ? t("solve.checkAddLine")
                                                : checkResult.valid
                                                  ? t("solve.checkAllOk")
                                                  : t("solve.checkMistake")}
                                        </Text>
                                    ) : null}
                                </div>
                                {checkResult ? (
                                    <List className="check-work__list">
                                        {checkResult.checks.map((check, index) => (
                                            <ListItem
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
                                                    <Text as="p" className="check-work__reason">
                                                        {check.reason}
                                                    </Text>
                                                ) : null}
                                            </ListItem>
                                        ))}
                                    </List>
                                ) : null}
                            </Card>
                        ) : null}
                        <TabList
                            className="solve-modes"
                            aria-label={t("solve.inputMode")}
                            selectedValue={inputMode}
                            onTabSelect={(_, data) => {
                                const next = data.value as InputMode;
                                setInputMode(next);
                                if (next !== "editor") setLatexSeed(undefined);
                            }}
                        >
                            {INPUT_MODES.map((mode) => (
                                <Tab key={mode.value} value={mode.value}>
                                    {t(mode.labelKey)}
                                </Tab>
                            ))}
                        </TabList>
                        {inputMode === "keyboard" ? (
                            <MathKeyboard onInsert={insert} onDelete={backspace} />
                        ) : null}
                        {inputMode === "scan" ? (
                            <ScanPanel
                                busy={ocr.busy}
                                progress={ocr.progress}
                                recognizeFile={ocr.recognizeFile}
                                recognizeDataUrl={ocr.recognizeDataUrl}
                                onInsert={applyOcr}
                                onClose={() => setInputMode("text")}
                            />
                        ) : null}
                        {inputMode === "ink" ? (
                            <InkPanel
                                busy={ocr.busy}
                                onRecognize={(dataUrl) => {
                                    void ocr.recognizeDataUrl(dataUrl, true).then(applyOcr);
                                }}
                                onClose={() => setInputMode("text")}
                            />
                        ) : null}
                        {ocr.error ? <StateMessage kind="error" title={ocr.error} /> : null}
                        {inputMode === "editor" ? (
                            <EquationEditor
                                initialLatex={latexSeed}
                                onChange={setExpression}
                                onSolve={solve}
                                onClose={() => {
                                    setInputMode("text");
                                    setLatexSeed(undefined);
                                }}
                            />
                        ) : null}
                    </ExpressionInput>
                </section>

                <section className="solve-results" aria-live="polite" ref={resultsRef}>
                    {busy ? <StateMessage kind="loading" title={t("solve.solving")} /> : null}
                    {!busy && error ? (
                        <StateMessage kind="error" title={t("solve.errorTitle")} detail={error} />
                    ) : null}
                    {!busy && systemError ? (
                        <StateMessage
                            kind="error"
                            title={t("solve.cannotSolveSystem")}
                            detail={systemError}
                        />
                    ) : null}
                    {!busy && result?.error ? (
                        <StateMessage
                            kind="error"
                            title={t("solve.cannotSolve")}
                            detail={result.error}
                        />
                    ) : null}
                    {!busy && result && !result.error ? (
                        <>
                            {restoredShare ? (
                                <Text className="shared-badge">{t("solve.sharedBadge")}</Text>
                            ) : null}
                            <ResultCard label={t("solve.result")}>
                                <MathBlock latex={result.resultLatex || result.latex} />
                                {formattedResult ? (
                                    <Text className="result-alternate">
                                        {availableFormats
                                            .filter((format) => format === activeFormat)
                                            .map((format) =>
                                                format === "decimal"
                                                    ? t("solve.formatDecimal")
                                                    : t("solve.formatDegrees"),
                                            )
                                            .join("")}
                                        {": "}
                                        {formattedResult}
                                    </Text>
                                ) : null}
                                <div className="result-formats">
                                    <Dropdown
                                        size="small"
                                        aria-label={t("solve.format")}
                                        value={
                                            activeFormat === "decimal"
                                                ? t("solve.formatDecimal")
                                                : activeFormat === "degrees"
                                                  ? t("solve.formatDegrees")
                                                  : t("solve.formatExact")
                                        }
                                        selectedOptions={[activeFormat]}
                                        onOptionSelect={(_, data) =>
                                            setFormatMode(data.optionValue as ResultFormat)
                                        }
                                    >
                                        {availableFormats.map((format) => (
                                            <Option key={format} value={format}>
                                                {format === "decimal"
                                                    ? t("solve.formatDecimal")
                                                    : format === "degrees"
                                                      ? t("solve.formatDegrees")
                                                      : t("solve.formatExact")}
                                            </Option>
                                        ))}
                                    </Dropdown>
                                </div>
                            </ResultCard>
                            {result.verification ? (
                                <Text
                                    as="p"
                                    className={`verification ${result.verification.ok ? "is-ok" : "is-wrong"}`}
                                >
                                    {result.verification.detail}
                                </Text>
                            ) : null}
                            {result.warnings?.length ? (
                                <MessageBar intent="warning">
                                    <MessageBarBody>
                                        <List>
                                            {result.warnings.map((warning) => (
                                                <ListItem key={warning}>{warning}</ListItem>
                                            ))}
                                        </List>
                                    </MessageBarBody>
                                </MessageBar>
                            ) : null}
                            {result.alternate ? (
                                <ResultCard label={result.alternate.label}>
                                    <MathBlock latex={result.alternate.resultLatex} />
                                    <StepList steps={result.alternate.steps} />
                                </ResultCard>
                            ) : null}
                            {result.methods?.map((method) => (
                                <ResultCard key={method.id} label={method.label}>
                                    <MathBlock latex={method.resultLatex} />
                                    <StepList steps={method.steps} />
                                </ResultCard>
                            ))}
                            {result.steps.length ? (
                                <ResultCard
                                    label={t("solve.steps", { count: result.steps.length })}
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
                                                    t("solve.copied"),
                                                )
                                            }
                                        >
                                            {t("solve.copy")}
                                        </Button>
                                    }
                                >
                                    <StepList steps={tutorSteps} />
                                    {tutorMode ? (
                                        <div className="tutor-controls">
                                            <Text className="tutor-controls__count">
                                                {t("solve.tutorCount", {
                                                    shown: Math.min(
                                                        visibleSteps,
                                                        result.steps.length,
                                                    ),
                                                    total: result.steps.length,
                                                })}
                                            </Text>
                                            {visibleSteps < result.steps.length ? (
                                                <>
                                                    <Button
                                                        appearance="primary"
                                                        size="small"
                                                        icon={<ArrowRightRegular />}
                                                        onClick={() =>
                                                            setVisibleSteps((value) => value + 1)
                                                        }
                                                    >
                                                        {t("solve.nextStep")}
                                                    </Button>
                                                    <div className="tutor-turn">
                                                        <Text weight="semibold">
                                                            {t("solve.yourTurn")}
                                                        </Text>
                                                        <Input
                                                            size="small"
                                                            aria-label={t("solve.yourTurnPrompt")}
                                                            placeholder={t(
                                                                "solve.yourTurnPlaceholder",
                                                            )}
                                                            value={turnInput}
                                                            onChange={(_, data) =>
                                                                setTurnState({
                                                                    step: visibleSteps,
                                                                    input: data.value,
                                                                    feedback:
                                                                        turnState.step ===
                                                                        visibleSteps
                                                                            ? turnState.feedback
                                                                            : null,
                                                                })
                                                            }
                                                            onKeyDown={(event) => {
                                                                if (event.key === "Enter") {
                                                                    event.preventDefault();
                                                                    checkTurn();
                                                                }
                                                            }}
                                                        />
                                                        <Button
                                                            size="small"
                                                            onClick={checkTurn}
                                                            disabled={!turnInput.trim()}
                                                        >
                                                            {t("solve.yourTurnCheck")}
                                                        </Button>
                                                        <Button
                                                            appearance="subtle"
                                                            size="small"
                                                            onClick={() =>
                                                                setHintState({
                                                                    step: visibleSteps,
                                                                    level: Math.min(
                                                                        3,
                                                                        hintLevel + 1,
                                                                    ),
                                                                })
                                                            }
                                                            disabled={hintLevel >= 3}
                                                        >
                                                            {hintLevel
                                                                ? t("solve.hintNext")
                                                                : t("solve.hint")}
                                                        </Button>
                                                    </div>
                                                    {turnFeedback ? (
                                                        <Text
                                                            as="p"
                                                            className="tutor-turn__feedback is-wrong"
                                                        >
                                                            {turnFeedback.message}
                                                        </Text>
                                                    ) : null}
                                                    {hintLevel > 0 ? (
                                                        <div className="tutor-hints">
                                                            <Text className="tutor-hints__level">
                                                                {t("solve.hintLevel", {
                                                                    level: hintLevel,
                                                                })}
                                                            </Text>
                                                            <List>
                                                                {hints
                                                                    .slice(0, hintLevel)
                                                                    .map((hint) => (
                                                                        <ListItem key={hint}>
                                                                            {hint}
                                                                        </ListItem>
                                                                    ))}
                                                            </List>
                                                        </div>
                                                    ) : null}
                                                </>
                                            ) : (
                                                <Text className="tutor-controls__done">
                                                    {t("solve.allStepsShown")}
                                                </Text>
                                            )}
                                        </div>
                                    ) : null}
                                </ResultCard>
                            ) : null}
                        </>
                    ) : null}
                    {!busy && systemResult ? (
                        <>
                            <ResultCard label={t("solve.systemSolution")}>
                                {noSystemValues ? (
                                    <Text as="p" className="system-value">
                                        {systemMessage}
                                    </Text>
                                ) : (
                                    <div className="system-values">
                                        {Object.entries(systemResult.values).map(
                                            ([name, value]) => (
                                                <Text key={name} className="system-value">
                                                    <Text as="strong" weight="semibold">
                                                        {name}
                                                    </Text>{" "}
                                                    = {formatValue(value)}
                                                </Text>
                                            ),
                                        )}
                                    </div>
                                )}
                            </ResultCard>
                            <ResultCard
                                label={t("solve.steps", { count: systemResult.steps.length })}
                            >
                                <List as="ol" className="system-steps">
                                    {systemResult.steps.map((step, index) => (
                                        <ListItem key={index}>
                                            <code>{step}</code>
                                        </ListItem>
                                    ))}
                                </List>
                            </ResultCard>
                        </>
                    ) : null}

                    {selectedText ? (
                        <div
                            className="math-lens"
                            role="toolbar"
                            aria-label={t("solve.lensLabel")}
                            // Clicking a lens button must not collapse the selection
                            // it acts on.
                            onMouseDown={(event) => event.preventDefault()}
                        >
                            <Text className="math-lens__text">{selectedText}</Text>
                            <Button
                                appearance="subtle"
                                size="small"
                                icon={<CopyRegular />}
                                onClick={() => void copy(selectedText, t("solve.copied"))}
                            >
                                {t("solve.lensCopy")}
                            </Button>
                            <Button appearance="subtle" size="small" onClick={graphSelection}>
                                {t("solve.lensGraph")}
                            </Button>
                            <Button appearance="subtle" size="small" onClick={notebookSelection}>
                                {t("solve.lensNotebook")}
                            </Button>
                            <Button
                                appearance="transparent"
                                size="small"
                                aria-label={t("solve.clear")}
                                onClick={() => setSelectedText("")}
                            >
                                {"\u00D7"}
                            </Button>
                        </div>
                    ) : null}

                    {!busy && exportable ? (
                        <div
                            className="solution-actions"
                            role="group"
                            aria-label={t("solve.result")}
                        >
                            <Tooltip content={t("solve.copyResult")} relationship="label">
                                <Button
                                    appearance="subtle"
                                    size="small"
                                    icon={<CopyRegular />}
                                    aria-label={t("solve.copyResult")}
                                    onClick={() =>
                                        void copy(
                                            exportable.raw || exportable.resultLatex,
                                            t("solve.copied"),
                                        )
                                    }
                                >
                                    {t("solve.copy")}
                                </Button>
                            </Tooltip>
                            <Tooltip content={t("solve.copyLaTeX")} relationship="label">
                                <Button
                                    appearance="subtle"
                                    size="small"
                                    aria-label={t("solve.copyLaTeX")}
                                    onClick={() =>
                                        void copy(exportable.resultLatex, t("solve.copied"))
                                    }
                                >
                                    LaTeX
                                </Button>
                            </Tooltip>
                            <Button
                                appearance="subtle"
                                size="small"
                                onClick={() => {
                                    void toMathML(exportable.resultLatex)
                                        .then((mathml) => copy(mathml, t("solve.copied")))
                                        .catch(() =>
                                            notify(t("solve.copyFailed"), undefined, "error"),
                                        );
                                }}
                            >
                                MathML
                            </Button>
                            <Tooltip content={t("solve.shareLink")} relationship="label">
                                <Button
                                    appearance="subtle"
                                    size="small"
                                    icon={<ShareRegular />}
                                    aria-label={t("solve.share")}
                                    onClick={() => shareSolution(exportable)}
                                >
                                    {t("solve.share")}
                                </Button>
                            </Tooltip>
                            <Button
                                appearance="subtle"
                                size="small"
                                onClick={() => {
                                    downloadText(
                                        "solution.md",
                                        solutionToMarkdown(expression, exportable),
                                        "text/markdown",
                                    );
                                    notify(t("solve.exportedMarkdown"));
                                }}
                            >
                                Markdown
                            </Button>
                            <Tooltip content={t("solve.downloadTex")} relationship="label">
                                <Button
                                    appearance="subtle"
                                    size="small"
                                    icon={<ArrowDownloadRegular />}
                                    aria-label={t("solve.downloadTex")}
                                    onClick={() => {
                                        try {
                                            downloadTex(
                                                "solution.tex",
                                                solutionToTex(expression, exportable),
                                            );
                                        } catch {
                                            notify(t("solve.copyFailed"), undefined, "error");
                                        }
                                    }}
                                >
                                    .tex
                                </Button>
                            </Tooltip>
                            <Button
                                appearance="subtle"
                                size="small"
                                onClick={() => {
                                    downloadText(
                                        "solution.html",
                                        solutionToHtml(expression, exportable, t("solve.result")),
                                        "text/html",
                                    );
                                    notify(t("solve.exportedHtml"));
                                }}
                            >
                                HTML
                            </Button>
                            <Tooltip content={t("solve.printSolution")} relationship="label">
                                <Button
                                    appearance="subtle"
                                    size="small"
                                    icon={<PrintRegular />}
                                    aria-label={t("solve.print")}
                                    onClick={() => window.print()}
                                >
                                    {t("solve.print")}
                                </Button>
                            </Tooltip>
                        </div>
                    ) : null}
                    {!busy && !result && !systemResult && !error && !systemError ? (
                        <StateMessage
                            kind="empty"
                            title={t("solve.emptyTitle")}
                            detail={t("solve.emptyDetail")}
                        />
                    ) : null}
                </section>
            </div>

            <Accordion className="history-panel" collapsible defaultOpenItems="history">
                <AccordionItem value="history">
                    <AccordionHeader>
                        <span className="history__title">
                            <HistoryRegular /> {t("solve.history")}
                        </span>
                        <Text className="history__count">
                            {t("solve.historySaved", { count: history.entries.length })}
                        </Text>
                    </AccordionHeader>
                    <AccordionPanel>
                        <section className="history">
                            {history.entries.length ? (
                                <div className="history__head">
                                    <Button
                                        appearance="subtle"
                                        size="small"
                                        onClick={history.clear}
                                    >
                                        {t("solve.historyClear")}
                                    </Button>
                                </div>
                            ) : null}
                            {history.error ? (
                                <StateMessage kind="error" title={history.error} />
                            ) : null}
                            {history.entries.length === 0 ? (
                                <Text as="p" className="history__empty">
                                    {t("solve.historyEmpty")}
                                </Text>
                            ) : (
                                <List className="history__list">
                                    {history.entries.slice(0, 8).map((entry) => (
                                        <ListItem key={entry.id} className="history__item">
                                            <Button
                                                appearance="transparent"
                                                className="history__entry"
                                                onClick={() => {
                                                    // A solve still running for the old text must not land here.
                                                    solveRequest.current++;
                                                    turnRequest.current++;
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
                                            </Button>
                                            <Button
                                                appearance="subtle"
                                                size="small"
                                                icon={<DeleteRegular />}
                                                aria-label={t("solve.historyRemove", {
                                                    expression: entry.expression,
                                                })}
                                                onClick={() => history.remove(entry.id)}
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            )}
                        </section>
                    </AccordionPanel>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
