import { useSyncExternalStore } from "react";
import type { PracticeProblem } from "../types/index.js";

/**
 * Per-tab session workspace: values handed from one section to another
 * (Solve to Graph, Solve to Practice) and the desktop split layout. It lives
 * in sessionStorage so a reload keeps the current extent but closing the tab
 * forgets it, and nothing ever leaves the device.
 */

export interface GraphSeed {
    expressions: string[];
    revision: number;
}

export interface PracticeSeed {
    problems: PracticeProblem[];
    revision: number;
}

export interface NotebookSeed {
    cards: { kind: "expression" | "note"; text: string }[];
    revision: number;
}

export type SplitMode = "none" | "solve-graph";

export interface WorkspaceState {
    graph: GraphSeed | null;
    practice: PracticeSeed | null;
    notebook: NotebookSeed | null;
    split: SplitMode;
}

const STORAGE_KEY = "kalveriel-workspace";

const EMPTY: WorkspaceState = { graph: null, practice: null, notebook: null, split: "none" };

function isWorkspace(value: unknown): value is WorkspaceState {
    if (!value || typeof value !== "object") return false;
    const candidate = value as Partial<WorkspaceState>;
    return (
        (candidate.graph === null ||
            (candidate.graph !== undefined && Array.isArray(candidate.graph.expressions))) &&
        (candidate.practice === null ||
            (candidate.practice !== undefined && Array.isArray(candidate.practice.problems))) &&
        (candidate.notebook === null ||
            candidate.notebook === undefined ||
            Array.isArray(candidate.notebook.cards)) &&
        (candidate.split === "none" || candidate.split === "solve-graph")
    );
}

function read(): WorkspaceState {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return EMPTY;
        const parsed: unknown = JSON.parse(raw);
        // Older sessions have no notebook field: merge over the defaults.
        return isWorkspace(parsed) ? { ...EMPTY, ...parsed } : EMPTY;
    } catch {
        return EMPTY;
    }
}

let state: WorkspaceState = read();
const listeners = new Set<() => void>();

function emit(): void {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        // Storage can be unavailable; the in-memory workspace still works.
    }
    for (const listener of listeners) listener();
}

export function getWorkspace(): WorkspaceState {
    return state;
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function useWorkspace(): WorkspaceState {
    return useSyncExternalStore(subscribe, getWorkspace, getWorkspace);
}

export function sendToGraph(expressions: string[]): void {
    state = {
        ...state,
        graph: { expressions, revision: (state.graph?.revision ?? 0) + 1 },
    };
    emit();
}

export function sendToPractice(problems: PracticeProblem[]): void {
    state = {
        ...state,
        practice: { problems, revision: (state.practice?.revision ?? 0) + 1 },
    };
    emit();
}

export function sendToNotebook(cards: NotebookSeed["cards"]): void {
    state = {
        ...state,
        notebook: { cards, revision: (state.notebook?.revision ?? 0) + 1 },
    };
    emit();
}

export function setSplit(split: SplitMode): void {
    state = { ...state, split };
    emit();
}

/** Test hook: resets the module state. */
export function resetWorkspace(): void {
    state = EMPTY;
    emit();
}
