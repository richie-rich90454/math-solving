import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
    Accordion,
    AccordionHeader,
    AccordionItem,
    AccordionPanel,
    Badge,
    Breadcrumb,
    BreadcrumbDivider,
    BreadcrumbItem,
    Button,
    Card,
    Checkbox,
    Dialog,
    DialogActions,
    DialogBody,
    DialogContent,
    DialogSurface,
    DialogTitle,
    Dropdown,
    Field,
    Input,
    List,
    ListItem,
    MessageBar,
    MessageBarActions,
    MessageBarBody,
    MessageBarTitle,
    Option,
    ProgressBar,
    Text,
} from "@fluentui/react-components";
import { PageHeader } from "../components/PageHeader.js";
import { MathBlock } from "../components/MathBlock.js";
import { StateMessage } from "../components/StateMessage.js";
import { DATA_CLEARED_EVENT } from "../components/SettingsContent.js";
import { useI18n } from "../../i18n/I18nProvider.js";
import { useWorkspace } from "../../session/workspace.js";
import type { PracticeSeed } from "../../session/workspace.js";
import { PracticeGenerator, localizedProblem } from "../../practice/PracticeGenerator.js";
import { PracticeSessionManager } from "../../practice/PracticeSession.js";
import { explainProblem } from "../../practice/PracticeExplain.js";
import type { Explanation } from "../../practice/PracticeExplain.js";
import {
    addToStudyCards,
    deleteSet,
    dueCards,
    loadSets,
    loadSrs,
    loadStreak,
    recordAnswer,
    recordSessionDay,
    reviewQueue,
    saveSet,
    suggestedDifficultyFromStats,
} from "../../practice/PracticeSrs.js";
import type { PracticeSet, SrsCard, SrsState, StreakState } from "../../practice/PracticeSrs.js";
import { PracticeStore } from "../../storage/PracticeStore.js";
import { getAppDb } from "../../storage/appDb.js";
import type { PracticeProblem, PracticeSession, SolverCategory } from "../../types/index.js";
import "../styles/practice.css";

const PRACTICE_CATEGORIES: SolverCategory[] = ["algebra", "arithmetic", "trigonometry", "calculus"];

const DIFFICULTIES: (1 | 2 | 3)[] = [1, 2, 3];
const COUNTS = [5, 10, 15, 20];
const DAY_MS = 86_400_000;
const SEED_HANDLED_KEY = "kalveriel-practice-seed-handled";
const WORKSHEET_PAGE_SIZE = 10;
// Fluent List resets markers; ordered lists keep their numbering (and indent) inline.
const ORDERED_LIST_STYLE = { listStyleType: "decimal", paddingInlineStart: 24 } as const;
const ORDERED_ITEM_STYLE = { listStyleType: "decimal" } as const;

const SummaryChart = lazy(() => import("../../practice/SummaryChart.js"));

function formatTime(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function daysUntil(dueAt: number, now: number): number {
    return Math.max(0, Math.ceil((dueAt - now) / DAY_MS));
}

function chunk<T>(items: T[], size: number): T[][] {
    const pages: T[][] = [];
    for (let i = 0; i < items.length; i += size) pages.push(items.slice(i, i + size));
    return pages;
}

function readHandledSeed(): number | null {
    try {
        const raw = sessionStorage.getItem(SEED_HANDLED_KEY);
        return raw === null ? null : Number(raw);
    } catch {
        return null;
    }
}

function writeHandledSeed(revision: number): void {
    try {
        sessionStorage.setItem(SEED_HANDLED_KEY, String(revision));
    } catch {
        // Private mode: the in-memory ref still prevents a duplicate start.
    }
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

/** Leaf timer: only this component re-renders once a second, not the whole page. */
function ElapsedTimer({
    getElapsed,
    label,
}: {
    getElapsed: () => number;
    label: string;
}): React.ReactElement {
    const [elapsed, setElapsed] = useState(() => getElapsed());

    useEffect(() => {
        const id = window.setInterval(() => setElapsed(getElapsed()), 1000);
        return () => window.clearInterval(id);
    }, [getElapsed]);

    return (
        <Text className="practice-timer" role="timer" aria-label={label} weight="semibold">
            {formatTime(elapsed)}
        </Text>
    );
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
        <List as="ol" className="practice-explanation">
            {steps.map((step, index) => (
                <ListItem as="li" key={index}>
                    <Text as="span">{step.description}</Text>
                    {step.latex ? <MathBlock latex={step.latex} display={false} /> : null}
                </ListItem>
            ))}
        </List>
    );
}

export function PracticePage(): React.ReactElement {
    const { t, locale } = useI18n();
    const workspace = useWorkspace();
    const generator = useMemo(() => new PracticeGenerator(), []);
    const store = useMemo(() => new PracticeStore(getAppDb()), []);
    const managerRef = useRef<PracticeSessionManager | null>(null);
    const timeoutRef = useRef<number | null>(null);
    const lockedRef = useRef(false);
    const [handledSeed, setHandledSeed] = useState<number | null>(() => readHandledSeed());
    const [dismissedSeed, setDismissedSeed] = useState<number | null>(null);

    const [phase, setPhase] = useState<"setup" | "session" | "summary">("setup");
    const [categories, setCategories] = useState<SolverCategory[]>(() => [...PRACTICE_CATEGORIES]);
    const [difficulty, setDifficulty] = useState<1 | 2 | 3>(1);
    const [count, setCount] = useState(10);
    const [autoTune, setAutoTune] = useState(false);
    const [includeReviews, setIncludeReviews] = useState(true);

    // SRS storage is read once here and then kept in memory; render never touches localStorage.
    const [srs, setSrs] = useState<SrsState>(() => loadSrs());
    const [streak, setStreak] = useState<StreakState>(() => loadStreak());
    const [sets, setSets] = useState<PracticeSet[]>(() => loadSets());
    const [setName, setSetName] = useState("");

    const [worksheetOpen, setWorksheetOpen] = useState(false);
    const [worksheet, setWorksheet] = useState<PracticeProblem[] | null>(null);
    const [worksheetCategories, setWorksheetCategories] = useState<SolverCategory[]>(() => [
        ...PRACTICE_CATEGORIES,
    ]);
    const [worksheetCount, setWorksheetCount] = useState(10);
    const [worksheetMix, setWorksheetMix] = useState<Record<1 | 2 | 3, boolean>>({
        1: true,
        2: true,
        3: false,
    });
    const [worksheetAnswers, setWorksheetAnswers] = useState(true);
    const [worksheetError, setWorksheetError] = useState("");

    const [problem, setProblem] = useState<PracticeProblem | null>(null);
    const [progress, setProgress] = useState({ current: 1, total: 0 });
    const [answer, setAnswer] = useState("");
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [explanation, setExplanation] = useState<Explanation | null>(null);
    const [hintCount, setHintCount] = useState(0);

    const [summary, setSummary] = useState<SummaryData | null>(null);
    const [saveError, setSaveError] = useState("");
    const [history, setHistory] = useState<PracticeSession[]>([]);
    const [historyError, setHistoryError] = useState("");
    const [addedCards, setAddedCards] = useState<ReadonlySet<string>>(() => new Set());

    const dueList = useMemo(() => dueCards(srs), [srs]);
    const due = dueList.length;
    const studyQueue = useMemo(() => reviewQueue(srs), [srs]);
    // One clock reading per mount keeps render pure; due labels are refreshed with the SRS state.
    const [now] = useState(() => Date.now());
    const suggested = autoTune
        ? suggestedDifficultyFromStats(srs.stats, categories, difficulty)
        : difficulty;
    const problemText = problem ? localizedProblem(problem, t) : null;
    // A seed that arrived while a session was running stays pending until the user decides.
    const pendingSeed: PracticeSeed | null =
        workspace.practice &&
        workspace.practice.problems.length > 0 &&
        handledSeed !== workspace.practice.revision &&
        dismissedSeed !== workspace.practice.revision &&
        phase !== "setup"
            ? workspace.practice
            : null;

    const getElapsed = useCallback(() => managerRef.current!.elapsedMs, []);

    const difficultyLabel = useCallback(
        (value: 1 | 2 | 3): string =>
            t(
                value === 1
                    ? "practice.difficulty.easy"
                    : value === 2
                      ? "practice.difficulty.medium"
                      : "practice.difficulty.hard",
            ),
        [t],
    );

    useEffect(
        () => () => {
            if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
        },
        [],
    );

    // The settings dialog can erase local data while this page stays mounted.
    useEffect(() => {
        const refresh = (): void => {
            setSrs(loadSrs());
            setStreak(loadStreak());
            setSets(loadSets());
        };
        window.addEventListener(DATA_CLEARED_EVENT, refresh);
        return () => window.removeEventListener(DATA_CLEARED_EVENT, refresh);
    }, []);

    // The timerRef survives a new session, so always cancel the pending answer
    // step before starting another one.
    const cancelPendingAnswer = useCallback((): void => {
        if (timeoutRef.current !== null) {
            window.clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    }, []);

    const startWith = useCallback(
        (problems: PracticeProblem[]): void => {
            cancelPendingAnswer();
            const manager = new PracticeSessionManager(store);
            manager.start(problems);
            managerRef.current = manager;
            lockedRef.current = false;
            setProblem(manager.currentProblem);
            setProgress(manager.progress);
            setAnswer("");
            setFeedback(null);
            setExplanation(null);
            setHintCount(0);
            setSummary(null);
            setSaveError("");
            setPhase("session");
        },
        [store, cancelPendingAnswer],
    );

    // A solved problem hands its seed over through the workspace; each revision starts once.
    // Seeds that arrive while a session runs are shown as a prompt by `pendingSeed` instead.
    useEffect(() => {
        const seed = workspace.practice;
        if (!seed || seed.problems.length === 0) return;
        if (handledSeed === seed.revision || dismissedSeed === seed.revision) return;
        if (phase !== "setup") return;
        // Deferred so the seed reaction does not cascade a render inside the effect.
        const id = window.setTimeout(() => {
            setHandledSeed(seed.revision);
            writeHandledSeed(seed.revision);
            startWith(generator.variantsOf(seed.problems[0]!, 5));
        }, 0);
        return () => window.clearTimeout(id);
    }, [workspace.practice, generator, startWith, phase, dismissedSeed, handledSeed]);

    const startPendingSeed = (seed: PracticeSeed): void => {
        setHandledSeed(seed.revision);
        writeHandledSeed(seed.revision);
        startWith(generator.variantsOf(seed.problems[0]!, 5));
    };

    const dismissPendingSeed = (seed: PracticeSeed): void => {
        setHandledSeed(seed.revision);
        writeHandledSeed(seed.revision);
        setDismissedSeed(seed.revision);
    };

    const chartData = useMemo(() => {
        if (!summary || summary.total === 0) return null;
        const byCategory = new Map<SolverCategory, { correct: number; total: number }>();
        for (const result of summary.results) {
            const entry = byCategory.get(result.problem.category) ?? { correct: 0, total: 0 };
            entry.total += 1;
            if (result.correct) entry.correct += 1;
            byCategory.set(result.problem.category, entry);
        }
        if (byCategory.size > 1) {
            return {
                labels: [...byCategory.keys()].map((category) =>
                    t(`practice.category.${category}`),
                ),
                values: [...byCategory.values()].map((entry) =>
                    Math.round((entry.correct / entry.total) * 100),
                ),
            };
        }
        const incorrect = summary.mistakes.length;
        return {
            labels: [t("practice.chart.correct"), t("practice.chart.incorrect")],
            values: [summary.total - incorrect, incorrect],
        };
    }, [summary, t]);

    const start = (): void => {
        const reviews = includeReviews ? dueList.slice(0, count).map((card) => card.problem) : [];
        const problems = [
            ...reviews,
            ...generator.generateBatch(categories, suggested, count - reviews.length),
        ];
        startWith(problems);
    };

    const complete = useCallback(
        async (manager: PracticeSessionManager): Promise<void> => {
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
                    explanation: explainProblem(mistake.problem, t),
                })),
            });
            setStreak(recordSessionDay());
            setSrs(loadSrs());
            try {
                await manager.finish();
            } catch {
                setSaveError(t("practice.summary.saveError"));
            }
            try {
                const sessions = await store.getAll();
                setHistory([...sessions].sort((a, b) => b.date - a.date).slice(0, 5));
                setHistoryError("");
            } catch {
                setHistoryError(t("practice.summary.historyError"));
            }
        },
        [store, t],
    );

    const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault();
        const manager = managerRef.current;
        if (!manager || !problem || lockedRef.current || !answer.trim()) return;
        lockedRef.current = true;
        const correct = await manager.submitAnswer(answer);
        recordAnswer(problem, correct);
        setSrs(loadSrs());
        setFeedback({ correct, answer: problem.answer });
        setExplanation(correct ? null : explainProblem(problem, t));
        timeoutRef.current = window.setTimeout(
            () => {
                timeoutRef.current = null;
                // A newer session replaced this one while the answer was shown.
                if (managerRef.current !== manager) return;
                lockedRef.current = false;
                if (manager.isComplete) {
                    void complete(manager);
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
        cancelPendingAnswer();
        // A seed that arrived during the session must not auto-start now that
        // the page is back on setup: the user chose to leave the session.
        const seed = workspace.practice;
        if (seed && handledSeed !== seed.revision) {
            setHandledSeed(seed.revision);
            writeHandledSeed(seed.revision);
        }
        managerRef.current = null;
        lockedRef.current = false;
        setPhase("setup");
        setProblem(null);
        setProgress({ current: 1, total: 0 });
        setAnswer("");
        setFeedback(null);
        setExplanation(null);
        setHintCount(0);
        setSummary(null);
        setSaveError("");
        setSrs(loadSrs());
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

    const addMistakeToCards = (mistake: PracticeProblem): void => {
        setSrs(addToStudyCards(mistake));
        setAddedCards((previous) => new Set(previous).add(mistake.id));
    };

    const generateWorksheet = (): void => {
        const mix = DIFFICULTIES.filter((value) => worksheetMix[value]);
        if (worksheetCategories.length === 0) {
            setWorksheetError(t("practice.worksheet.errorCategories"));
            return;
        }
        if (mix.length === 0) {
            setWorksheetError(t("practice.worksheet.errorMix"));
            return;
        }
        const problems: PracticeProblem[] = [];
        const seen = new Set<string>();
        for (let i = 0; i < worksheetCount; i++) {
            const category = worksheetCategories[i % worksheetCategories.length]!;
            const level = mix[i % mix.length]!;
            let next = generator.generate(category, level);
            for (let attempt = 0; attempt < 8 && seen.has(next.question); attempt++) {
                next = generator.generate(category, level);
            }
            seen.add(next.question);
            problems.push(next);
        }
        setWorksheet(problems);
        setWorksheetError("");
        setWorksheetOpen(false);
    };

    const worksheetPages = worksheet ? chunk(worksheet, WORKSHEET_PAGE_SIZE) : [];

    return (
        <div className="page practice-page">
            <PageHeader title={t("practice.title")} subtitle={t("practice.subtitle")} />

            <Breadcrumb className="practice-flow" aria-label={t("practice.title")}>
                {(["setup", "session", "summary"] as const).map((step, index) => (
                    <BreadcrumbItem key={step}>
                        {index > 0 ? <BreadcrumbDivider /> : null}
                        <Text
                            weight={phase === step ? "semibold" : "regular"}
                            className={
                                phase === step ? "practice-flow__current" : "practice-flow__step"
                            }
                        >
                            {t(`practice.flow.${step}`)}
                        </Text>
                    </BreadcrumbItem>
                ))}
            </Breadcrumb>

            {pendingSeed ? (
                <MessageBar className="practice-pending" intent="info">
                    <MessageBarBody>
                        <MessageBarTitle>{t("practice.seed.pending.title")}</MessageBarTitle>
                        {t("practice.seed.pending.body")}
                    </MessageBarBody>
                    <MessageBarActions>
                        <Button appearance="primary" onClick={() => startPendingSeed(pendingSeed)}>
                            {t("practice.seed.pending.start")}
                        </Button>
                        <Button appearance="subtle" onClick={() => dismissPendingSeed(pendingSeed)}>
                            {t("practice.seed.pending.dismiss")}
                        </Button>
                    </MessageBarActions>
                </MessageBar>
            ) : null}

            {phase === "setup" ? (
                <Card appearance="outline" className="practice-setup">
                    <Text as="h2" className="section-heading" size={500} weight="semibold">
                        {t("practice.setup.heading")}
                    </Text>
                    <div className="practice-streak" aria-label={t("practice.streak.label")}>
                        <Text className="practice-streak__current" weight="semibold">
                            {t("practice.streak.current", { count: streak.current })}
                        </Text>
                        <Text className="practice-streak__best">
                            {t("practice.streak.best", { count: streak.best })}
                        </Text>
                    </div>
                    <div
                        className="practice-categories"
                        role="group"
                        aria-label={t("practice.categories.label")}
                    >
                        {PRACTICE_CATEGORIES.map((category) => (
                            <Checkbox
                                key={category}
                                label={t(`practice.category.${category}`)}
                                checked={categories.includes(category)}
                                onChange={(_, data) =>
                                    setCategories((previous) => {
                                        const on = data.checked === true;
                                        if (on) return [...previous, category];
                                        return previous.filter((value) => value !== category);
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
                                {t("practice.difficulty.label")}
                            </Text>
                            <Dropdown
                                aria-labelledby="practice-difficulty-label"
                                value={difficultyLabel(difficulty)}
                                selectedOptions={[String(difficulty)]}
                                onOptionSelect={(_, data) => {
                                    setDifficulty(Number(data.optionValue) as 1 | 2 | 3);
                                }}
                            >
                                {DIFFICULTIES.map((value) => (
                                    <Option key={value} value={String(value)}>
                                        {difficultyLabel(value)}
                                    </Option>
                                ))}
                            </Dropdown>
                            <Checkbox
                                label={t("practice.difficulty.autoTune")}
                                checked={autoTune}
                                onChange={(_, data) => setAutoTune(data.checked === true)}
                            />
                            {autoTune && suggested !== difficulty ? (
                                <Text className="practice-field__note">
                                    {t("practice.difficulty.suggested", {
                                        level: difficultyLabel(suggested),
                                    })}
                                </Text>
                            ) : null}
                        </div>
                        <div className="practice-field">
                            <Text
                                className="practice-field__label"
                                id="practice-count-label"
                                weight="semibold"
                            >
                                {t("practice.problems.label")}
                            </Text>
                            <Dropdown
                                aria-labelledby="practice-count-label"
                                value={t("practice.problems.count", { count })}
                                selectedOptions={[String(count)]}
                                onOptionSelect={(_, data) => {
                                    setCount(Number(data.optionValue));
                                }}
                            >
                                {COUNTS.map((value) => (
                                    <Option key={value} value={String(value)}>
                                        {t("practice.problems.count", { count: value })}
                                    </Option>
                                ))}
                            </Dropdown>
                            {due > 0 ? (
                                <Checkbox
                                    label={t("practice.reviews.include", { count: due })}
                                    checked={includeReviews}
                                    onChange={(_, data) => setIncludeReviews(data.checked === true)}
                                />
                            ) : null}
                        </div>
                    </div>

                    {studyQueue.length > 0 ? (
                        <Accordion className="practice-study" collapsible defaultOpenItems="study">
                            <AccordionItem value="study">
                                <AccordionHeader>
                                    <Text weight="semibold">{t("practice.study.heading")}</Text>
                                </AccordionHeader>
                                <AccordionPanel>
                                    <Text className="practice-study__due">
                                        {t("practice.study.due", { count: due })}
                                    </Text>
                                    <List className="practice-study__list">
                                        {studyQueue.slice(0, 5).map((card: SrsCard) => {
                                            const text = localizedProblem(card.problem, t);
                                            return (
                                                <ListItem
                                                    key={card.id}
                                                    className="practice-study__item"
                                                >
                                                    <Text className="practice-study__question">
                                                        {text.question}
                                                    </Text>
                                                    <Text className="practice-study__meta">
                                                        {card.intervalDays > 0
                                                            ? t("practice.study.interval", {
                                                                  count: card.intervalDays,
                                                              })
                                                            : t("practice.study.new")}
                                                        {" · "}
                                                        {card.dueAt <= now
                                                            ? t("practice.study.dueNow")
                                                            : t("practice.study.dueIn", {
                                                                  count: daysUntil(card.dueAt, now),
                                                              })}
                                                    </Text>
                                                </ListItem>
                                            );
                                        })}
                                    </List>
                                    {due > 0 ? (
                                        <div>
                                            <Button
                                                size="small"
                                                onClick={() =>
                                                    startWith(dueList.map((card) => card.problem))
                                                }
                                            >
                                                {t("practice.study.review")}
                                            </Button>
                                        </div>
                                    ) : null}
                                </AccordionPanel>
                            </AccordionItem>
                        </Accordion>
                    ) : null}

                    <Accordion className="practice-sets" collapsible defaultOpenItems="sets">
                        <AccordionItem value="sets">
                            <AccordionHeader>
                                <Text weight="semibold">{t("practice.sets.heading")}</Text>
                            </AccordionHeader>
                            <AccordionPanel>
                                <div className="practice-sets__row">
                                    <Input
                                        value={setName}
                                        placeholder={t("practice.sets.name")}
                                        aria-label={t("practice.sets.name")}
                                        onChange={(_, data) => setSetName(data.value)}
                                        onKeyDown={(event) => {
                                            if (event.key === "Enter") {
                                                event.preventDefault();
                                                saveCurrentSet();
                                            }
                                        }}
                                    />
                                    <Button onClick={saveCurrentSet} disabled={!setName.trim()}>
                                        {t("practice.sets.save")}
                                    </Button>
                                </div>
                                {sets.length > 0 ? (
                                    <List className="practice-sets__list">
                                        {sets.map((set) => (
                                            <ListItem
                                                key={set.id}
                                                className="practice-sets__item"
                                            >
                                                <Text
                                                    className="practice-sets__name"
                                                    weight="semibold"
                                                >
                                                    {set.name}
                                                </Text>
                                                <Text className="practice-sets__meta">
                                                    {t("practice.sets.meta", {
                                                        count: set.count,
                                                        level: difficultyLabel(set.difficulty),
                                                    })}
                                                </Text>
                                                <Button size="small" onClick={() => loadSet(set)}>
                                                    {t("practice.sets.load")}
                                                </Button>
                                                <Button
                                                    size="small"
                                                    appearance="subtle"
                                                    onClick={() => setSets(deleteSet(set.id))}
                                                >
                                                    {t("practice.sets.delete")}
                                                </Button>
                                            </ListItem>
                                        ))}
                                    </List>
                                ) : null}
                            </AccordionPanel>
                        </AccordionItem>
                    </Accordion>

                    <div className="practice-setup__actions">
                        <Button appearance="subtle" onClick={() => setWorksheetOpen(true)}>
                            {t("practice.worksheet.open")}
                        </Button>
                        <Button
                            appearance="primary"
                            onClick={start}
                            disabled={categories.length === 0}
                        >
                            {t("practice.start.action")}
                        </Button>
                    </div>
                </Card>
            ) : null}

            {worksheet ? (
                <section
                    className="practice-worksheet"
                    aria-label={t("practice.worksheet.heading")}
                >
                    <div className="practice-worksheet__actions practice-no-print">
                        <Button appearance="primary" onClick={() => window.print()}>
                            {t("practice.worksheet.print")}
                        </Button>
                        <Button onClick={() => setWorksheet(null)}>
                            {t("practice.worksheet.close")}
                        </Button>
                    </div>
                    <article className="practice-worksheet__sheet">
                        <header className="practice-worksheet__header">
                            <Text as="h2" size={500} weight="semibold">
                                {t("practice.worksheet.heading")}
                            </Text>
                            <Text as="p" className="practice-worksheet__instructions">
                                {t("practice.worksheet.instructions")}
                            </Text>
                            <div className="practice-worksheet__fields">
                                <Text>{t("practice.worksheet.name")}: ____________________</Text>
                                <Text>{t("practice.worksheet.date")}: ____________________</Text>
                            </div>
                        </header>
                        {worksheetPages.map((page, pageIndex) => (
                            <div key={pageIndex} className="practice-worksheet__page">
                                <List
                                    as="ol"
                                    className="practice-worksheet__list"
                                    start={pageIndex * WORKSHEET_PAGE_SIZE + 1}
                                    style={ORDERED_LIST_STYLE}
                                >
                                    {page.map((item) => (
                                        <ListItem
                                            key={item.id}
                                            as="li"
                                            className="practice-worksheet__item"
                                            style={ORDERED_ITEM_STYLE}
                                        >
                                            <Text>{localizedProblem(item, t).question}</Text>
                                            <Text
                                                className="practice-worksheet__space"
                                                aria-hidden
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            </div>
                        ))}
                        {worksheetAnswers ? (
                            <div className="practice-worksheet__page">
                                <Text as="h3" size={400} weight="semibold">
                                    {t("practice.worksheet.answerKey")}
                                </Text>
                                <List
                                    as="ol"
                                    className="practice-worksheet__list"
                                    style={ORDERED_LIST_STYLE}
                                >
                                    {worksheet.map((item) => (
                                        <ListItem
                                            key={item.id}
                                            className="practice-worksheet__answer"
                                            style={ORDERED_ITEM_STYLE}
                                        >
                                            <Text>{item.answer}</Text>
                                        </ListItem>
                                    ))}
                                </List>
                            </div>
                        ) : null}
                    </article>
                </section>
            ) : null}

            {phase === "session" && problem ? (
                <Card appearance="outline" className="practice-session">
                    <Text as="h2" className="section-heading" size={500} weight="semibold">
                        {t("practice.session.heading")}
                    </Text>
                    <div className="practice-session__meta">
                        <Text>
                            {t("practice.session.problemOf", {
                                current: progress.current,
                                total: progress.total,
                            })}
                        </Text>
                        <ElapsedTimer
                            getElapsed={getElapsed}
                            label={t("practice.session.elapsed")}
                        />
                    </div>
                    <ProgressBar
                        value={progress.current / progress.total}
                        aria-label={t("practice.session.progress")}
                    />
                    <div className="practice-question">
                        <Text as="p" className="practice-question__text" weight="semibold">
                            {problemText!.question}
                        </Text>
                        <MathBlock latex={problem.questionLatex} />
                    </div>
                    <form className="practice-answer" onSubmit={submit}>
                        <Field
                            label={t("practice.answer.label")}
                            className="practice-answer__field"
                        >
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
                            {t("practice.answer.check")}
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
                                    <Text weight="semibold">{t("practice.feedback.correct")}</Text>
                                ) : (
                                    <>
                                        <MessageBarTitle>
                                            {t("practice.feedback.notQuite", {
                                                answer: feedback.answer,
                                            })}
                                        </MessageBarTitle>
                                        <ExplanationList explanation={explanation!} limit={2} />
                                    </>
                                )}
                            </MessageBarBody>
                        ) : null}
                    </MessageBar>
                    <div className="practice-hints">
                        <div className="practice-hints__head">
                            <Text className="practice-field__label" weight="semibold">
                                {t("practice.hints.title")}
                                {hintCount > 0
                                    ? ` ${t("practice.hints.counter", {
                                          shown: hintCount,
                                          total: problem.hints.length,
                                      })}`
                                    : ""}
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
                                {t("practice.hints.show")}
                            </Button>
                        </div>
                        {hintCount > 0 ? (
                            <List
                                as="ol"
                                className="practice-hints__list"
                                style={{ ...ORDERED_LIST_STYLE, paddingInlineStart: 20 }}
                            >
                                {problemText!.hints.slice(0, hintCount).map((hint, index) => (
                                    <ListItem key={index} style={ORDERED_ITEM_STYLE}>
                                        <Text>{hint}</Text>
                                    </ListItem>
                                ))}
                            </List>
                        ) : null}
                    </div>
                </Card>
            ) : null}

            {phase === "summary" && summary ? (
                <Card appearance="outline" className="practice-summary">
                    <Text as="h2" className="section-heading" size={500} weight="semibold">
                        {t("practice.summary.heading")}
                    </Text>
                    <div className="practice-score">
                        <Text className="practice-score__value" weight="bold">
                            {Math.round(summary.score)}%
                        </Text>
                        <Text className="practice-score__label">
                            {t("practice.summary.scoreLabel", {
                                correct: summary.total - summary.mistakes.length,
                                total: summary.total,
                            })}
                        </Text>
                    </div>
                    <div className="practice-summary__meta">
                        <Text className="practice-streak__current" weight="semibold">
                            {t("practice.streak.current", { count: streak.current })}
                        </Text>
                        {due > 0 ? (
                            <Text className="practice-summary__due">
                                {t("practice.summary.due", { count: due })}
                            </Text>
                        ) : null}
                    </div>
                    <div className="practice-chart">
                        <Suspense
                            fallback={
                                <StateMessage kind="loading" title={t("practice.chart.loading")} />
                            }
                        >
                            <SummaryChart data={chartData!} label={t("practice.chart.accuracy")} />
                        </Suspense>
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
                                {t("practice.summary.mistakes")}
                            </Text>
                            <List className="practice-mistakes__list">
                                {summary.mistakes.map(
                                    ({
                                        problem: missed,
                                        index,
                                        answer: given,
                                        explanation: why,
                                    }) => {
                                        const text = localizedProblem(missed, t);
                                        return (
                                            <ListItem key={missed.id}>
                                                <Card
                                                    appearance="outline"
                                                    className="practice-mistakes__item"
                                                >
                                                    <Badge appearance="tint" color="danger">
                                                        {t("practice.summary.mistakeProblem", {
                                                            index,
                                                        })}
                                                    </Badge>
                                                    <Text
                                                        className="practice-mistakes__question"
                                                        weight="semibold"
                                                    >
                                                        {text.question}
                                                    </Text>
                                                    <Text className="practice-mistakes__given">
                                                        {t("practice.summary.yourAnswer", {
                                                            answer: given.trim(),
                                                        })}
                                                    </Text>
                                                    <Text className="practice-mistakes__answer">
                                                        {t("practice.summary.correctAnswer", {
                                                            answer: missed.answer,
                                                        })}
                                                    </Text>
                                                    <ExplanationList explanation={why} />
                                                    <Button
                                                        size="small"
                                                        appearance="subtle"
                                                        onClick={() => addMistakeToCards(missed)}
                                                        disabled={addedCards.has(missed.id)}
                                                    >
                                                        {addedCards.has(missed.id)
                                                            ? t("practice.study.added")
                                                            : t("practice.study.add")}
                                                    </Button>
                                                </Card>
                                            </ListItem>
                                        );
                                    },
                                )}
                            </List>
                        </section>
                    ) : null}
                    <section className="practice-history">
                        <Text
                            as="h2"
                            className="practice-section__title"
                            size={400}
                            weight="semibold"
                        >
                            {t("practice.summary.recent")}
                        </Text>
                        {historyError ? <StateMessage kind="error" title={historyError} /> : null}
                        {history.length === 0 ? (
                            <Text as="p" className="practice-history__empty">
                                {t("practice.summary.emptyHistory")}
                            </Text>
                        ) : (
                            <List className="practice-history__list">
                                {history.map((session) => (
                                    <ListItem
                                        key={session.id}
                                        className="practice-history__item"
                                    >
                                        <Text>
                                            {new Date(session.date).toLocaleDateString(locale)}
                                        </Text>
                                        <Text className="practice-history__score" weight="semibold">
                                            {Math.round(session.score)}%
                                        </Text>
                                        <Text className="practice-history__count">
                                            {t("practice.summary.problemsCount", {
                                                count: session.problems.length,
                                            })}
                                        </Text>
                                    </ListItem>
                                ))}
                            </List>
                        )}
                    </section>
                    <div className="practice-summary__actions">
                        <Button appearance="primary" onClick={restart}>
                            {t("practice.summary.newSession")}
                        </Button>
                    </div>
                </Card>
            ) : null}

            <Dialog open={worksheetOpen} onOpenChange={(_, data) => setWorksheetOpen(data.open)}>
                <DialogSurface>
                    <DialogBody>
                        <DialogTitle>{t("practice.worksheet.title")}</DialogTitle>
                        <DialogContent>
                            <div className="practice-worksheet__options">
                                <Text className="practice-field__label" weight="semibold">
                                    {t("practice.worksheet.categories")}
                                </Text>
                                <div
                                    className="practice-categories"
                                    role="group"
                                    aria-label={t("practice.worksheet.categories")}
                                >
                                    {PRACTICE_CATEGORIES.map((category) => (
                                        <Checkbox
                                            key={category}
                                            label={t(`practice.category.${category}`)}
                                            checked={worksheetCategories.includes(category)}
                                            onChange={(_, data) =>
                                                setWorksheetCategories((previous) => {
                                                    const on = data.checked === true;
                                                    if (on) return [...previous, category];
                                                    return previous.filter(
                                                        (value) => value !== category,
                                                    );
                                                })
                                            }
                                        />
                                    ))}
                                </div>
                                <Text
                                    className="practice-field__label"
                                    id="worksheet-count-label"
                                    weight="semibold"
                                >
                                    {t("practice.problems.label")}
                                </Text>
                                <Dropdown
                                    aria-labelledby="worksheet-count-label"
                                    value={t("practice.problems.count", {
                                        count: worksheetCount,
                                    })}
                                    selectedOptions={[String(worksheetCount)]}
                                    onOptionSelect={(_, data) => {
                                        setWorksheetCount(Number(data.optionValue));
                                    }}
                                >
                                    {COUNTS.map((value) => (
                                        <Option key={value} value={String(value)}>
                                            {t("practice.problems.count", { count: value })}
                                        </Option>
                                    ))}
                                </Dropdown>
                                <Text className="practice-field__label" weight="semibold">
                                    {t("practice.worksheet.mix")}
                                </Text>
                                <div className="practice-worksheet__mix">
                                    {DIFFICULTIES.map((value) => (
                                        <Checkbox
                                            key={value}
                                            label={difficultyLabel(value)}
                                            checked={worksheetMix[value]}
                                            onChange={(_, data) =>
                                                setWorksheetMix((previous) => ({
                                                    ...previous,
                                                    [value]: data.checked === true,
                                                }))
                                            }
                                        />
                                    ))}
                                </div>
                                <Checkbox
                                    label={t("practice.worksheet.includeAnswers")}
                                    checked={worksheetAnswers}
                                    onChange={(_, data) =>
                                        setWorksheetAnswers(data.checked === true)
                                    }
                                />
                                {worksheetError ? (
                                    <StateMessage kind="error" title={worksheetError} />
                                ) : null}
                            </div>
                        </DialogContent>
                        <DialogActions>
                            <Button appearance="primary" onClick={generateWorksheet}>
                                {t("practice.worksheet.generate")}
                            </Button>
                            <Button onClick={() => setWorksheetOpen(false)}>
                                {t("practice.worksheet.cancel")}
                            </Button>
                        </DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>
        </div>
    );
}
