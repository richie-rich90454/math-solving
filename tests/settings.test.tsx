import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DATA_CLEARED_EVENT, SettingsDialog } from "../src/ui/components/SettingsDialog.js";
import { SettingsPage } from "../src/ui/pages/SettingsPage.js";
import { ThemeControls } from "../src/ui/layout/ThemeControls.js";
import { usePreferences, resetPreferences } from "../src/ui/hooks/usePreferences.js";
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
            // The in-memory reset must not write the cleared values back.
            expect(onFontSize).not.toHaveBeenCalled();
            expect(onToggleTheme).not.toHaveBeenCalled();
            expect(document.documentElement.dataset.theme).toBe("light");
            expect(localStorage.getItem("kalveriel-locale")).toBe("en");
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

    it("toggles the theme both ways", async () => {
        const user = userEvent.setup();
        renderWithI18n(<SettingsPage />);
        const toggle = screen.getByRole("switch", { name: "Dark theme" });
        await user.click(toggle);
        expect(toggle).toBeChecked();
        await user.click(toggle);
        expect(toggle).not.toBeChecked();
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
    beforeEach(() => {
        resetPreferences(true);
    });

    it("shares one state between independent hook instances", () => {
        preferencesLoad.promise = Promise.resolve(undefined);
        render(
            <>
                <PreferencesHarness />
                <PreferencesHarness />
            </>,
        );
        fireEvent.click(screen.getAllByRole("button", { name: "light" })[0]!);
        expect(screen.getAllByRole("button", { name: "dark" })).toHaveLength(2);
        fireEvent.click(screen.getAllByRole("button", { name: "16" })[0]!);
        expect(screen.getAllByRole("button", { name: "18" })).toHaveLength(2);
    });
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

describe("Settings content - data management", () => {
    it("imports a snapshot and restores the saved localStorage", async () => {
        const db = new MemoryBackend();
        await db.put("history", { id: "h1", expression: "1+1", resultLatex: "2", createdAt: 1 });
        renderWithI18n(<SettingsPage db={db} />);

        const snapshot = {
            version: 1,
            exportedAt: 1,
            history: [{ id: "h2", expression: "2+2", resultLatex: "4", createdAt: 2 }],
            sessions: [],
            preferences: [],
            localStorage: [["kalveriel-locale", "de"], ["only-one"], [1, 2], ["k", 5], "nope"],
        };
        const file = new File([JSON.stringify(snapshot)], "snapshot.json", {
            type: "application/json",
        });
        fireEvent.change(screen.getByLabelText("Snapshot file"), { target: { files: [file] } });

        expect(await screen.findByRole("status")).toHaveTextContent(
            "Imported 1 new and 0 updated records.",
        );
        expect(await db.get("history", "h2")).toBeDefined();
        expect(localStorage.getItem("kalveriel-locale")).toBe("de");
        expect(localStorage.getItem("k")).toBeNull();
    });

    it("imports a snapshot without a localStorage section", async () => {
        const db = new MemoryBackend();
        renderWithI18n(<SettingsPage db={db} />);
        const snapshot = { history: [], sessions: [], preferences: [] };
        const file = new File([JSON.stringify(snapshot)], "snapshot.json", {
            type: "application/json",
        });
        fireEvent.change(screen.getByLabelText("Snapshot file"), { target: { files: [file] } });
        expect(await screen.findByRole("status")).toHaveTextContent("Imported 0 new");
    });

    it("ignores a localStorage section that is not a list", async () => {
        const db = new MemoryBackend();
        renderWithI18n(<SettingsPage db={db} />);
        const snapshot = { history: [], sessions: [], preferences: [], localStorage: "nope" };
        const file = new File([JSON.stringify(snapshot)], "snapshot.json", {
            type: "application/json",
        });
        fireEvent.change(screen.getByLabelText("Snapshot file"), { target: { files: [file] } });
        expect(await screen.findByRole("status")).toHaveTextContent("Imported 0 new");
    });

    it("reports a failed import from the database", async () => {
        class FailingBackend extends MemoryBackend {
            override async put<T>(store: string, value: T & { id: string }): Promise<void> {
                void store;
                void value;
                throw new Error("Disk full");
            }
        }
        renderWithI18n(<SettingsPage db={new FailingBackend()} />);
        const snapshot = {
            history: [{ id: "h1", expression: "1", resultLatex: "1", createdAt: 1 }],
        };
        const file = new File([JSON.stringify(snapshot)], "snapshot.json", {
            type: "application/json",
        });
        fireEvent.change(screen.getByLabelText("Snapshot file"), { target: { files: [file] } });
        expect(await screen.findByRole("alert")).toHaveTextContent("Disk full");
    });

    it("reports an export failure", async () => {
        class FailingBackend extends MemoryBackend {
            override async getAll<T>(): Promise<T[]> {
                throw new Error("Read failed");
            }
        }
        const user = userEvent.setup();
        renderWithI18n(<SettingsPage db={new FailingBackend()} />);
        await user.click(screen.getByRole("button", { name: "Export snapshot" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("Read failed");
    });

    it("reports a non-Error export failure", async () => {
        class FailingBackend extends MemoryBackend {
            override async getAll<T>(): Promise<T[]> {
                throw "boom";
            }
        }
        const user = userEvent.setup();
        renderWithI18n(<SettingsPage db={new FailingBackend()} />);
        await user.click(screen.getByRole("button", { name: "Export snapshot" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong.");
    });

    it("does nothing when the file input reports no file", () => {
        renderWithI18n(<SettingsPage db={new MemoryBackend()} />);
        fireEvent.change(screen.getByLabelText("Snapshot file"), { target: { files: [] } });
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("opens the file picker from the import button", async () => {
        const user = userEvent.setup();
        const click = vi.spyOn(HTMLInputElement.prototype, "click").mockImplementation(() => {});
        renderWithI18n(<SettingsPage db={new MemoryBackend()} />);
        await user.click(screen.getByRole("button", { name: "Import snapshot" }));
        expect(click).toHaveBeenCalled();
    });

    it("exports even when localStorage cannot be read", async () => {
        const user = userEvent.setup();
        const original = Object.entries;
        const spy = vi.spyOn(Object, "entries").mockImplementation((object: object) => {
            if (object === localStorage) throw new Error("denied");
            return original(object);
        });
        renderWithI18n(<SettingsPage db={new MemoryBackend()} />);
        await user.click(screen.getByRole("button", { name: "Export snapshot" }));
        expect(await screen.findByRole("status")).toHaveTextContent("Backup exported.");
        spy.mockRestore();
    });

    it("uses the application database when no backend is passed", async () => {
        const user = userEvent.setup();
        renderWithI18n(<SettingsPage />);
        await user.click(screen.getByRole("button", { name: "Export snapshot" }));
        expect(await screen.findByRole("alert")).toBeInTheDocument();
    });

    it("cancels the erase dialog from its button and from Escape", async () => {
        const user = userEvent.setup();
        const db = new MemoryBackend();
        await db.put("history", { id: "h1", expression: "1+1", resultLatex: "2", createdAt: 1 });
        renderWithI18n(<SettingsPage db={db} />);

        await user.click(screen.getByRole("button", { name: "Clear local data" }));
        await user.click(screen.getByRole("button", { name: "Cancel" }));
        expect(screen.queryByText("Erase all local data?")).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Clear local data" }));
        await user.keyboard("{Escape}");
        await waitFor(() =>
            expect(screen.queryByText("Erase all local data?")).not.toBeInTheDocument(),
        );
        expect(db.data.get("history")?.size).toBe(1);
    });

    it("clears localStorage, sessionStorage and every store without restoring them", async () => {
        const user = userEvent.setup();
        const db = new MemoryBackend();
        await db.put("history", { id: "h1", expression: "1+1", resultLatex: "2", createdAt: 1 });
        localStorage.setItem("kalveriel-workspace", '{"saved":true}');
        localStorage.setItem("kalveriel-theme", "dark");
        sessionStorage.setItem("kalveriel-workspace", "cards");

        const { unmount } = renderWithI18n(<SettingsPage db={db} />);
        await user.click(screen.getByRole("button", { name: "Clear local data" }));
        await user.click(screen.getByRole("button", { name: "Clear data" }));

        expect(await screen.findByText("All local data erased.")).toBeInTheDocument();
        expect(await db.getAll("history")).toEqual([]);
        expect(sessionStorage.getItem("kalveriel-workspace")).toBeNull();
        expect(localStorage.getItem("kalveriel-workspace")).toBeNull();
        expect(localStorage.getItem("kalveriel-theme")).toBeNull();
        expect(localStorage.getItem("kalveriel-font-size")).toBeNull();

        // Reload simulation: a fresh mount starts from the cleared storage.
        unmount();
        resetPreferences();
        renderWithI18n(<SettingsPage db={db} />);
        expect(screen.getByRole("radio", { name: "Medium" })).toBeChecked();
        expect(await db.getAll("history")).toEqual([]);
    });

    it("trims an oversized import to the history cap with a warning", async () => {
        const db = new MemoryBackend();
        renderWithI18n(<SettingsPage db={db} />);
        const history = Array.from({ length: 60 }, (_, i) => ({
            id: `h${i}`,
            expression: "1+1",
            resultLatex: "2",
            createdAt: i,
        }));
        const file = new File([JSON.stringify({ history })], "big.json", {
            type: "application/json",
        });
        fireEvent.change(screen.getByLabelText("Snapshot file"), { target: { files: [file] } });

        const status = await screen.findByRole("status");
        expect(status).toHaveTextContent("trimmed to the newest 50");
        const stored = await db.getAll<{ id: string }>("history");
        expect(stored).toHaveLength(50);
        expect(stored.map((entry) => entry.id)).not.toContain("h0");
    });

    it("restores only known localStorage keys and applies them to the live app", async () => {
        const onToggleTheme = vi.fn();
        const onFontSize = vi.fn();
        renderWithI18n(
            <SettingsDialog
                open
                onClose={vi.fn()}
                theme="light"
                onToggleTheme={onToggleTheme}
                fontSize={16}
                onFontSize={onFontSize}
                db={new MemoryBackend()}
            />,
        );
        const snapshot = {
            history: [],
            sessions: [],
            preferences: [],
            localStorage: [
                ["kalveriel-theme", "dark"],
                ["kalveriel-font-size", "18"],
                ["kalveriel-locale", "de"],
                ["evil", "ignored"],
            ],
        };
        const file = new File([JSON.stringify(snapshot)], "snapshot.json", {
            type: "application/json",
        });
        fireEvent.change(screen.getByLabelText("Snapshot file"), { target: { files: [file] } });

        await screen.findByRole("status");
        expect(localStorage.getItem("evil")).toBeNull();
        expect(onToggleTheme).toHaveBeenCalledTimes(1);
        expect(onFontSize).toHaveBeenCalledWith(18);
        await waitFor(() => expect(document.documentElement.lang).toBe("de"));
    });

    it("restores legacy keys and ignores values that already match", async () => {
        const onToggleTheme = vi.fn();
        const onFontSize = vi.fn();
        renderWithI18n(
            <SettingsDialog
                open
                onClose={vi.fn()}
                theme="light"
                onToggleTheme={onToggleTheme}
                fontSize={16}
                onFontSize={onFontSize}
                db={new MemoryBackend()}
            />,
        );
        const snapshot = {
            history: [],
            sessions: [],
            preferences: [],
            localStorage: [
                ["openmathsolver-theme", "dark"],
                ["openmathsolver-font-size", "18"],
            ],
        };
        const file = new File([JSON.stringify(snapshot)], "snapshot.json", {
            type: "application/json",
        });
        fireEvent.change(screen.getByLabelText("Snapshot file"), { target: { files: [file] } });

        await screen.findByRole("status");
        expect(onToggleTheme).toHaveBeenCalledTimes(1);
        expect(onFontSize).toHaveBeenCalledWith(18);

        const same = {
            history: [],
            sessions: [],
            preferences: [],
            localStorage: [
                ["kalveriel-theme", "light"],
                ["kalveriel-font-size", "16"],
                ["kalveriel-locale", "en"],
            ],
        };
        const sameFile = new File([JSON.stringify(same)], "same.json", {
            type: "application/json",
        });
        fireEvent.change(screen.getByLabelText("Snapshot file"), {
            target: { files: [sameFile] },
        });
        await waitFor(() => expect(screen.getAllByRole("status")).toHaveLength(1));
        expect(onToggleTheme).toHaveBeenCalledTimes(1);
        expect(onFontSize).toHaveBeenCalledTimes(1);
    });

    it("ignores unknown restored values", async () => {
        const onToggleTheme = vi.fn();
        const onFontSize = vi.fn();
        renderWithI18n(
            <SettingsDialog
                open
                onClose={vi.fn()}
                theme="light"
                onToggleTheme={onToggleTheme}
                fontSize={16}
                onFontSize={onFontSize}
                db={new MemoryBackend()}
            />,
        );
        const snapshot = {
            history: [],
            sessions: [],
            preferences: [],
            localStorage: [
                ["kalveriel-theme", "sepia"],
                ["kalveriel-font-size", "huge"],
                ["kalveriel-locale", "nope"],
            ],
        };
        const file = new File([JSON.stringify(snapshot)], "snapshot.json", {
            type: "application/json",
        });
        fireEvent.change(screen.getByLabelText("Snapshot file"), { target: { files: [file] } });

        await screen.findByRole("status");
        expect(onToggleTheme).not.toHaveBeenCalled();
        expect(onFontSize).not.toHaveBeenCalled();
    });

    it("keeps importing when localStorage rejects a restored key", async () => {
        renderWithI18n(<SettingsPage db={new MemoryBackend()} />);
        const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("blocked");
        });
        try {
            const snapshot = {
                history: [],
                sessions: [],
                preferences: [],
                localStorage: [["kalveriel-theme", "dark"]],
            };
            const file = new File([JSON.stringify(snapshot)], "snapshot.json", {
                type: "application/json",
            });
            fireEvent.change(screen.getByLabelText("Snapshot file"), {
                target: { files: [file] },
            });
            expect(await screen.findByRole("status")).toHaveTextContent("Imported 0 new");
        } finally {
            setItem.mockRestore();
        }
    });
});
