import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DATA_CLEARED_EVENT, SettingsDialog } from "../src/ui/components/SettingsDialog.js";
import { SettingsPage } from "../src/ui/pages/SettingsPage.js";
import { ThemeControls } from "../src/ui/layout/ThemeControls.js";
import { usePreferences } from "../src/ui/hooks/usePreferences.js";
import type { StorageBackend } from "../src/storage/IndexedDBManager.js";
import type { FontSize } from "../src/ui/hooks/usePreferences.js";
import type { ThemeMode } from "../src/ui/ThemeManager.js";
import { I18nProvider } from "../src/i18n/I18nProvider.js";

function renderWithI18n(ui: React.ReactElement) {
    return render(<I18nProvider>{ui}</I18nProvider>);
}

// jsdom has no ResizeObserver, which Fluent's MessageBar measures itself with.
if (!("ResizeObserver" in globalThis)) {
    globalThis.ResizeObserver = class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
    } as unknown as typeof ResizeObserver;
}

const preferencesLoad = vi.hoisted(() => ({
    promise: null as Promise<{ theme: string; fontSize: number } | undefined> | null,
    saves: [] as { theme: string; fontSize: number }[],
    delays: [] as number[],
}));

vi.mock("../src/storage/PreferencesStore.js", () => ({
    PreferencesStore: class {
        async load() {
            return preferencesLoad.promise;
        }
        async save(value: { theme: string; fontSize: number }) {
            const delay = preferencesLoad.delays.shift() ?? 0;
            await new Promise((resolve) => setTimeout(resolve, delay));
            preferencesLoad.saves.push(value);
        }
    },
}));

class MemoryBackend implements StorageBackend {
    readonly data = new Map<string, Map<string, unknown>>();

    #bucket(store: string): Map<string, unknown> {
        let bucket = this.data.get(store);
        if (!bucket) {
            bucket = new Map();
            this.data.set(store, bucket);
        }
        return bucket;
    }

    async put<T>(store: string, value: T & { id: string }): Promise<void> {
        this.#bucket(store).set(value.id, structuredClone(value));
    }

    async get<T>(store: string, id: string): Promise<T | undefined> {
        return this.#bucket(store).get(id) as T | undefined;
    }

    async getAll<T>(store: string): Promise<T[]> {
        return [...this.#bucket(store).values()] as T[];
    }

    async getPage<T>(): Promise<T[]> {
        throw new Error("getPage is not used by the settings dialog.");
    }

    async delete(store: string, id: string): Promise<void> {
        this.#bucket(store).delete(id);
    }

    async clear(store: string): Promise<void> {
        this.#bucket(store).clear();
    }
}

function dialogProps(overrides: { db?: StorageBackend } = {}) {
    return {
        open: true,
        onClose: vi.fn(),
        theme: "light" as ThemeMode,
        onToggleTheme: vi.fn(),
        fontSize: 16 as FontSize,
        onFontSize: vi.fn(),
        ...overrides,
    };
}

const createObjectURL = vi.fn((_blob: Blob) => "blob:snapshot");

beforeEach(() => {
    URL.createObjectURL = createObjectURL as unknown as typeof URL.createObjectURL;
    URL.revokeObjectURL = vi.fn() as unknown as typeof URL.revokeObjectURL;
});

afterEach(() => {
    createObjectURL.mockClear();
    vi.restoreAllMocks();
    localStorage.clear();
});

describe("Settings dialog", () => {
    it("opens from the theme controls", async () => {
        const user = userEvent.setup();
        renderWithI18n(
            <ThemeControls
                theme="light"
                onToggleTheme={vi.fn()}
                fontSize={16}
                onFontSize={vi.fn()}
            />,
        );

        await user.click(screen.getByRole("button", { name: "Settings" }));

        expect(await screen.findByText("Settings")).toBeInTheDocument();
        expect(screen.getByRole("switch", { name: "Dark theme" })).not.toBeChecked();
    });

    it("exports a snapshot of history, sessions and preferences", async () => {
        const user = userEvent.setup();
        const db = new MemoryBackend();
        await db.put("history", {
            id: "h1",
            expression: "1+1",
            resultLatex: "2",
            createdAt: 1,
        });
        await db.put("sessions", {
            id: "s1",
            date: 2,
            problems: [{ problemId: "p1", correct: true, timeMs: 10 }],
            score: 100,
        });
        await db.put("preferences", { id: "user", theme: "dark", fontSize: 16 });
        let connectedAtClick = false;
        const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
            this: HTMLAnchorElement,
        ) {
            connectedAtClick = this.isConnected;
        });

        renderWithI18n(<SettingsDialog {...dialogProps({ db })} />);
        await user.click(screen.getByRole("button", { name: "Export snapshot" }));

        await waitFor(() => expect(click).toHaveBeenCalled());
        expect(connectedAtClick).toBe(true);
        expect(createObjectURL).toHaveBeenCalled();
        const blob = createObjectURL.mock.calls[0]?.[0];
        expect(blob).toBeInstanceOf(Blob);
        const snapshot = JSON.parse(await blob!.text());
        expect(snapshot.history).toHaveLength(1);
        expect(snapshot.sessions).toHaveLength(1);
        expect(snapshot.preferences).toHaveLength(1);
        const anchor = click.mock.instances[0] as unknown as HTMLAnchorElement;
        expect(anchor.download).toBe("kalveriel-snapshot.json");
        expect(await screen.findByRole("status")).toHaveTextContent("Backup exported.");
    });

    it("rejects an invalid import file without touching storage", async () => {
        const db = new MemoryBackend();
        renderWithI18n(<SettingsDialog {...dialogProps({ db })} />);

        const file = new File(["{not json"], "broken.json", { type: "application/json" });
        fireEvent.change(screen.getByLabelText("Snapshot file"), {
            target: { files: [file] },
        });

        expect(await screen.findByRole("alert")).toHaveTextContent("Snapshot is not valid JSON.");
        expect(db.data.size).toBe(0);
    });

    it("clears local data after confirmation", async () => {
        const user = userEvent.setup();
        const db = new MemoryBackend();
        await db.put("history", { id: "h1", expression: "1+1", resultLatex: "2", createdAt: 1 });
        await db.put("preferences", { id: "user", theme: "dark", fontSize: 16 });

        renderWithI18n(<SettingsDialog {...dialogProps({ db })} />);
        await user.click(screen.getByRole("button", { name: "Clear local data" }));
        expect(await screen.findByText("Erase all local data?")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Clear data" }));

        expect(await screen.findByText("All local data erased.")).toBeInTheDocument();
        expect(db.data.get("history")?.size).toBe(0);
        expect(db.data.get("preferences")?.size).toBe(0);
    });

    it("announces a data clear and resets the preference controls", async () => {
        const user = userEvent.setup();
        const onFontSize = vi.fn();
        const onToggleTheme = vi.fn();
        const onCleared = vi.fn();
        window.addEventListener(DATA_CLEARED_EVENT, onCleared);
        try {
            renderWithI18n(
                <SettingsDialog
                    open
                    onClose={vi.fn()}
                    theme="dark"
                    onToggleTheme={onToggleTheme}
                    fontSize={18}
                    onFontSize={onFontSize}
                    db={new MemoryBackend()}
                />,
            );

            await user.click(screen.getByRole("button", { name: "Clear local data" }));
            await user.click(screen.getByRole("button", { name: "Clear data" }));

            await waitFor(() => expect(onCleared).toHaveBeenCalledTimes(1));
            expect(onFontSize).toHaveBeenCalledWith(16);
            expect(onToggleTheme).toHaveBeenCalledTimes(1);
        } finally {
            window.removeEventListener(DATA_CLEARED_EVENT, onCleared);
        }
    });
});

describe("Settings page", () => {
    it("shows the same controls as the dialog", () => {
        renderWithI18n(<SettingsPage db={new MemoryBackend()} />);

        expect(screen.getByRole("switch", { name: "Dark theme" })).toBeInTheDocument();
        expect(screen.getByRole("radiogroup", { name: "Text size" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Export snapshot" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Import snapshot" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Clear local data" })).toBeInTheDocument();
    });

    it("changes the text size", async () => {
        const user = userEvent.setup();
        renderWithI18n(<SettingsPage />);

        await user.click(screen.getByRole("radio", { name: "Large" }));

        expect(screen.getByRole("radio", { name: "Large" })).toBeChecked();
    });

    it("switches the interface language", async () => {
        const user = userEvent.setup();
        renderWithI18n(<SettingsPage db={new MemoryBackend()} />);

        await user.click(screen.getByLabelText("Language"));
        await user.click(await screen.findByRole("option", { name: "Deutsch" }));

        await waitFor(() => expect(document.documentElement.lang).toBe("de"));
        expect(localStorage.getItem("kalveriel-locale")).toBe("de");
    });

    it("clears local data after confirmation", async () => {
        const user = userEvent.setup();
        const db = new MemoryBackend();
        await db.put("history", { id: "h1", expression: "1+1", resultLatex: "2", createdAt: 1 });

        renderWithI18n(<SettingsPage db={db} />);
        await user.click(screen.getByRole("button", { name: "Clear local data" }));
        await user.click(screen.getByRole("button", { name: "Clear data" }));

        expect(await screen.findByText("All local data erased.")).toBeInTheDocument();
        expect(db.data.get("history")?.size).toBe(0);
    });
});

function PreferencesHarness() {
    const { theme, fontSize, setTheme, setFontSize } = usePreferences();
    return (
        <>
            <button type="button" onClick={() => setTheme("dark")}>
                {theme}
            </button>
            <button type="button" onClick={() => setFontSize(18)}>
                {fontSize}
            </button>
        </>
    );
}

describe("usePreferences", () => {
    it("keeps a change made while saved preferences are loading", async () => {
        let resolveLoad!: (value: { theme: string; fontSize: number } | undefined) => void;
        preferencesLoad.promise = new Promise((resolve) => {
            resolveLoad = resolve;
        });
        const user = userEvent.setup();
        render(<PreferencesHarness />);
        await user.click(screen.getByRole("button", { name: "light" }));
        expect(screen.getByRole("button", { name: "dark" })).toBeInTheDocument();
        await act(async () => {
            resolveLoad({ theme: "light", fontSize: 14 });
            await preferencesLoad.promise;
        });
        expect(screen.getByRole("button", { name: "dark" })).toBeInTheDocument();
    });

    it("does not let an older save land after a newer one", async () => {
        preferencesLoad.promise = Promise.resolve(undefined);
        preferencesLoad.saves = [];
        preferencesLoad.delays = [30, 0];
        const user = userEvent.setup();
        render(<PreferencesHarness />);
        await user.click(screen.getByRole("button", { name: "light" }));
        await user.click(screen.getByRole("button", { name: "16" }));
        await waitFor(() => expect(preferencesLoad.saves).toHaveLength(2));
        expect(preferencesLoad.saves.at(-1)).toMatchObject({ theme: "dark", fontSize: 18 });
    });
});
