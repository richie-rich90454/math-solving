import { useRef, useState } from "react";
import {
    Button,
    Dialog,
    DialogActions,
    DialogBody,
    DialogContent,
    DialogSurface,
    DialogTitle,
    Dropdown,
    MessageBar,
    MessageBarBody,
    Option,
    Radio,
    RadioGroup,
    Switch,
    Text,
} from "@fluentui/react-components";
import { getAppDb } from "../../storage/appDb.js";
import type { StorageBackend } from "../../storage/IndexedDBManager.js";
import { APP_STORAGE_KEYS, eraseAllData } from "../../storage/erase.js";
import { exportSnapshot, importSnapshot, parseSnapshot } from "../../storage/snapshot.js";
import { useI18n } from "../../i18n/I18nProvider.js";
import { DEFAULT_LOCALE, isLocale, LOCALES, LOCALE_LABELS, type Locale } from "../../i18n/types.js";
import { isFontSize, resetPreferences, type FontSize } from "../hooks/usePreferences.js";
import type { ThemeMode } from "../ThemeManager.js";
import "../styles/settings.css";

export const FONT_SIZES: { value: FontSize; label: string }[] = [
    { value: 14, label: "Small" },
    { value: 16, label: "Medium" },
    { value: 18, label: "Large" },
];

const SIZE_KEYS: Record<FontSize, string> = {
    14: "small",
    16: "medium",
    18: "large",
};

/**
 * Dispatched on `window` after "Erase all local data" has emptied the local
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

function readLocalStorage(): [string, string][] {
    try {
        return Object.entries(localStorage);
    } catch {
        return [];
    }
}

/** Restores only keys the app owns and reports which ones were applied. */
function restoreLocalStorage(value: unknown): Map<string, string> {
    const restored = new Map<string, string>();
    if (!Array.isArray(value)) return restored;
    try {
        for (const entry of value) {
            if (
                Array.isArray(entry) &&
                entry.length === 2 &&
                typeof entry[0] === "string" &&
                typeof entry[1] === "string" &&
                (APP_STORAGE_KEYS as readonly string[]).includes(entry[0])
            ) {
                localStorage.setItem(entry[0], entry[1]);
                restored.set(entry[0], entry[1]);
            }
        }
    } catch {
        // Storage can be unavailable; the imported database records still apply.
    }
    return restored;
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
    const { locale, setLocale, t } = useI18n();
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
                message: error instanceof Error ? error.message : t("shell.settings.failed"),
            });
        } finally {
            setBusy(false);
        }
    };

    // Restored keys only matter to the live app through the state they feed.
    const applyRestored = (restored: Map<string, string>): void => {
        const savedTheme = restored.get("kalveriel-theme") ?? restored.get("openmathsolver-theme");
        if ((savedTheme === "light" || savedTheme === "dark") && savedTheme !== theme) {
            onToggleTheme();
        }
        const savedFont = Number(
            restored.get("kalveriel-font-size") ?? restored.get("openmathsolver-font-size"),
        );
        if (isFontSize(savedFont) && savedFont !== fontSize) onFontSize(savedFont);
        const savedLocale = restored.get("kalveriel-locale");
        if (isLocale(savedLocale) && savedLocale !== locale) setLocale(savedLocale);
    };

    const handleExport = (): void => {
        void run(async () => {
            const snapshot = await exportSnapshot(backend());
            const backup = { ...snapshot, localStorage: readLocalStorage() };
            downloadJson("kalveriel-snapshot.json", JSON.stringify(backup, null, 2));
            return { intent: "success", message: t("shell.settings.exported") };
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
            const raw: { localStorage?: unknown } = JSON.parse(text);
            applyRestored(restoreLocalStorage(raw.localStorage));
            const { history, sessions, preferences } = result.stats;
            const added = history.added + sessions.added + preferences.added;
            const updated = history.updated + sessions.updated + preferences.updated;
            const imported = t("shell.settings.imported", { added, updated });
            return {
                intent: "success",
                message: result.warnings.length
                    ? `${imported} ${result.warnings.join(" ")}`
                    : imported,
            };
        });
    };

    const handleErase = (): void => {
        setConfirmClear(false);
        void run(async () => {
            await eraseAllData({ db: backend() });
            // In-memory copies are stale now: reset them without writing the
            // cleared values back to storage, then let consumers refresh.
            resetPreferences();
            setLocale(DEFAULT_LOCALE);
            window.dispatchEvent(new CustomEvent(DATA_CLEARED_EVENT));
            return { intent: "success", message: t("shell.settings.erased") };
        });
    };

    return (
        <>
            <section className="settings__section" aria-label={t("shell.settings.languageAria")}>
                <Text as="h3" className="settings__heading">
                    {t("shell.settings.language")}
                </Text>
                <Dropdown
                    aria-label={t("shell.settings.language")}
                    value={LOCALE_LABELS[locale]}
                    selectedOptions={[locale]}
                    onOptionSelect={(_, data) => {
                        setLocale(data.optionValue as Locale);
                    }}
                >
                    {LOCALES.map((item) => (
                        <Option key={item} value={item}>
                            {LOCALE_LABELS[item]}
                        </Option>
                    ))}
                </Dropdown>
            </section>
            <section className="settings__section" aria-label={t("shell.settings.appearance")}>
                <Text as="h3" className="settings__heading">
                    {t("shell.settings.appearance")}
                </Text>
                <Switch
                    label={t("shell.settings.darkTheme")}
                    checked={theme === "dark"}
                    onChange={onToggleTheme}
                />
                <RadioGroup
                    aria-label={t("shell.settings.textSize")}
                    value={String(fontSize)}
                    onChange={(_, data) => {
                        onFontSize(Number(data.value) as FontSize);
                    }}
                >
                    {FONT_SIZES.map((size) => (
                        <Radio
                            key={size.value}
                            value={String(size.value)}
                            label={t(`shell.theme.size.${SIZE_KEYS[size.value]}`)}
                        />
                    ))}
                </RadioGroup>
            </section>
            <section className="settings__section" aria-label={t("shell.settings.data")}>
                <Text as="h3" className="settings__heading">
                    {t("shell.settings.data")}
                </Text>
                <div className="settings__actions">
                    <Button onClick={handleExport} disabled={busy}>
                        {t("shell.settings.export")}
                    </Button>
                    <Button onClick={() => fileInput.current?.click()} disabled={busy}>
                        {t("shell.settings.import")}
                    </Button>
                    <Button
                        appearance="subtle"
                        onClick={() => setConfirmClear(true)}
                        disabled={busy}
                    >
                        {t("shell.settings.clear")}
                    </Button>
                </div>
                <input
                    ref={fileInput}
                    type="file"
                    accept="application/json,.json"
                    aria-label={t("shell.settings.snapshotFile")}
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
            </section>

            <Dialog open={confirmClear} onOpenChange={(_, data) => setConfirmClear(data.open)}>
                <DialogSurface aria-label={t("shell.settings.erase.aria")}>
                    <DialogBody>
                        <DialogTitle>{t("shell.settings.erase.title")}</DialogTitle>
                        <DialogContent>{t("shell.settings.erase.body")}</DialogContent>
                        <DialogActions>
                            <Button appearance="secondary" onClick={() => setConfirmClear(false)}>
                                {t("shell.settings.erase.cancel")}
                            </Button>
                            <Button appearance="primary" onClick={handleErase}>
                                {t("shell.settings.erase.confirm")}
                            </Button>
                        </DialogActions>
                    </DialogBody>
                </DialogSurface>
            </Dialog>
        </>
    );
}
