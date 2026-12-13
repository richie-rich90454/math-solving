import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
    Badge,
    Button,
    Card,
    Checkbox,
    Dropdown,
    Field,
    Input,
    MessageBar,
    MessageBarBody,
    MessageBarTitle,
    Option,
    ProgressBar,
    Text,
} from "@fluentui/react-components";
import { PageHeader } from "../components/PageHeader.js";
import { MathBlock } from "../components/MathBlock.js";
import { StateMessage } from "../components/StateMessage.js";
import { useChart } from "../hooks/useChart.js";
import { PracticeGenerator } from "../../practice/PracticeGenerator.js";
import { PracticeSessionManager } from "../../practice/PracticeSession.js";
import { explainProblem } from "../../practice/PracticeExplain.js";
import type { Explanation } from "../../practice/PracticeExplain.js";
import {
    deleteSet,
    dueCount,
    dueProblems,
    loadSets,
    loadStreak,
    recordAnswer,
    recordSessionDay,
    saveSet,
    suggestedDifficulty,
} from "../../practice/PracticeSrs.js";
import type { PracticeSet, StreakState } from "../../practice/PracticeSrs.js";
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

function difficultyLabel(value: 1 | 2 | 3): string {
    return DIFFICULTIES.find((item) => item.value === value)?.label ?? "Easy";
}

function capitalize(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

interface Feedback {
    correct: boolean;
    answer: string;
}

interface MistakeReview {
    problem: PracticeProblem;
    index: number;
    answer: string;
    explanation: Explanation;
}

interface SummaryData {
    score: number;
    total: number;
    results: { problem: PracticeProblem; correct: boolean }[];
    mistakes: MistakeReview[];
}

function ExplanationList({
    explanation,
    limit,
}: {
    explanation: Explanation;
    limit?: number;
}): React.ReactElement {
    const steps = limit ? explanation.steps.slice(0, limit) : explanation.steps;
    return (
        <ol className="practice-explanation">
            {steps.map((step, index) => (
                <li key={index}>
                    <Text as="span">{step.description}</Text>
                    {step.latex ? <MathBlock latex={step.latex} display={false} /> : null}
                </li>
            ))}
        </ol>
    );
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
    const [autoTune, setAutoTune] = useState(false);
    const [includeReviews, setIncludeReviews] = useState(true);
    const [due, setDue] = useState(() => dueCount());
    const [streak, setStreak] = useState<StreakState>(() => loadStreak());
    const [sets, setSets] = useState<PracticeSet[]>(() => loadSets());
    const [setName, setSetName] = useState("");

    const [problem, setProblem] = useState<PracticeProblem | null>(null);
    const [progress, setProgress] = useState({ current: 1, total: 0 });
    const [answer, setAnswer] = useState("");
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [explanation, setExplanation] = useState<Explanation | null>(null);
    const [hintCount, setHintCount] = useState(0);
    const [elapsed, setElapsed] = useState(0);

    const [summary, setSummary] = useState<SummaryData | null>(null);
    const [saveError, setSaveError] = useState("");
    const [history, setHistory] = useState<PracticeSession[]>([]);
    const [historyError, setHistoryError] = useState("");

    const suggested = autoTune ? suggestedDifficulty(categories, difficulty) : difficulty;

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
        const byCategory = new Map<SolverCategory, { correct: number; total: number }>();
        for (const result of summary.results) {
            const entry = byCategory.get(result.problem.category) ?? { correct: 0, total: 0 };
            entry.total += 1;
            if (result.correct) entry.correct += 1;
            byCategory.set(result.problem.category, entry);
        }
        if (byCategory.size > 1) {
            return {
                labels: [...byCategory.keys()].map(capitalize),
                values: [...byCategory.values()].map((entry) =>
                    Math.round((entry.correct / entry.total) * 100),
                ),
            };
        }
        const incorrect = summary.mistakes.length;
        return {
            labels: ["Correct", "Incorrect"],
            values: [summary.total - incorrect, incorrect],
        };
    }, [summary]);

    useChart(chartRef, phase === "summary" ? chartData : null);

    const start = (): void => {
        const reviews = includeReviews ? dueProblems().slice(0, count) : [];
        const problems = [
            ...reviews,
            ...generator.generateBatch(categories, suggested, count - reviews.length),
        ];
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
        setExplanation(null);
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
            results: manager.getResults().map(({ problem: item, correct }) => ({
                problem: item,
                correct,
            })),
            mistakes: manager.getMistakes().map((mistake) => ({
                ...mistake,
                explanation: explainProblem(mistake.problem),
            })),
        });
        setStreak(recordSessionDay());
        setDue(dueCount());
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
        recordAnswer(problem, correct);
        setFeedback({ correct, answer: problem.answer });
        setExplanation(correct ? null : explainProblem(problem));
        timeoutRef.current = window.setTimeout(
            () => {
                timeoutRef.current = null;
                lockedRef.current = false;
                if (manager.isComplete) {
                    void complete();
                    return;
                }
                manager.beginProblem();
                setProblem(manager.currentProblem);
                setProgress(manager.progress);
                setAnswer("");
                setFeedback(null);
                setExplanation(null);
                setHintCount(0);
            },
            correct ? 900 : 1800,
        );
    };

    const restart = (): void => {
        managerRef.current = null;
        lockedRef.current = false;
        setPhase("setup");
        setProblem(null);
        setProgress({ current: 1, total: 0 });
        setAnswer("");
        setFeedback(null);
        setExplanation(null);
        setHintCount(0);
        setElapsed(0);
        setSummary(null);
        setSaveError("");
        setDue(dueCount());
        setStreak(loadStreak());
        setSets(loadSets());
    };

    const saveCurrentSet = (): void => {
        const name = setName.trim();
        if (!name) return;
        setSets(saveSet({ name, categories, difficulty, count }));
        setSetName("");
    };

    const loadSet = (set: PracticeSet): void => {
        setCategories(set.categories);
        setDifficulty(set.difficulty);
        setCount(set.count);
    };

    return (
        <div className="page practice-page">
            <PageHeader
                title="Practice"
                subtitle="Work through generated problems and review your mistakes."
            />

            <ol className="practice-flow" aria-label="Practice flow">
                {(["setup", "session", "summary"] as const).map((step) => (
                    <li
                        key={step}
                        className="practice-flow__step"
                        aria-current={phase === step ? "step" : undefined}
                    >
                        <Badge
                            appearance={phase === step ? "filled" : "tint"}
                            color={phase === step ? "brand" : "informative"}
                            size="large"
                        >
                            {capitalize(step)}
                        </Badge>
                    </li>
                ))}
            </ol>

            {phase === "setup" ? (
                <Card appearance="outline" className="practice-setup">
                    <Text as="h2" className="section-heading" size={500} weight="semibold">
                        Set up your session
                    </Text>
                    <div className="practice-streak" aria-label="Practice streak">
                        <Text className="practice-streak__current" weight="semibold">
                            {streak.current}-day streak
                        </Text>
                        <Text className="practice-streak__best">Best: {streak.best}</Text>
                    </div>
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
                            <Text
                                className="practice-field__label"
                                id="practice-difficulty-label"
                                weight="semibold"
                            >
                                Difficulty
                            </Text>
                            <Dropdown
                                aria-labelledby="practice-difficulty-label"
                                value={difficultyLabel(difficulty)}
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
                            <Checkbox
                                label="Auto-tune difficulty from accuracy"
                                checked={autoTune}
                                onChange={(_, data) => setAutoTune(data.checked === true)}
                            />
                            {autoTune && suggested !== difficulty ? (
                                <Text className="practice-field__note">
                                    Suggested: {difficultyLabel(suggested)}
                                </Text>
                            ) : null}
                        </div>
                        <div className="practice-field">
                            <Text
                                className="practice-field__label"
                                id="practice-count-label"
                                weight="semibold"
                            >
                                Problems
                            </Text>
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
                            {due > 0 ? (
                                <Checkbox
                                    label={`Review ${due} due problem${due === 1 ? "" : "s"} first`}
                                    checked={includeReviews}
                                    onChange={(_, data) => setIncludeReviews(data.checked === true)}
                                />
                            ) : null}
                        </div>
                    </div>
                    <details className="practice-sets" open>
                        <summary className="practice-subheading">
                            <Text weight="semibold">Custom sets</Text>
                        </summary>
                        <div className="practice-sets__row">
                            <Input
                                value={setName}
                                placeholder="Set name"
                                aria-label="Set name"
                                onChange={(_, data) => setSetName(data.value)}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                        event.preventDefault();
                                        saveCurrentSet();
                                    }
                                }}
                            />
                            <Button onClick={saveCurrentSet} disabled={!setName.trim()}>
                                Save set
                            </Button>
                        </div>
                        {sets.length > 0 ? (
                            <ul className="practice-sets__list">
                                {sets.map((set) => (
                                    <li key={set.id} className="practice-sets__item">
                                        <Text className="practice-sets__name" weight="semibold">
                                            {set.name}
                                        </Text>
                                        <Text className="practice-sets__meta">
                                            {set.count}, {difficultyLabel(set.difficulty)}
                                        </Text>
                                        <Button size="small" onClick={() => loadSet(set)}>
                                            Load
                                        </Button>
                                        <Button
                                            size="small"
                                            appearance="subtle"
                                            onClick={() => setSets(deleteSet(set.id))}
                                        >
                                            Delete
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        ) : null}
                    </details>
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
                </Card>
            ) : null}

            {phase === "session" && problem ? (
                <Card appearance="outline" className="practice-session">
                    <Text as="h2" className="section-heading" size={500} weight="semibold">
                        Session
                    </Text>
                    <div className="practice-session__meta">
                        <Text>
                            Problem {progress.current} of {progress.total}
                        </Text>
                        <Text
                            className="practice-timer"
                            role="timer"
                            aria-label="Elapsed time"
                            weight="semibold"
                        >
                            {formatTime(elapsed)}
                        </Text>
                    </div>
                    <ProgressBar
                        value={progress.total ? progress.current / progress.total : 0}
                        aria-label="Session progress"
                    />
                    <div className="practice-question">
                        <Text as="p" className="practice-question__text" weight="semibold">
                            {problem.question}
                        </Text>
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
                    <MessageBar
                        id="practice-feedback"
                        role="status"
                        aria-live="polite"
                        intent={feedback ? (feedback.correct ? "success" : "error") : "info"}
                    >
                        {feedback ? (
                            <MessageBarBody>
                                {feedback.correct ? (
                                    <Text weight="semibold">Correct</Text>
                                ) : (
                                    <>
                                        <MessageBarTitle>
                                            Not quite. Answer: {feedback.answer}
                                        </MessageBarTitle>
                                        {explanation ? (
                                            <ExplanationList explanation={explanation} limit={2} />
                                        ) : null}
                                    </>
                                )}
                            </MessageBarBody>
                        ) : null}
                    </MessageBar>
                    <div className="practice-hints">
                        <div className="practice-hints__head">
                            <Text className="practice-field__label" weight="semibold">
                                Hints
                                {hintCount > 0 ? ` (${hintCount} of ${problem.hints.length})` : ""}
                            </Text>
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
                                    <li key={index}>
                                        <Text>{hint}</Text>
                                    </li>
                                ))}
                            </ol>
                        ) : null}
                    </div>
                </Card>
            ) : null}

            {phase === "summary" && summary ? (
                <Card appearance="outline" className="practice-summary">
                    <Text as="h2" className="section-heading" size={500} weight="semibold">
                        Session summary
                    </Text>
                    <div className="practice-score">
                        <Text className="practice-score__value" weight="bold">
                            {Math.round(summary.score)}%
                        </Text>
                        <Text className="practice-score__label">
                            {summary.total - summary.mistakes.length} of {summary.total} correct
                        </Text>
                    </div>
                    <div className="practice-summary__meta">
                        <Text className="practice-streak__current" weight="semibold">
                            {streak.current}-day streak
                        </Text>
                        {due > 0 ? (
                            <Text className="practice-summary__due">
                                {due} problem{due === 1 ? "" : "s"} due for review
                            </Text>
                        ) : null}
                    </div>
                    <div className="practice-chart">
                        <div ref={chartRef} role="img" aria-label="Accuracy by category" />
                    </div>
                    {saveError ? <StateMessage kind="error" title={saveError} /> : null}
                    {summary.mistakes.length > 0 ? (
                        <section className="practice-mistakes">
                            <Text
                                as="h2"
                                className="practice-section__title"
                                size={400}
                                weight="semibold"
                            >
                                Mistake review
                            </Text>
                            <ul className="practice-mistakes__list">
                                {summary.mistakes.map(
                                    ({
                                        problem: missed,
                                        index,
                                        answer: given,
                                        explanation: why,
                                    }) => (
                                        <li key={missed.id}>
                                            <Card
                                                appearance="outline"
                                                className="practice-mistakes__item"
                                            >
                                                <Badge appearance="tint" color="danger">
                                                    Problem {index}
                                                </Badge>
                                                <Text
                                                    className="practice-mistakes__question"
                                                    weight="semibold"
                                                >
                                                    {missed.question}
                                                </Text>
                                                <Text className="practice-mistakes__given">
                                                    Your answer: {given.trim() || "(blank)"}
                                                </Text>
                                                <Text className="practice-mistakes__answer">
                                                    Correct answer: {missed.answer}
                                                </Text>
                                                <ExplanationList explanation={why} />
                                            </Card>
                                        </li>
                                    ),
                                )}
                            </ul>
                        </section>
                    ) : null}
                    <section className="practice-history">
                        <Text
                            as="h2"
                            className="practice-section__title"
                            size={400}
                            weight="semibold"
                        >
                            Recent sessions
                        </Text>
                        {historyError ? <StateMessage kind="error" title={historyError} /> : null}
                        {history.length === 0 ? (
                            <Text as="p" className="practice-history__empty">
                                Saved sessions will appear here.
                            </Text>
                        ) : (
                            <ul className="practice-history__list">
                                {history.map((session) => (
                                    <li key={session.id} className="practice-history__item">
                                        <Text>{new Date(session.date).toLocaleDateString()}</Text>
                                        <Text className="practice-history__score" weight="semibold">
                                            {Math.round(session.score)}%
                                        </Text>
                                        <Text className="practice-history__count">
                                            {session.problems.length} problems
                                        </Text>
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
                </Card>
            ) : null}
        </div>
    );
}
