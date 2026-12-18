import { useEffect, useMemo, useRef, useState } from "react";
import {
    Button,
    Card,
    Dialog,
    DialogActions,
    DialogBody,
    DialogContent,
    DialogSurface,
    DialogTitle,
    Dropdown,
    Field,
    Input,
    MessageBar,
    MessageBarBody,
    Option,
    Tab,
    TabList,
    Text,
    Textarea,
    Toolbar,
    ToolbarButton,
    ToolbarDivider,
} from "@fluentui/react-components";
import {
    AddRegular,
    ArrowLeftRegular,
    ArrowRightRegular,
    CopyRegular,
    DismissRegular,
    PlayRegular,
    SendRegular,
    ShareRegular,
} from "@fluentui/react-icons";
import { PageHeader } from "../components/PageHeader.js";
import { SolverEngine } from "../../engine/SolverEngine.js";
import { createEvaluator } from "../../graph/evaluate.js";
import { sendToGraph, useWorkspace } from "../../session/workspace.js";
import { localePath, splitLocalePath } from "../../i18n/path.js";
import { useI18n } from "../../i18n/I18nProvider.js";
import { htmlLang } from "../../i18n/types.js";
import type { Locale } from "../../i18n/types.js";
import "../styles/notebook.css";

type CardKind = "expression" | "note" | "plot";

interface Card {
    id: string;
    kind: CardKind;
    title: string;
    text: string;
}

interface Evaluated {
    result: string;
    error: string;
}

const CARD_KINDS: CardKind[] = ["expression", "note", "plot"];

const KIND_KEYS: Record<CardKind, string> = {
    expression: "notebook.kindExpression",
    note: "notebook.kindNote",
    plot: "notebook.kindPlot",
};

const STORAGE_KEY = "kalveriel-notebook";
const SEED_HANDLED_KEY = "kalveriel-notebook-seed";
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const ASSIGNMENT = /^\s*([A-Za-z_]\w*)\s*=\s*(.+)$/;
const NOTE_NUMBER = /(\d+)\s*$/u;

function readHandledSeed(): number | null {
    try {
        const raw = sessionStorage.getItem(SEED_HANDLED_KEY);
        return raw ? Number(raw) : null;
    } catch {
        return null;
    }
}

function writeHandledSeed(revision: number): void {
    try {
        sessionStorage.setItem(SEED_HANDLED_KEY, String(revision));
    } catch {
        // Storage can be unavailable; the in-memory ref still guards this mount.
    }
}

let idCounter = 0;
function nextId(): string {
    idCounter += 1;
    return `card-${Date.now().toString(36)}-${idCounter}`;
}

function loadCards(): Card[] {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(
            (item): item is Card =>
                Boolean(item) &&
                typeof item === "object" &&
                typeof (item as Card).id === "string" &&
                typeof (item as Card).title === "string" &&
                typeof (item as Card).text === "string" &&
                CARD_KINDS.includes((item as Card).kind),
        );
    } catch {
        return [];
    }
}

function saveCards(cards: Card[]): void {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    } catch {
        // Storage can be unavailable; the notebook still works in memory.
    }
}

/** Replaces identifiers already bound in the scratchpad with their value. */
function substitute(text: string, env: Record<string, number>): string {
    return text.replace(/[A-Za-z_]\w*/g, (name) =>
        Object.prototype.hasOwnProperty.call(env, name) ? `(${env[name]})` : name,
    );
}

function toBase64Url(bytes: Uint8Array): string {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function transform(
    bytes: Uint8Array,
    mode: "compress" | "decompress",
): Promise<Uint8Array | null> {
    // TS models Uint8Array over ArrayBufferLike; a Blob only accepts BufferSource.
    const blob = (): Blob => new Blob([bytes as unknown as BlobPart]);
    const canStream = typeof Blob !== "undefined" && typeof Blob.prototype.stream === "function";
    if (!canStream || typeof Response === "undefined") return null;
    if (mode === "compress") {
        if (typeof CompressionStream === "undefined") return null;
        const stream = blob().stream().pipeThrough(new CompressionStream("deflate-raw"));
        return new Uint8Array(await new Response(stream).arrayBuffer());
    }
    if (typeof DecompressionStream === "undefined") return null;
    const stream = blob().stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Stateless share payload: compressed when the browser supports it, base64 otherwise. */
async function encodeShare(cards: Card[]): Promise<string> {
    const payload = cards.map(({ kind, title, text }) => ({ kind, title, text }));
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    const compressed = await transform(bytes, "compress");
    if (compressed) return `z.${toBase64Url(compressed)}`;
    return `b.${toBase64Url(bytes)}`;
}

async function decodeShare(value: string): Promise<Card[] | null> {
    try {
        const [prefix, body] = [value.slice(0, 1), value.slice(2)];
        if (!body) return null;
        const raw = fromBase64Url(body);
        const bytes = prefix === "z" ? await transform(raw, "decompress") : raw;
        if (!bytes) return null;
        const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
        if (!Array.isArray(parsed)) return null;
        return parsed
            .filter(
                (item): item is Omit<Card, "id"> =>
                    Boolean(item) &&
                    typeof item === "object" &&
                    typeof (item as Card).title === "string" &&
                    typeof (item as Card).text === "string" &&
                    CARD_KINDS.includes((item as Card).kind),
            )
            .map((item) => ({ ...item, id: nextId() }));
    } catch {
        return null;
    }
}

function download(filename: string, content: string, type: string): void {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
}

function escapeHtml(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function toMarkdown(
    cards: Card[],
    evaluated: Record<string, Evaluated>,
    kindLabel: (kind: CardKind) => string,
    title: string,
    errorLabel: string,
): string {
    const lines = [`# ${title}`, ""];
    for (const card of cards) {
        lines.push(`## ${card.title} (${kindLabel(card.kind)})`, "", "```", card.text, "```", "");
        const value = evaluated[card.id];
        if (value?.error) lines.push(`> ${errorLabel}: ${value.error}`, "");
        else if (value?.result) lines.push(`= ${value.result}`, "");
    }
    return lines.join("\n");
}

function toHtml(
    cards: Card[],
    evaluated: Record<string, Evaluated>,
    kindLabel: (kind: CardKind) => string,
    title: string,
    locale: Locale,
): string {
    const sections = cards
        .map((card) => {
            const value = evaluated[card.id];
            const output = value?.error
                ? `<p class="error">${escapeHtml(value.error)}</p>`
                : value?.result
                  ? `<p class="result">= ${escapeHtml(value.result)}</p>`
                  : "";
            return `<section><h2>${escapeHtml(card.title)} <small>${escapeHtml(kindLabel(card.kind))}</small></h2><pre>${escapeHtml(card.text)}</pre>${output}</section>`;
        })
        .join("\n");
    return `<!doctype html>
<html lang="${htmlLang(locale)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
body{font-family:system-ui,sans-serif;max-width:48rem;margin:2rem auto;padding:0 1rem;line-height:1.5}
section{border-bottom:1px solid #ddd;padding:1rem 0}
pre{background:#f4f4f4;padding:.75rem;overflow:auto;border-radius:4px}
.result{font-family:ui-monospace,monospace}
.error{color:#b00020}
</style>
</head>
<body>
<h1>${escapeHtml(title)}</h1>
${sections}
</body>
</html>`;
}

function PlotPreview({ expression }: { expression: string }): React.ReactElement {
    const { t } = useI18n();
    const points = useMemo(() => {
        if (!expression.trim()) return [];
        const evaluate = createEvaluator(expression, "x");
        const out: [number, number][] = [];
        for (let index = 0; index <= 120; index++) {
            const x = -10 + (index * 20) / 120;
            const y = evaluate(x);
            if (Number.isFinite(y) && Math.abs(y) < 1e6) out.push([x, y]);
        }
        return out;
    }, [expression]);

    if (points.length === 0) {
        return (
            <Text as="p" className="notebook__plot-empty">
                {t("notebook.plotEmpty")}
            </Text>
        );
    }
    const ys = points.map(([, y]) => y);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const span = maxY - minY || 1;
    const path = points
        .map(([x, y], index) => {
            const px = ((x + 10) / 20) * 300;
            const py = 150 - ((y - minY) / span) * 140;
            return `${index === 0 ? "M" : "L"} ${px.toFixed(2)} ${py.toFixed(2)}`;
        })
        .join(" ");
    return (
        <svg
            className="notebook__plot"
            viewBox="0 0 300 160"
            role="img"
            aria-label={t("notebook.plotLabel", { expression })}
        >
            <path d={path} fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
    );
}

export function NotebookPage(): React.ReactElement {
    const { t, locale } = useI18n();
    const kindLabel = (kind: CardKind): string => t(KIND_KEYS[kind]);
    const engine = useMemo(() => new SolverEngine(), []);
    const [cards, setCards] = useState<Card[]>(() => {
        const restored = loadCards();
        return restored.length > 0
            ? restored
            : [
                  {
                      id: nextId(),
                      kind: "expression",
                      title: t("notebook.noteTitle", { number: 1 }),
                      text: "",
                  },
              ];
    });
    const [activeId, setActiveId] = useState<string | null>(() => null);
    const [confirmClear, setConfirmClear] = useState(false);
    const [notice, setNotice] = useState("");
    const workspace = useWorkspace();
    const handledSeed = useRef<number | null>(readHandledSeed());
    const nextNumber = useRef(
        cards.reduce(
            (max, card) => Math.max(max, Number(NOTE_NUMBER.exec(card.title)?.[1] ?? 0)),
            0,
        ) + 1,
    );
    const active = cards.find((card) => card.id === activeId) ?? cards[0] ?? null;
    const activeIndex = cards.findIndex((card) => card.id === active?.id);
    const touched = useRef(false);

    useEffect(() => {
        saveCards(cards);
    }, [cards]);

    useEffect(() => {
        const share = new URLSearchParams(window.location.search).get("nb");
        if (!share) return;
        let active = true;
        void decodeShare(share).then((restored) => {
            // A slow decode must not replace what the user already typed.
            if (active && restored && restored.length > 0 && !touched.current) {
                setCards(restored);
            }
        });
        return () => {
            active = false;
        };
    }, []);

    // Cards sent from Solve or Formulas are appended exactly once per revision.
    useEffect(() => {
        const seed = workspace.notebook;
        if (!seed || seed.revision === handledSeed.current) return;
        handledSeed.current = seed.revision;
        writeHandledSeed(seed.revision);
        if (seed.cards.length === 0) return;
        touched.current = true;
        const incoming: Card[] = seed.cards.map((card) => ({
            id: nextId(),
            kind: card.kind,
            title: t("notebook.noteTitle", { number: nextNumber.current++ }),
            text: card.text,
        }));
        setCards((current) => [...current, ...incoming]);
        setActiveId(incoming[0]!.id);
    }, [workspace.notebook, t]);

    const evaluated = useMemo(() => {
        const env: Record<string, number> = {};
        const out: Record<string, Evaluated> = {};
        for (const card of cards) {
            if (card.kind === "note" || !card.text.trim()) {
                out[card.id] = { result: "", error: "" };
                continue;
            }
            const assignment = card.kind === "expression" ? ASSIGNMENT.exec(card.text) : null;
            const expression = assignment ? assignment[2]! : card.text;
            const solved = engine.solve(substitute(expression, env));
            if (solved.error) {
                out[card.id] = { result: "", error: solved.error };
                continue;
            }
            const result = solved.raw;
            if (assignment && solved.raw !== "" && Number.isFinite(Number(solved.raw))) {
                env[assignment[1]!] = Number(solved.raw);
            }
            out[card.id] = { result, error: "" };
        }
        return out;
    }, [cards, engine]);

    const update = (id: string, patch: Partial<Card>): void => {
        touched.current = true;
        setCards((current) =>
            current.map((card) => (card.id === id ? { ...card, ...patch } : card)),
        );
    };

    const addCard = (kind: CardKind = "expression"): void => {
        touched.current = true;
        const number = nextNumber.current++;
        const card: Card = {
            id: nextId(),
            kind,
            title: t("notebook.noteTitle", { number }),
            text: "",
        };
        setCards((current) => [...current, card]);
        setActiveId(card.id);
    };

    const closeCard = (id: string): void => {
        touched.current = true;
        setCards((current) => current.filter((card) => card.id !== id));
        setActiveId(null);
    };

    const move = (id: string, delta: number): void => {
        touched.current = true;
        setCards((current) => {
            const index = current.findIndex((card) => card.id === id);
            const target = index + delta;
            const next = [...current];
            const item = next[index]!;
            next[index] = next[target]!;
            next[target] = item;
            return next;
        });
    };

    const copy = async (text: string): Promise<void> => {
        if (!navigator.clipboard?.writeText) {
            setNotice(t("notebook.noticeCopyUnavailable"));
            return;
        }
        try {
            await navigator.clipboard.writeText(text);
            setNotice(t("notebook.noticeCopied"));
        } catch {
            setNotice(t("notebook.noticeCopyBlocked"));
        }
    };

    const share = (): void => {
        void encodeShare(cards)
            .then((payload) => {
                const url = new URL(window.location.href);
                url.search = new URLSearchParams({ nb: payload }).toString();
                setNotice(t("notebook.noticeShareReady"));
                return copy(url.toString());
            })
            .catch(() => setNotice(t("notebook.noticeShareFailed")));
    };

    const go = (path: string, query?: Record<string, string>): void => {
        const url = new URL(window.location.href);
        // Keep the active locale prefix, so /fr/notebook links to /fr/solve.
        const appPath = url.pathname.replace(BASE, "");
        url.pathname = `${BASE}${localePath(splitLocalePath(appPath).locale, path)}`;
        url.search = query ? new URLSearchParams(query).toString() : "";
        window.history.pushState(null, "", url);
        window.dispatchEvent(new PopStateEvent("popstate"));
    };

    const sendToSolve = (text: string): void => {
        go("/solve", { q: text });
    };

    const sendGraph = (text: string): void => {
        sendToGraph([text]);
        go("/graph");
    };

    const activeValue = active ? evaluated[active.id] : undefined;

    return (
        <div className="page notebook-page">
            <PageHeader
                title={t("notebook.title")}
                subtitle={t("notebook.subtitle")}
                actions={
                    <>
                        <Button appearance="subtle" icon={<AddRegular />} onClick={() => addCard()}>
                            {t("notebook.newNote")}
                        </Button>
                        <Button
                            appearance="subtle"
                            onClick={() => setConfirmClear(true)}
                            disabled={cards.length === 0}
                        >
                            {t("notebook.clearAll")}
                        </Button>
                    </>
                }
            />

            <div className="notebook">
                <TabList
                    className="notebook__tabs"
                    aria-label={t("notebook.notes")}
                    selectedValue={active?.id}
                    onTabSelect={(_, data) => setActiveId(String(data.value))}
                >
                    {cards.map((card) => (
                        <Tab
                            key={card.id}
                            value={card.id}
                            id={`tab-${card.id}`}
                            className="notebook__tab-select"
                            aria-controls={`panel-${card.id}`}
                        >
                            {card.title}
                        </Tab>
                    ))}
                </TabList>

                {active ? (
                    <Card
                        appearance="outline"
                        className="notebook__editor"
                        role="tabpanel"
                        id={`panel-${active.id}`}
                        aria-labelledby={`tab-${active.id}`}
                    >
                        <div className="notebook__meta">
                            <Field label={t("notebook.noteName")} className="notebook__name">
                                <Input
                                    value={active.title}
                                    onChange={(_, data) => update(active.id, { title: data.value })}
                                />
                            </Field>
                            <Field label={t("notebook.cardKind")} className="notebook__kind">
                                <Dropdown
                                    value={kindLabel(active.kind)}
                                    selectedOptions={[active.kind]}
                                    onOptionSelect={(_, data) => {
                                        update(active.id, { kind: data.optionValue as CardKind });
                                    }}
                                >
                                    {CARD_KINDS.map((kind) => (
                                        <Option key={kind} value={kind}>
                                            {kindLabel(kind)}
                                        </Option>
                                    ))}
                                </Dropdown>
                            </Field>
                            <Button
                                appearance="subtle"
                                icon={<DismissRegular />}
                                aria-label={t("notebook.close", { title: active.title })}
                                onClick={() => closeCard(active.id)}
                            />
                        </div>
                        <Textarea
                            aria-label={t("notebook.noteText")}
                            rows={active.kind === "plot" ? 4 : 10}
                            resize="vertical"
                            placeholder={
                                active.kind === "note"
                                    ? t("notebook.placeholderNote")
                                    : active.kind === "plot"
                                      ? t("notebook.placeholderPlot")
                                      : t("notebook.placeholderExpression")
                            }
                            value={active.text}
                            onChange={(_, data) => update(active.id, { text: data.value })}
                        />
                        <Toolbar className="notebook__actions" aria-label={t("notebook.actions")}>
                            <ToolbarButton
                                appearance="primary"
                                icon={<PlayRegular />}
                                onClick={() => setCards((c) => [...c])}
                            >
                                {t("notebook.evaluate")}
                            </ToolbarButton>
                            <ToolbarButton
                                icon={<ArrowLeftRegular />}
                                aria-label={t("notebook.moveLeft")}
                                disabled={activeIndex <= 0}
                                onClick={() => move(active.id, -1)}
                            />
                            <ToolbarButton
                                icon={<ArrowRightRegular />}
                                aria-label={t("notebook.moveRight")}
                                disabled={activeIndex === cards.length - 1}
                                onClick={() => move(active.id, 1)}
                            />
                            <ToolbarDivider />
                            <ToolbarButton
                                icon={<SendRegular />}
                                onClick={() => sendToSolve(active.text)}
                                disabled={!active.text.trim()}
                            >
                                {t("notebook.sendToSolve")}
                            </ToolbarButton>
                            <ToolbarButton
                                icon={<SendRegular />}
                                onClick={() => sendGraph(active.text)}
                                disabled={!active.text.trim()}
                            >
                                {t("notebook.sendToGraph")}
                            </ToolbarButton>
                            <ToolbarButton icon={<CopyRegular />} onClick={() => copy(active.text)}>
                                {t("notebook.copy")}
                            </ToolbarButton>
                        </Toolbar>
                        <div className="notebook__result" aria-live="polite">
                            {activeValue?.error ? (
                                <Text className="notebook__error">{activeValue.error}</Text>
                            ) : activeValue?.result ? (
                                <Text>= {activeValue.result}</Text>
                            ) : null}
                        </div>
                        {active.kind === "plot" ? <PlotPreview expression={active.text} /> : null}
                    </Card>
                ) : (
                    <Text as="p" className="notebook__empty">
                        {t("notebook.empty")}
                    </Text>
                )}
            </div>

            <div className="notebook__toolbar">
                <Button icon={<ShareRegular />} onClick={share} disabled={cards.length === 0}>
                    {t("notebook.shareLink")}
                </Button>
                <Button
                    onClick={() =>
                        download(
                            "notebook.md",
                            toMarkdown(
                                cards,
                                evaluated,
                                kindLabel,
                                t("notebook.title"),
                                t("notebook.exportError"),
                            ),
                            "text/markdown",
                        )
                    }
                    disabled={cards.length === 0}
                >
                    {t("notebook.exportMarkdown")}
                </Button>
                <Button
                    onClick={() =>
                        download(
                            "notebook.html",
                            toHtml(cards, evaluated, kindLabel, t("notebook.title"), locale),
                            "text/html",
                        )
                    }
                    disabled={cards.length === 0}
                >
                    {t("notebook.exportHtml")}
                </Button>
            </div>
            {notice ? (
                <MessageBar className="notebook__notice" aria-live="polite">
                    <MessageBarBody>{notice}</MessageBarBody>
                </MessageBar>
            ) : null}

            <Text as="p" className="notebook__footer">
                {t("notebook.footer")}
            </Text>

            <Dialog open={confirmClear} onOpenChange={(_, data) => setConfirmClear(data.open)}>
                <DialogSurface>
                    <DialogBody>
                        <DialogTitle>{t("notebook.clearTitle")}</DialogTitle>
                        <DialogContent>{t("notebook.clearBody")}</DialogContent>
                        <DialogActions>
                            <Button appearance="secondary" onClick={() => setConfirmClear(false)}>
                                {t("notebook.cancel")}
                            </Button>
                            <Button
                                appearance="primary"
                                onClick={() => {
                                    touched.current = true;
                                    setCards([]);
                                    setActiveId(null);
                                    setConfirmClear(false);
                                }}
                            >
                                {t("notebook.clearConfirm")}
                            </Button>
                        </DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>
        </div>
    );
}
