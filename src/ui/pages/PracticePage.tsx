import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
    Button,
    Checkbox,
    Dropdown,
    Field,
    Input,
    Option,
    ProgressBar,
} from "@fluentui/react-components";
import { PageHeader } from "../components/PageHeader.js";
import { MathBlock } from "../components/MathBlock.js";
import { StateMessage } from "../components/StateMessage.js";
import { useChart } from "../hooks/useChart.js";
import { PracticeGenerator } from "../../practice/PracticeGenerator.js";
import { PracticeSessionManager } from "../../practice/PracticeSession.js";
import { PracticeStore } from "../../storage/PracticeStore.js";
import { getAppDb } from "../../storage/appDb.js";
import type { PracticeProblem, PracticeSession, SolverCategory } from "../../types/index.js";
import "../styles/practice.css";

const PRACTICE_CATEGORIES: { value: SolverCategory; label: string }[] = [
    { value: "algebra", label: "Algebra" },
    { value: "arithmetic", label: "Arithmetic" },
    { value: "trigonometry", label: "Trigonometry" },
    { value: "calculus", label: "Calculus" },
];

const DIFFICULTIES: { value: 1 | 2 | 3; label: string }[] = [
    { value: 1, label: "Easy" },
    { value: 2, label: "Medium" },
    { value: 3, label: "Hard" },
];

const COUNTS = [5, 10, 15, 20];

function formatTime(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

interface Feedback {
    correct: boolean;
    answer: string;
}

interface SummaryData {
    score: number;
    total: number;
    mistakes: { problem: PracticeProblem; index: number }[];
}

export function PracticePage(): React.ReactElement {
    const generator = useMemo(() => new PracticeGenerator(), []);
    const store = useMemo(() => new PracticeStore(getAppDb()), []);
    const managerRef = useRef<PracticeSessionManager | null>(null);
    const timeoutRef = useRef<number | null>(null);
    const lockedRef = useRef(false);
    const chartRef = useRef<HTMLDivElement | null>(null);

    const [phase, setPhase] = useState<"setup" | "session" | "summary">("setup");
    const [categories, setCategories] = useState<SolverCategory[]>(
        PRACTICE_CATEGORIES.map((item) => item.value),
    );
    const [difficulty, setDifficulty] = useState<1 | 2 | 3>(1);
    const [count, setCount] = useState(10);
    const [startError, setStartError] = useState("");

    const [problem, setProblem] = useState<PracticeProblem | null>(null);
    const [progress, setProgress] = useState({ current: 1, total: 0 });
    const [answer, setAnswer] = useState("");
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [hintCount, setHintCount] = useState(0);
    const [elapsed, setElapsed] = useState(0);

    const [summary, setSummary] = useState<SummaryData | null>(null);
    const [saveError, setSaveError] = useState("");
    const [history, setHistory] = useState<PracticeSession[]>([]);
    const [historyError, setHistoryError] = useState("");

    useEffect(
        () => () => {
            if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
        },
        [],
    );

    useEffect(() => {
        if (phase !== "session") return;
        const id = window.setInterval(() => {
            setElapsed(managerRef.current?.elapsedMs ?? 0);
        }, 1000);
        return () => window.clearInterval(id);
    }, [phase]);

    const chartData = useMemo(() => {
        if (!summary) return null;
        const incorrect = summary.mistakes.length;
        return {
            labels: ["Correct", "Incorrect"],
            values: [summary.total - incorrect, incorrect],
        };
    }, [summary]);

    useChart(chartRef, phase === "summary" ? chartData : null);

    const start = (): void => {
        const problems = generator.generateBatch(categories, difficulty, count);
        if (problems.length === 0) {
            setStartError("Select at least one category.");
            return;
        }
        const manager = new PracticeSessionManager(store);
        manager.start(problems);
        managerRef.current = manager;
        lockedRef.current = false;
        setStartError("");
        setProblem(manager.currentProblem);
        setProgress(manager.progress);
        setAnswer("");
        setFeedback(null);
        setHintCount(0);
        setElapsed(0);
        setSummary(null);
        setSaveError("");
        setPhase("session");
    };

    const complete = useCallback(async (): Promise<void> => {
        const manager = managerRef.current;
        if (!manager) return;
        setPhase("summary");
        setSummary({
            score: manager.getScore(),
            total: manager.progress.total,
            mistakes: manager.getMistakes(),
        });
        try {
            await manager.finish();
        } catch {
            setSaveError("Could not save this session.");
        }
        try {
            const sessions = await store.getAll();
            setHistory([...sessions].sort((a, b) => b.date - a.date).slice(0, 5));
            setHistoryError("");
        } catch {
            setHistoryError("Could not load saved sessions.");
        }
    }, [store]);

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        const manager = managerRef.current;
        if (!manager || !problem || lockedRef.current || !answer.trim()) return;
        lockedRef.current = true;
        const correct = manager.submitAnswer(answer);
        setFeedback({ correct, answer: problem.answer });
        timeoutRef.current = window.setTimeout(() => {
            timeoutRef.current = null;
            lockedRef.current = false;
            if (manager.isComplete) {
                void complete();
                return;
            }
            setProblem(manager.currentProblem);
            setProgress(manager.progress);
            setAnswer("");
            setFeedback(null);
            setHintCount(0);
        }, 1200);
    };

    const restart = (): void => {
        managerRef.current = null;
        lockedRef.current = false;
        setPhase("setup");
        setProblem(null);
        setProgress({ current: 1, total: 0 });
        setAnswer("");
        setFeedback(null);
        setHintCount(0);
        setElapsed(0);
        setSummary(null);
        setSaveError("");
    };

    return (
        <div className="page practice-page">
            <PageHeader
                title="Practice"
                subtitle="Work through generated problems and review your mistakes."
            />

            {phase === "setup" ? (
                <section className="practice-setup">
                    <div className="practice-categories" role="group" aria-label="Categories">
                        {PRACTICE_CATEGORIES.map((item) => (
                            <Checkbox
                                key={item.value}
                                label={item.label}
                                checked={categories.includes(item.value)}
                                onChange={(_, data) =>
                                    setCategories((previous) => {
                                        const on = data.checked === true;
                                        if (on) {
                                            return previous.includes(item.value)
                                                ? previous
                                                : [...previous, item.value];
                                        }
                                        return previous.filter((value) => value !== item.value);
                                    })
                                }
                            />
                        ))}
                    </div>
                    <div className="practice-setup__grid">
                        <div className="practice-field">
                            <span className="practice-field__label" id="practice-difficulty-label">
                                Difficulty
                            </span>
                            <Dropdown
                                aria-labelledby="practice-difficulty-label"
                                value={
                                    DIFFICULTIES.find((item) => item.value === difficulty)?.label ??
                                    "Easy"
                                }
                                selectedOptions={[String(difficulty)]}
                                onOptionSelect={(_, data) => {
                                    const next = Number(data.optionValue);
                                    if (next === 1 || next === 2 || next === 3) setDifficulty(next);
                                }}
                            >
                                {DIFFICULTIES.map((item) => (
                                    <Option key={item.value} value={String(item.value)}>
                                        {item.label}
                                    </Option>
                                ))}
                            </Dropdown>
                        </div>
                        <div className="practice-field">
                            <span className="practice-field__label" id="practice-count-label">
                                Problems
                            </span>
                            <Dropdown
                                aria-labelledby="practice-count-label"
                                value={`${count} problems`}
                                selectedOptions={[String(count)]}
                                onOptionSelect={(_, data) => {
                                    const next = Number(data.optionValue);
                                    if (COUNTS.some((value) => value === next)) setCount(next);
                                }}
                            >
                                {COUNTS.map((value) => (
                                    <Option key={value} value={String(value)}>
                                        {`${value} problems`}
                                    </Option>
                                ))}
                            </Dropdown>
                        </div>
                    </div>
                    {startError ? <StateMessage kind="error" title={startError} /> : null}
                    <div className="practice-setup__actions">
                        <Button
                            appearance="primary"
                            onClick={start}
                            disabled={categories.length === 0}
                        >
                            Start
                        </Button>
                    </div>
                </section>
            ) : null}

            {phase === "session" && problem ? (
                <section className="practice-session">
                    <div className="practice-session__meta">
                        <span>
                            Problem {progress.current} of {progress.total}
                        </span>
                        <span className="practice-timer" role="timer" aria-label="Elapsed time">
                            {formatTime(elapsed)}
                        </span>
                    </div>
                    <ProgressBar
                        value={progress.total ? progress.current / progress.total : 0}
                        aria-label="Session progress"
                    />
                    <div className="practice-question">
                        <p className="practice-question__text">{problem.question}</p>
                        <MathBlock latex={problem.questionLatex} />
                    </div>
                    <form className="practice-answer" onSubmit={submit}>
                        <Field label="Your answer" className="practice-answer__field">
                            <Input
                                key={problem.id}
                                autoFocus
                                value={answer}
                                disabled={feedback !== null}
                                aria-describedby="practice-feedback"
                                onChange={(_, data) => setAnswer(data.value)}
                            />
                        </Field>
                        <Button
                            type="submit"
                            appearance="primary"
                            disabled={feedback !== null || !answer.trim()}
                        >
                            Check
                        </Button>
                    </form>
                    <div
                        id="practice-feedback"
                        className={`practice-feedback${
                            feedback
                                ? feedback.correct
                                    ? " practice-feedback--correct"
                                    : " practice-feedback--incorrect"
                                : ""
                        }`}
                        role="status"
                        aria-live="polite"
                    >
                        {feedback
                            ? feedback.correct
                                ? "Correct"
                                : `Answer: ${feedback.answer}`
                            : ""}
                    </div>
                    <div className="practice-hints">
                        <div className="practice-hints__head">
                            <span className="practice-field__label">Hints</span>
                            <Button
                                appearance="subtle"
                                size="small"
                                onClick={() =>
                                    setHintCount((value) =>
                                        Math.min(value + 1, problem.hints.length),
                                    )
                                }
                                disabled={hintCount >= problem.hints.length}
                            >
                                Hint
                            </Button>
                        </div>
                        {hintCount > 0 ? (
                            <ol className="practice-hints__list">
                                {problem.hints.slice(0, hintCount).map((hint, index) => (
                                    <li key={index}>{hint}</li>
                                ))}
                            </ol>
                        ) : null}
                    </div>
                </section>
            ) : null}

            {phase === "summary" && summary ? (
                <section className="practice-summary">
                    <div className="practice-score">
                        <span className="practice-score__value">{Math.round(summary.score)}%</span>
                        <span className="practice-score__label">
                            {summary.total - summary.mistakes.length} of {summary.total} correct
                        </span>
                    </div>
                    <div className="practice-chart">
                        <div ref={chartRef} role="img" aria-label="Correct and incorrect answers" />
                    </div>
                    {saveError ? <StateMessage kind="error" title={saveError} /> : null}
                    {summary.mistakes.length > 0 ? (
                        <section className="practice-mistakes">
                            <h2 className="practice-section__title">Mistakes</h2>
                            <ul className="practice-mistakes__list">
                                {summary.mistakes.map(({ problem: missed, index }) => (
                                    <li key={missed.id} className="practice-mistakes__item">
                                        <span className="practice-mistakes__index">
                                            Problem {index}
                                        </span>
                                        <span className="practice-mistakes__question">
                                            {missed.question}
                                        </span>
                                        <span className="practice-mistakes__answer">
                                            Answer: {missed.answer}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ) : null}
                    <section className="practice-history">
                        <h2 className="practice-section__title">Recent sessions</h2>
                        {historyError ? <StateMessage kind="error" title={historyError} /> : null}
                        {history.length === 0 ? (
                            <p className="practice-history__empty">
                                Saved sessions will appear here.
                            </p>
                        ) : (
                            <ul className="practice-history__list">
                                {history.map((session) => (
                                    <li key={session.id} className="practice-history__item">
                                        <span>{new Date(session.date).toLocaleDateString()}</span>
                                        <span className="practice-history__score">
                                            {Math.round(session.score)}%
                                        </span>
                                        <span className="practice-history__count">
                                            {session.problems.length} problems
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                    <div className="practice-summary__actions">
                        <Button appearance="primary" onClick={restart}>
                            Start new session
                        </Button>
                    </div>
                </section>
            ) : null}
        </div>
    );
}
