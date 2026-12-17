import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { usePreferences, resetPreferences } from "../src/ui/hooks/usePreferences.js";
import { ThemeManager } from "../src/ui/ThemeManager.js";

interface Preferences {
    theme: string;
    fontSize: number;
}

const fake = vi.hoisted(() => ({
    record: undefined as Preferences | undefined,
    pending: null as null | {
        promise: Promise<Preferences | undefined>;
        resolve: (value: Preferences | undefined) => void;
        reject: (error: Error) => void;
    },
    saved: [] as { id: string; theme: string; fontSize: number }[],
    failSave: false,
}));

vi.mock("../src/storage/appDb.js", () => ({
    getAppDb: () => ({
        async get(): Promise<Preferences | undefined> {
            if (fake.pending) return fake.pending.promise;
            return fake.record;
        },
        async put(_store: string, value: { id: string; theme: string; fontSize: number }) {
            if (fake.failSave) throw new Error("quota exceeded");
            fake.saved.push(value);
        },
    }),
}));

const FONT_KEY = "kalveriel-font-size";
const LEGACY_FONT_KEY = "openmathsolver-font-size";

function Harness(): React.ReactElement {
    const { theme, fontSize, setTheme, setFontSize } = usePreferences();
    return (
        <>
            <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>{theme}</button>
            <button onClick={() => setFontSize(fontSize === 18 ? 14 : 18)}>{fontSize}</button>
        </>
    );
}

beforeEach(() => {
    fake.record = undefined;
    fake.pending = null;
    fake.saved = [];
    fake.failSave = false;
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    resetPreferences(true);
});

afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    // @ts-expect-error - remove the per-test matchMedia stub.
    delete window.matchMedia;
});

describe("usePreferences font size bootstrap", () => {
    it("renders the default snapshot on the server", () => {
        resetPreferences(true);
        expect(renderToString(<Harness />)).toContain("light");
    });

    it("reads the current key", () => {
        localStorage.setItem(FONT_KEY, "14");
        render(<Harness />);
        expect(screen.getByRole("button", { name: "14" })).toBeInTheDocument();
    });

    it("migrates the legacy key", () => {
        localStorage.setItem(LEGACY_FONT_KEY, "18");
        render(<Harness />);
        expect(screen.getByRole("button", { name: "18" })).toBeInTheDocument();
        expect(localStorage.getItem(FONT_KEY)).toBe("18");
    });

    it("ignores an unparsable value", () => {
        localStorage.setItem(FONT_KEY, "huge");
        render(<Harness />);
        expect(screen.getByRole("button", { name: "16" })).toBeInTheDocument();
    });

    it("falls back when localStorage throws", () => {
        vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
            throw new Error("storage blocked");
        });
        render(<Harness />);
        expect(screen.getByRole("button", { name: "16" })).toBeInTheDocument();
    });
});

describe("usePreferences persisted record", () => {
    it("applies a saved theme and font size", async () => {
        fake.record = { theme: "dark", fontSize: 18 };
        render(<Harness />);
        expect(await screen.findByRole("button", { name: "dark" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "18" })).toBeInTheDocument();
        expect(document.documentElement.dataset.theme).toBe("dark");
    });

    it("ignores invalid saved values", async () => {
        fake.record = { theme: "purple", fontSize: 99 };
        render(<Harness />);
        await waitFor(() => expect(fake.saved).toEqual([]));
        expect(screen.getByRole("button", { name: "light" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "16" })).toBeInTheDocument();
    });

    it("keeps a change made while the record was loading", async () => {
        let resolve!: (value: Preferences | undefined) => void;
        const promise = new Promise<Preferences | undefined>((done) => {
            resolve = done;
        });
        fake.pending = { promise, resolve, reject: () => {} };

        render(<Harness />);
        fireEvent.click(screen.getByRole("button", { name: "light" }));
        expect(screen.getByRole("button", { name: "dark" })).toBeInTheDocument();

        await act(async () => {
            resolve({ theme: "light", fontSize: 14 });
            await promise;
        });
        expect(screen.getByRole("button", { name: "dark" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "16" })).toBeInTheDocument();
    });

    it("ignores a failed load", async () => {
        let reject!: (error: Error) => void;
        const promise = new Promise<Preferences | undefined>((_, fail) => {
            reject = fail;
        });
        fake.pending = { promise, resolve: () => {}, reject };
        render(<Harness />);
        await act(async () => {
            reject(new Error("database unavailable"));
            await promise.catch(() => {});
        });
        expect(screen.getByRole("button", { name: "light" })).toBeInTheDocument();
    });

    it("ignores a load that resolves after the data was cleared", async () => {
        let resolve!: (value: Preferences | undefined) => void;
        const promise = new Promise<Preferences | undefined>((done) => {
            resolve = done;
        });
        fake.pending = { promise, resolve, reject: () => {} };
        render(<Harness />);
        act(() => resetPreferences());
        await act(async () => {
            resolve({ theme: "dark", fontSize: 18 });
            await promise;
        });
        expect(screen.getByRole("button", { name: "light" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "16" })).toBeInTheDocument();
    });
});

describe("usePreferences persistence", () => {
    it("saves theme and font size changes", async () => {
        render(<Harness />);
        fireEvent.click(screen.getByRole("button", { name: "light" }));
        await waitFor(() => expect(fake.saved).toHaveLength(1));
        expect(fake.saved[0]).toMatchObject({ theme: "dark", fontSize: 16 });

        fireEvent.click(screen.getByRole("button", { name: "16" }));
        await waitFor(() => expect(fake.saved).toHaveLength(2));
        expect(fake.saved[1]).toMatchObject({ theme: "dark", fontSize: 18 });
        expect(localStorage.getItem(FONT_KEY)).toBe("18");
    });

    it("still saves to the database when localStorage throws", async () => {
        render(<Harness />);
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("storage blocked");
        });
        fireEvent.click(screen.getByRole("button", { name: "light" }));
        await waitFor(() => expect(fake.saved).toHaveLength(1));
    });

    it("swallows a failed save", async () => {
        fake.failSave = true;
        render(<Harness />);
        fireEvent.click(screen.getByRole("button", { name: "light" }));
        await waitFor(() => expect(localStorage.getItem(FONT_KEY)).toBe("16"));
        expect(fake.saved).toHaveLength(0);
    });
});

describe("ThemeManager", () => {
    it("applies a stored theme to the document and the provider", () => {
        localStorage.setItem("kalveriel-theme", "dark");
        const provider = document.createElement("div");
        const manager = new ThemeManager();
        expect(manager.init(provider)).toBe("dark");
        expect(manager.current).toBe("dark");
        expect(document.documentElement.dataset.theme).toBe("dark");
        expect(provider.getAttribute("fill-color")).toBe("#1a1a1a");
        expect(provider.getAttribute("base-layer-luminance")).toBe("0.15");
        expect(provider.getAttribute("accent-base-color")).toBe("#00a6a6");
    });

    it("sets the light luminance on the provider", () => {
        const provider = document.createElement("div");
        new ThemeManager().init(provider);
        expect(provider.getAttribute("fill-color")).toBe("#ffffff");
        expect(provider.getAttribute("base-layer-luminance")).toBe("1");
    });

    it("reads the legacy key and toggles", () => {
        localStorage.setItem("openmathsolver-theme", "light");
        const manager = new ThemeManager();
        expect(manager.init()).toBe("light");
        expect(manager.toggle()).toBe("dark");
        expect(manager.toggle()).toBe("light");
        manager.set("dark");
        expect(manager.current).toBe("dark");
        expect(document.documentElement.dataset.theme).toBe("dark");
    });

    it("falls back to the system preference", () => {
        window.matchMedia = vi.fn(() => ({ matches: true })) as unknown as typeof window.matchMedia;
        const manager = new ThemeManager();
        expect(manager.init()).toBe("dark");
    });

    it("uses light when matchMedia is unavailable", () => {
        const manager = new ThemeManager();
        expect(manager.init()).toBe("light");
    });

    it("ignores an invalid stored value and a blocked storage", () => {
        localStorage.setItem("kalveriel-theme", "sepia");
        expect(new ThemeManager().init()).toBe("light");

        vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
            throw new Error("blocked");
        });
        expect(new ThemeManager().init()).toBe("light");
    });

    it("keeps working when saving the theme fails", () => {
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("blocked");
        });
        const manager = new ThemeManager();
        expect(manager.init()).toBe("light");
        expect(manager.toggle()).toBe("dark");
    });
});
