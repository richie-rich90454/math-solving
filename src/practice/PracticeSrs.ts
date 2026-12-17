import type { PracticeProblem, SolverCategory } from "../types/index.js";

export const SRS_KEY = "kalveriel-srs";
export const SETS_KEY = "kalveriel-practice-sets";
export const STREAK_KEY = "kalveriel-practice-streak";

const DAY_MS = 86_400_000;

export interface SrsCard {
    id: string;
    problem: PracticeProblem;
    ease: number;
    intervalDays: number;
    dueAt: number;
    lapses: number;
    reviews: number;
}

export interface CategoryStat {
    attempts: number;
    correct: number;
}

export interface SrsState {
    cards: Record<string, SrsCard>;
    stats: Partial<Record<SolverCategory, CategoryStat>>;
    updatedAt: number;
}

export interface PracticeSet {
    id: string;
    name: string;
    categories: SolverCategory[];
    difficulty: 1 | 2 | 3;
    count: number;
}

export interface StreakState {
    current: number;
    best: number;
    lastDay: string;
}

type Difficulty = 1 | 2 | 3;

function storage(): Storage | null {
    try {
        return typeof localStorage === "undefined" ? null : localStorage;
    } catch {
        return null;
    }
}

function readJson<T>(key: string, fallback: T): T {
    const store = storage();
    if (!store) return fallback;
    try {
        const raw = store.getItem(key);
        return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
        return fallback;
    }
}

function writeJson(key: string, value: unknown): void {
    const store = storage();
    if (!store) return;
    try {
        store.setItem(key, JSON.stringify(value));
    } catch {
        // Storage full or blocked: practice still works without persistence.
    }
}

function cardId(problem: PracticeProblem): string {
    return `${problem.category}:${problem.question.trim().toLowerCase()}`;
}

function isSrsCard(value: unknown): value is SrsCard {
    if (!value || typeof value !== "object") return false;
    const card = value as Partial<SrsCard>;
    return (
        typeof card.id === "string" &&
        Number.isFinite(card.dueAt) &&
        Number.isFinite(card.intervalDays) &&
        Number.isFinite(card.ease) &&
        Number.isFinite(card.reviews) &&
        Number.isFinite(card.lapses) &&
        !!card.problem &&
        typeof card.problem.question === "string"
    );
}

function isCategoryStat(value: unknown): value is CategoryStat {
    if (!value || typeof value !== "object") return false;
    const stat = value as Partial<CategoryStat>;
    return Number.isFinite(stat.attempts) && Number.isFinite(stat.correct);
}

export function loadSrs(): SrsState {
    const raw = readJson<Partial<SrsState>>(SRS_KEY, {});
    const cards: Record<string, SrsCard> = {};
    for (const [key, card] of Object.entries(raw.cards ?? {})) {
        if (isSrsCard(card)) cards[key] = card;
    }
    const stats: Partial<Record<SolverCategory, CategoryStat>> = {};
    for (const [key, stat] of Object.entries(raw.stats ?? {})) {
        if (isCategoryStat(stat)) stats[key as SolverCategory] = stat;
    }
    return {
        cards,
        stats,
        updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : Date.now(),
    };
}

function saveSrs(state: SrsState): void {
    state.updatedAt = Date.now();
    writeJson(SRS_KEY, state);
}

export function recordAnswer(
    problem: PracticeProblem,
    correct: boolean,
    now = Date.now(),
): SrsCard | null {
    const state = loadSrs();
    const stat = state.stats[problem.category] ?? { attempts: 0, correct: 0 };
    state.stats[problem.category] = {
        attempts: stat.attempts + 1,
        correct: stat.correct + (correct ? 1 : 0),
    };
    const id = cardId(problem);
    let card = state.cards[id];
    if (!correct) {
        card = card ?? {
            id,
            problem,
            ease: 2.5,
            intervalDays: 0,
            dueAt: now,
            lapses: 0,
            reviews: 0,
        };
        card.problem = problem;
        card.lapses += 1;
        card.ease = Math.max(1.3, card.ease - 0.2);
        card.intervalDays = 0;
        card.dueAt = now;
        state.cards[id] = card;
    } else if (card) {
        card.reviews += 1;
        card.ease = Math.min(3, card.ease + 0.1);
        card.intervalDays = card.intervalDays <= 0 ? 1 : Math.round(card.intervalDays * card.ease);
        card.dueAt = now + card.intervalDays * DAY_MS;
        if (card.intervalDays >= 30) delete state.cards[id];
    }
    saveSrs(state);
    return card ?? null;
}

export function dueProblems(now = Date.now()): PracticeProblem[] {
    return Object.values(loadSrs().cards)
        .filter((card) => card.dueAt <= now)
        .sort((a, b) => a.dueAt - b.dueAt)
        .map((card) => card.problem);
}

/** Due cards from an already-loaded state, so the page does not re-read storage. */
export function dueCards(state: SrsState, now = Date.now()): SrsCard[] {
    return Object.values(state.cards)
        .filter((card) => card.dueAt <= now)
        .sort((a, b) => a.dueAt - b.dueAt);
}

/** Every card in next-due order, for the study queue. */
export function reviewQueue(state: SrsState): SrsCard[] {
    return Object.values(state.cards).sort((a, b) => a.dueAt - b.dueAt);
}

/**
 * Queues a problem for review without counting it as an attempt. Used when the
 * user adds a mistake to their study cards.
 */
export function addToStudyCards(problem: PracticeProblem, now = Date.now()): SrsState {
    const state = loadSrs();
    const id = cardId(problem);
    const existing = state.cards[id];
    state.cards[id] = {
        id,
        problem,
        ease: Math.max(1.3, (existing?.ease ?? 2.5) - 0.2),
        intervalDays: 0,
        dueAt: now,
        lapses: (existing?.lapses ?? 0) + 1,
        reviews: existing?.reviews ?? 0,
    };
    saveSrs(state);
    return state;
}

export function dueCount(now = Date.now()): number {
    return Object.values(loadSrs().cards).filter((card) => card.dueAt <= now).length;
}

export function suggestedDifficulty(categories: SolverCategory[], current: Difficulty): Difficulty {
    return suggestedDifficultyFromStats(loadSrs().stats, categories, current);
}

/** Pure form of {@link suggestedDifficulty} for callers that already hold the SRS state. */
export function suggestedDifficultyFromStats(
    stats: SrsState["stats"],
    categories: SolverCategory[],
    current: Difficulty,
): Difficulty {
    let attempts = 0;
    let correct = 0;
    for (const category of categories) {
        const stat = stats[category];
        if (!stat) continue;
        attempts += stat.attempts;
        correct += stat.correct;
    }
    if (attempts < 5) return current;
    const accuracy = correct / attempts;
    if (accuracy >= 0.8) return Math.min(3, current + 1) as Difficulty;
    if (accuracy < 0.5) return Math.max(1, current - 1) as Difficulty;
    return current;
}

export function loadSets(): PracticeSet[] {
    const sets = readJson<unknown[]>(SETS_KEY, []);
    return sets.filter((set): set is PracticeSet => {
        if (!set || typeof set !== "object") return false;
        const candidate = set as Partial<PracticeSet>;
        return (
            typeof candidate.id === "string" &&
            typeof candidate.name === "string" &&
            Array.isArray(candidate.categories) &&
            (candidate.difficulty === 1 ||
                candidate.difficulty === 2 ||
                candidate.difficulty === 3) &&
            typeof candidate.count === "number" &&
            Number.isInteger(candidate.count) &&
            candidate.count > 0
        );
    });
}

export function saveSet(set: Omit<PracticeSet, "id">): PracticeSet[] {
    const sets = loadSets().filter((existing) => existing.name !== set.name);
    sets.unshift({ ...set, id: `set-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` });
    const trimmed = sets.slice(0, 12);
    writeJson(SETS_KEY, trimmed);
    return trimmed;
}

export function deleteSet(id: string): PracticeSet[] {
    const sets = loadSets().filter((set) => set.id !== id);
    writeJson(SETS_KEY, sets);
    return sets;
}

function dayKey(now: number): string {
    const date = new Date(now);
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function dayStart(now: number): number {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    return date.getTime();
}

function dayKeyTime(key: string): number | null {
    const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(key);
    if (!match) return null;
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])).getTime();
}

export function loadStreak(): StreakState {
    const raw = readJson<Partial<StreakState>>(STREAK_KEY, {});
    return {
        current: typeof raw.current === "number" ? raw.current : 0,
        best: typeof raw.best === "number" ? raw.best : 0,
        lastDay: typeof raw.lastDay === "string" ? raw.lastDay : "",
    };
}

export function recordSessionDay(now = Date.now()): StreakState {
    const previous = loadStreak();
    const today = dayKey(now);
    if (previous.lastDay === today) return previous;
    // Clock moved backwards (timezone change, manual reset): keep the streak instead of wiping it.
    const lastTime = dayKeyTime(previous.lastDay);
    if (lastTime !== null && lastTime > dayStart(now)) return previous;
    // setDate rather than now - DAY_MS so a DST shift does not skip a day.
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const current = previous.lastDay === dayKey(yesterday.getTime()) ? previous.current + 1 : 1;
    const next: StreakState = {
        current,
        best: Math.max(previous.best, current),
        lastDay: today,
    };
    writeJson(STREAK_KEY, next);
    return next;
}
