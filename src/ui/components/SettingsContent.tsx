import { useRef, useState } from "react";
import {
    Button,
    Card,
    MessageBar,
    MessageBarBody,
    Radio,
    RadioGroup,
    Switch,
    Text,
} from "@fluentui/react-components";
import { APP_DB_STORES, getAppDb } from "../../storage/appDb.js";
import type { StorageBackend } from "../../storage/IndexedDBManager.js";
import {
    exportSnapshot,
    importSnapshot,
    parseSnapshot,
    serializeSnapshot,
} from "../../storage/snapshot.js";
import type { FontSize } from "../hooks/usePreferences.js";
import type { ThemeMode } from "../ThemeManager.js";
import "../styles/settings.css";

export const FONT_SIZES: { value: FontSize; label: string }[] = [
    { value: 14, label: "Small" },
    { value: 16, label: "Medium" },
    { value: 18, label: "Large" },
];

const DEFAULT_FONT_SIZE: FontSize = 16;

/**
 * Dispatched on `window` after "Clear local data" has emptied the local
 * database. Consumers that keep history or preferences in memory should
 * listen for it and reload their state from storage:
 *
 *     window.addEventListener(DATA_CLEARED_EVENT, refresh);
 */
export const DATA_CLEARED_EVENT = "kalveriel:data-cleared";

interface Status {
    intent: "success" | "error";
    message: string;
}

function isFontSize(value: number): value is FontSize {
    return value === 14 || value === 16 || value === 18;
}

function downloadJson(filename: string, json: string): void {
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    // Revoking synchronously cancels the download in some browsers.
    setTimeout(() => URL.revokeObjectURL(url), 0);
}

export interface SettingsContentProps {
    theme: ThemeMode;
    onToggleTheme: () => void;
    fontSize: FontSize;
    onFontSize: (size: FontSize) => void;
    db?: StorageBackend | undefined;
}

export function SettingsContent({
    theme,
    onToggleTheme,
    fontSize,
    onFontSize,
    db,
}: SettingsContentProps): React.ReactElement {
    const fileInput = useRef<HTMLInputElement>(null);
    const [confirmClear, setConfirmClear] = useState(false);
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState<Status | null>(null);
    const backend = (): StorageBackend => db ?? getAppDb();

    const run = async (action: () => Promise<Status>): Promise<void> => {
        setBusy(true);
        setStatus(null);
        try {
            setStatus(await action());
        } catch (error) {
            setStatus({
                intent: "error",
                message: error instanceof Error ? error.message : "Something went wrong.",
            });
        } finally {
            setBusy(false);
        }
    };

    const handleExport = (): void => {
        void run(async () => {
            const json = serializeSnapshot(await exportSnapshot(backend()));
            downloadJson("kalveriel-snapshot.json", json);
            return { intent: "success", message: "Snapshot exported." };
        });
    };

    const handleImport = (file: File | undefined): void => {
        if (!file) return;
        void run(async () => {
            const text = await file.text();
            const parsed = parseSnapshot(text);
            if (!parsed.ok) return { intent: "error", message: parsed.errors.join(" ") };
            const result = await importSnapshot(backend(), text);
            if (!result.ok) return { intent: "error", message: result.errors.join(" ") };
            const { history, sessions, preferences } = result.stats;
            const added = history.added + sessions.added + preferences.added;
            const updated = history.updated + sessions.updated + preferences.updated;
            return {
                intent: "success",
                message: `Imported ${added} new and ${updated} updated records.`,
            };
        });
    };

    const handleClear = (): void => {
        setConfirmClear(false);
        void run(async () => {
            const target = backend();
            await Promise.all(APP_DB_STORES.map((store) => target.clear(store)));
            // In-memory copies are stale now: reset the preferences this view
            // owns and let the rest of the app refresh from the event.
            onFontSize(DEFAULT_FONT_SIZE);
            if (theme !== "light") onToggleTheme();
            window.dispatchEvent(new CustomEvent(DATA_CLEARED_EVENT));
            return { intent: "success", message: "Local data cleared." };
        });
    };

    return (
        <>
            <section className="settings__section" aria-label="Appearance">
                <Text as="h3" className="settings__heading">
                    Appearance
                </Text>
                <Switch label="Dark theme" checked={theme === "dark"} onChange={onToggleTheme} />
                <RadioGroup
                    aria-label="Text size"
                    value={String(fontSize)}
                    onChange={(_, data) => {
                        const next = Number(data.value);
                        if (isFontSize(next)) onFontSize(next);
                    }}
                >
                    {FONT_SIZES.map((size) => (
                        <Radio key={size.value} value={String(size.value)} label={size.label} />
                    ))}
                </RadioGroup>
            </section>
            <section className="settings__section" aria-label="Data">
                <Text as="h3" className="settings__heading">
                    Data
                </Text>
                <div className="settings__actions">
                    <Button onClick={handleExport} disabled={busy}>
                        Export snapshot
                    </Button>
                    <Button onClick={() => fileInput.current?.click()} disabled={busy}>
                        Import snapshot
                    </Button>
                    <Button
                        appearance="subtle"
                        onClick={() => setConfirmClear(true)}
                        disabled={busy}
                    >
                        Clear local data
                    </Button>
                </div>
                <input
                    ref={fileInput}
                    type="file"
                    accept="application/json,.json"
                    aria-label="Snapshot file"
                    className="settings__file"
                    onChange={(event) => {
                        handleImport(event.target.files?.[0]);
                        event.target.value = "";
                    }}
                />
                {status ? (
                    <MessageBar
                        intent={status.intent === "error" ? "error" : "success"}
                        role={status.intent === "error" ? "alert" : "status"}
                    >
                        <MessageBarBody>{status.message}</MessageBarBody>
                    </MessageBar>
                ) : null}
                {confirmClear ? (
                    <Card
                        appearance="filled-alternative"
                        role="alertdialog"
                        aria-label="Clear local data?"
                        style={{ gap: 8 }}
                    >
                        <Text weight="semibold">Clear local data?</Text>
                        <Text>
                            This deletes saved history, practice sessions and preferences from this
                            device. It cannot be undone.
                        </Text>
                        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                            <Button onClick={() => setConfirmClear(false)}>Cancel</Button>
                            <Button appearance="primary" onClick={handleClear}>
                                Clear data
                            </Button>
                        </div>
                    </Card>
                ) : null}
            </section>
        </>
    );
}
