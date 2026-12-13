import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import {
    Button,
    Dialog,
    DialogActions,
    DialogBody,
    DialogContent,
    DialogSurface,
    DialogTitle,
    Input,
    Textarea,
} from "@fluentui/react-components";
import {
    AddRegular,
    ArrowLeftRegular,
    ArrowRightRegular,
    DismissRegular,
    PlayRegular,
} from "@fluentui/react-icons";
import { PageHeader } from "../components/PageHeader.js";
import { SolverEngine } from "../../engine/SolverEngine.js";
import "../styles/notebook.css";

interface Note {
    id: string;
    title: string;
    text: string;
    result: string;
    error: string;
}

export function NotebookPage(): React.ReactElement {
    const nextNumber = useRef(2);
    const engine = useMemo(() => new SolverEngine(), []);
    const [notes, setNotes] = useState<Note[]>([
        { id: "note-1", title: "Note 1", text: "", result: "", error: "" },
    ]);
    const [activeId, setActiveId] = useState<string | null>("note-1");
    const [confirmClear, setConfirmClear] = useState(false);

    const active = notes.find((note) => note.id === activeId) ?? null;
    const activeIndex = notes.findIndex((note) => note.id === activeId);

    const addNote = (): void => {
        const number = nextNumber.current++;
        const note: Note = {
            id: `note-${number}`,
            title: `Note ${number}`,
            text: "",
            result: "",
            error: "",
        };
        setNotes((current) => [...current, note]);
        setActiveId(note.id);
    };

    const closeNote = (id: string): void => {
        const index = notes.findIndex((note) => note.id === id);
        const remaining = notes.filter((note) => note.id !== id);
        setNotes(remaining);
        if (id === activeId) {
            setActiveId(remaining[Math.min(index, remaining.length - 1)]?.id ?? null);
        }
    };

    const renameActive = (title: string): void => {
        if (!activeId) return;
        setNotes((current) =>
            current.map((note) => (note.id === activeId ? { ...note, title } : note)),
        );
    };

    const updateText = (text: string): void => {
        if (!activeId) return;
        setNotes((current) =>
            current.map((note) => (note.id === activeId ? { ...note, text } : note)),
        );
    };

    const move = (id: string, delta: number): void => {
        setNotes((current) => {
            const index = current.findIndex((note) => note.id === id);
            const target = index + delta;
            if (index < 0 || target < 0 || target >= current.length) return current;
            const next = [...current];
            const item = next[index];
            const other = next[target];
            if (!item || !other) return current;
            next[index] = other;
            next[target] = item;
            return next;
        });
    };

    const evaluate = (note: Note): void => {
        const result = engine.solve(note.text);
        setNotes((current) =>
            current.map((item) =>
                item.id === note.id
                    ? {
                          ...item,
                          result: result.error ? "" : result.raw || result.resultLatex,
                          error: result.error ?? "",
                      }
                    : item,
            ),
        );
    };

    const clearAll = (): void => {
        setNotes([]);
        setActiveId(null);
        setConfirmClear(false);
    };

    const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        if (notes.length === 0) return;
        event.preventDefault();
        const step = event.key === "ArrowRight" ? 1 : -1;
        const index = Math.max(activeIndex, 0);
        const target = notes[(index + step + notes.length) % notes.length];
        if (!target) return;
        setActiveId(target.id);
        document.getElementById(`tab-${target.id}`)?.focus();
    };

    return (
        <div className="page notebook-page">
            <PageHeader
                title="Notebook"
                subtitle="A scratchpad for working through problems, one tab per note."
                actions={
                    <>
                        <Button appearance="subtle" icon={<AddRegular />} onClick={addNote}>
                            New note
                        </Button>
                        <Button
                            appearance="subtle"
                            onClick={() => setConfirmClear(true)}
                            disabled={notes.length === 0}
                        >
                            Clear all
                        </Button>
                    </>
                }
            />

            <div className="notebook">
                <div className="notebook__tabs" role="tablist" aria-label="Notes">
                    {notes.map((note) => (
                        <div
                            key={note.id}
                            className={`notebook__tab ${note.id === activeId ? "is-active" : ""}`}
                        >
                            <button
                                type="button"
                                role="tab"
                                id={`tab-${note.id}`}
                                className="notebook__tab-select"
                                aria-selected={note.id === activeId}
                                aria-controls={`panel-${note.id}`}
                                tabIndex={note.id === activeId ? 0 : -1}
                                onClick={() => setActiveId(note.id)}
                                onKeyDown={onTabKeyDown}
                            >
                                {note.title}
                            </button>
                            <button
                                type="button"
                                className="notebook__tab-close"
                                aria-label={`Close ${note.title}`}
                                onClick={() => closeNote(note.id)}
                            >
                                <DismissRegular />
                            </button>
                        </div>
                    ))}
                </div>

                {active ? (
                    <div
                        className="notebook__editor"
                        role="tabpanel"
                        id={`panel-${active.id}`}
                        aria-labelledby={`tab-${active.id}`}
                    >
                        <Input
                            aria-label="Note name"
                            value={active.title}
                            onChange={(_, data) => renameActive(data.value)}
                        />
                        <Textarea
                            aria-label="Note text"
                            rows={10}
                            resize="vertical"
                            placeholder="Type an expression or your work here, then evaluate it."
                            value={active.text}
                            onChange={(_, data) => updateText(data.value)}
                        />
                        <div className="notebook__actions">
                            <Button
                                appearance="primary"
                                icon={<PlayRegular />}
                                onClick={() => evaluate(active)}
                            >
                                Evaluate
                            </Button>
                            <Button
                                icon={<ArrowLeftRegular />}
                                aria-label="Move left"
                                disabled={activeIndex <= 0}
                                onClick={() => move(active.id, -1)}
                            />
                            <Button
                                icon={<ArrowRightRegular />}
                                aria-label="Move right"
                                disabled={activeIndex === notes.length - 1}
                                onClick={() => move(active.id, 1)}
                            />
                        </div>
                        <div className="notebook__result" aria-live="polite">
                            {active.error ? (
                                <span className="notebook__error">{active.error}</span>
                            ) : active.result ? (
                                <span>= {active.result}</span>
                            ) : null}
                        </div>
                    </div>
                ) : (
                    <p className="notebook__empty">
                        No notes are open. Use New note to start writing.
                    </p>
                )}
            </div>

            <p className="notebook__footer">
                Notes are kept in this tab only. Nothing is saved to your device.
            </p>

            <Dialog open={confirmClear} onOpenChange={(_, data) => setConfirmClear(data.open)}>
                <DialogSurface>
                    <DialogBody>
                        <DialogTitle>Clear all notes?</DialogTitle>
                        <DialogContent>
                            This closes every note in this session. It cannot be undone.
                        </DialogContent>
                        <DialogActions>
                            <Button appearance="secondary" onClick={() => setConfirmClear(false)}>
                                Cancel
                            </Button>
                            <Button appearance="primary" onClick={clearAll}>
                                Clear all notes
                            </Button>
                        </DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>
        </div>
    );
}
