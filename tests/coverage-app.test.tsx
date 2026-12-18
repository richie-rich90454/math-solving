import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../src/ui/app/App.js";
import { resetWorkspace } from "../src/session/workspace.js";

// The PWA virtual module is supplied by the Vite plugin, which jsdom tests do not run.
const sw = vi.hoisted(() => ({
    options: null as { onNeedRefresh?: () => void } | null,
    update: vi.fn((): Promise<void> => Promise.resolve()),
}));

vi.mock("virtual:pwa-register", () => ({
    registerSW: (options: { onNeedRefresh?: () => void }) => {
        sw.options = options;
        return sw.update;
    },
}));

// A lightweight stub for every lazily loaded page keeps App tests fast; Solve,
// Settings and Content stay real where App's own behavior needs them.
vi.mock("../src/ui/pages/GraphPage.js", () => ({ GraphPage: () => null }));
vi.mock("../src/ui/pages/PracticePage.js", () => ({ PracticePage: () => null }));
vi.mock("../src/ui/pages/ToolsPage.js", () => ({ ToolsPage: () => null }));
vi.mock("../src/ui/pages/FormulasPage.js", () => ({ FormulasPage: () => null }));
vi.mock("../src/ui/pages/SciencePage.js", () => ({ SciencePage: () => null }));
vi.mock("../src/ui/pages/NotebookPage.js", () => ({ NotebookPage: () => null }));
vi.mock("../src/ui/pages/GuidePage.js", () => ({ GuidePage: () => null }));
vi.mock("../src/ui/pages/AboutPage.js", () => ({ AboutPage: () => null }));
vi.mock("../src/ui/pages/ContentPage.js", () => ({ ContentPage: () => null }));

const preferences = vi.hoisted(() => ({
    record: undefined as { theme: string; fontSize: number } | undefined,
    saved: [] as { id: string; theme: string; fontSize: number }[],
}));

vi.mock("../src/storage/appDb.js", () => ({
    getAppDb: () => ({
        async get() {
            return preferences.record;
        },
        async put(_store: string, value: { id: string; theme: string; fontSize: number }) {
            preferences.saved.push(value);
        },
    }),
}));

if (!("ResizeObserver" in globalThis)) {
    globalThis.ResizeObserver = class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
    } as unknown as typeof ResizeObserver;
}

type ChangeListener = (event: MediaQueryListEvent) => void;

const mediaLists = new Map<string, { matches: boolean; listeners: Set<ChangeListener> }>();

function setMedia(query: string, matches: boolean): void {
    const entry = mediaLists.get(query) ?? { matches, listeners: new Set<ChangeListener>() };
    entry.matches = matches;
    mediaLists.set(query, entry);
    for (const listener of entry.listeners) {
        listener({ matches, media: query } as MediaQueryListEvent);
    }
}

function installMatchMedia(defaultMatches = false): void {
    window.matchMedia = vi.fn((query: string) => {
        const entry = mediaLists.get(query) ?? {
            matches: defaultMatches,
            listeners: new Set<ChangeListener>(),
        };
        mediaLists.set(query, entry);
        return {
            get matches() {
                return entry.matches;
            },
            media: query,
            onchange: null,
            addEventListener: (_type: string, listener: ChangeListener) =>
                entry.listeners.add(listener),
            removeEventListener: (_type: string, listener: ChangeListener) =>
                entry.listeners.delete(listener),
            addListener: (listener: ChangeListener) => entry.listeners.add(listener),
            removeListener: (listener: ChangeListener) => entry.listeners.delete(listener),
            dispatchEvent: () => false,
        } as unknown as MediaQueryList;
    }) as unknown as typeof window.matchMedia;
}

beforeEach(() => {
    mediaLists.clear();
    installMatchMedia();
    preferences.record = undefined;
    preferences.saved = [];
    localStorage.clear();
    sessionStorage.clear();
    resetWorkspace();
    document.title = "";
    document.head
        .querySelectorAll('meta, link[rel="canonical"], link[rel="alternate"]')
        .forEach((element) => element.remove());
    window.history.replaceState(null, "", "/");
});

afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    resetWorkspace();
    document.title = "";
    window.history.replaceState(null, "", "/");
    // @ts-expect-error - drop a per-test navigator override.
    delete navigator.languages;
});

describe("App routing and metadata", () => {
    it("renders the default solve route with its metadata", async () => {
        render(<App />);
        expect(await screen.findByRole("heading", { name: "Solve" })).toBeInTheDocument();
        await waitFor(() => expect(document.title).toBe("Math Solver with Steps - Kalveriel"));
    });

    it("falls back to the first route for an unknown path", async () => {
        window.history.replaceState(null, "", "/does-not-exist");
        render(<App />);
        expect(await screen.findByRole("heading", { name: "Solve" })).toBeInTheDocument();
    });

    it("sets metadata for every route, including /settings", async () => {
        window.history.replaceState(null, "", "/settings");
        render(<App />);
        expect(
            await screen.findByRole("heading", { name: "Settings" }, { timeout: 15000 }),
        ).toBeInTheDocument();
        await waitFor(() => expect(document.title).toBe("Settings - Kalveriel"));
        expect(document.head.querySelector('meta[name="description"]')).not.toBeNull();
        expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toMatch(
            /\/settings$/,
        );
    });

    it("leaves metadata to content pages", async () => {
        document.title = "sentinel";
        window.history.replaceState(null, "", "/quadratic-solver");
        render(<App />);
        expect(screen.getByRole("main")).toBeInTheDocument();
        // The app-level hook is disabled on content routes; the page owns its tags.
        expect(document.title).toBe("sentinel");
    });

    it("keeps the locale prefix from the URL and prefers it over storage", async () => {
        localStorage.setItem("kalveriel-locale", "fr");
        window.history.replaceState(null, "", "/de/solve");
        render(<App />);
        await waitFor(() => expect(document.documentElement.lang).toBe("de"));
        expect(window.location.pathname).toBe("/de/solve");
    });

    it("moves to the stored locale's prefix", async () => {
        localStorage.setItem("kalveriel-locale", "fr");
        render(<App />);
        await waitFor(() => expect(window.location.pathname).toBe("/fr/solve"));
    });

    it("detects the browser language when nothing else is set", async () => {
        Object.defineProperty(navigator, "languages", {
            configurable: true,
            value: ["es-ES", "en-US"],
        });
        render(<App />);
        await waitFor(() => expect(window.location.pathname).toBe("/es/solve"));
    });

    it("follows back/forward navigation", async () => {
        render(<App />);
        await screen.findByRole("heading", { name: "Solve" });

        window.history.replaceState(null, "", "/graph");
        act(() => window.dispatchEvent(new PopStateEvent("popstate")));
        await waitFor(() => expect(document.title).toBe("Graphing Calculator - Kalveriel"));
    });

    it("pushes a locale change and follows a pop back", async () => {
        const user = userEvent.setup();
        window.history.replaceState(null, "", "/settings");
        render(<App />);
        await screen.findByRole("heading", { name: "Settings" });

        await user.click(screen.getByLabelText("Language"));
        await user.click(await screen.findByRole("option", { name: "Deutsch" }));
        await waitFor(() => expect(window.location.pathname).toBe("/de/settings"));

        window.history.replaceState(null, "", "/settings");
        act(() => window.dispatchEvent(new PopStateEvent("popstate")));
        await waitFor(() => expect(document.documentElement.lang).toBe("en"));
    });
});

describe("App navigation and palette", () => {
    it("switches pages through the tab bar", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("link", { name: "Tools" }));
        await waitFor(() => expect(window.location.pathname).toBe("/tools"));
        await waitFor(() => expect(document.title).toBe("Math Tools - Kalveriel"));
    });

    it("opens and closes the palette with ctrl+k and meta+k", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.keyboard("{Control>}k{/Control}");
        expect(await screen.findByPlaceholderText("Jump to a page")).toBeInTheDocument();
        await user.keyboard("{Control>}k{/Control}");
        await waitFor(() =>
            expect(screen.queryByPlaceholderText("Jump to a page")).not.toBeInTheDocument(),
        );

        fireEvent.keyDown(window, { key: "k", metaKey: true });
        expect(await screen.findByPlaceholderText("Jump to a page")).toBeInTheDocument();
        fireEvent.keyDown(window, { key: "x", ctrlKey: true });
        fireEvent.keyDown(window, { key: "k" });
        expect(screen.getByPlaceholderText("Jump to a page")).toBeInTheDocument();
    });

    it("does not rewrite the URL when navigating to the current page", async () => {
        const user = userEvent.setup();
        window.history.replaceState(null, "", "/solve");
        render(<App />);
        await screen.findByRole("heading", { name: "Solve" });

        await user.keyboard("{Control>}k{/Control}");
        const input = await screen.findByPlaceholderText("Jump to a page");
        await user.type(input, "Solve");
        await user.keyboard("{Enter}");

        await waitFor(() =>
            expect(screen.queryByPlaceholderText("Jump to a page")).not.toBeInTheDocument(),
        );
        expect(window.location.pathname).toBe("/solve");
    });
});

describe("App theme, text size and update", () => {
    it("scales the theme for small and large text", async () => {
        const user = userEvent.setup();
        render(<App />);
        await screen.findByRole("heading", { name: "Solve" });

        await user.click(screen.getByRole("button", { name: "Text size" }));
        await user.click(await screen.findByRole("menuitem", { name: "Small" }));
        expect(localStorage.getItem("kalveriel-font-size")).toBe("14");

        await user.click(screen.getByRole("button", { name: "Text size" }));
        await user.click(await screen.findByRole("menuitem", { name: "Large" }));
        expect(localStorage.getItem("kalveriel-font-size")).toBe("18");
    });

    it("toggles the theme", async () => {
        const user = userEvent.setup();
        render(<App />);
        await user.click(screen.getByRole("button", { name: "Toggle theme" }));
        expect(document.documentElement.dataset.theme).toBe("dark");
        await user.click(screen.getByRole("button", { name: "Toggle theme" }));
        expect(document.documentElement.dataset.theme).toBe("light");
    });

    it("offers and applies a service worker update", async () => {
        const user = userEvent.setup();
        render(<App />);
        await screen.findByRole("heading", { name: "Solve" });

        act(() => sw.options?.onNeedRefresh?.());
        expect(await screen.findByText("A new version is available.")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Update" }));
        expect(sw.update).toHaveBeenCalledWith(true);
        await waitFor(() =>
            expect(screen.queryByText("A new version is available.")).not.toBeInTheDocument(),
        );
    });
});

describe("App split view", () => {
    it("offers the split toggle only on the solve route on wide screens", async () => {
        const user = userEvent.setup();
        setMedia("(min-width: 1200px)", true);
        setMedia("(min-width: 900px)", true);
        render(<App />);
        await screen.findByRole("heading", { name: "Solve" });

        await user.click(screen.getByRole("button", { name: "Split view" }));
        await waitFor(() =>
            expect(document.querySelectorAll(".workspace-split__pane")).toHaveLength(2),
        );
        await user.click(screen.getByRole("button", { name: "Split view" }));
        await waitFor(() => expect(document.querySelector(".workspace-split")).toBeNull());
    });

    it("hides the toggle on other routes", async () => {
        window.history.replaceState(null, "", "/settings");
        setMedia("(min-width: 1200px)", true);
        setMedia("(min-width: 900px)", true);
        render(<App />);
        await screen.findByRole("heading", { name: "Settings" });
        expect(screen.queryByRole("button", { name: "Split view" })).not.toBeInTheDocument();
    });

    it("reacts to a screen becoming wide", async () => {
        render(<App />);
        await screen.findByRole("heading", { name: "Solve" });
        expect(screen.queryByRole("button", { name: "Split view" })).not.toBeInTheDocument();

        act(() => setMedia("(min-width: 1200px)", true));
        expect(await screen.findByRole("button", { name: "Split view" })).toBeInTheDocument();
    });

    it("renders when matchMedia is unavailable", async () => {
        // @ts-expect-error - deliberately removing the jsdom polyfill.
        delete window.matchMedia;
        render(<App />);
        expect(await screen.findByRole("heading", { name: "Solve" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Split view" })).not.toBeInTheDocument();
    });
});

describe("App global error reporting", () => {
    it("reports uncaught errors and rejections as toasts", async () => {
        render(<App />);
        await screen.findByRole("heading", { name: "Solve" });

        fireEvent(window, new ErrorEvent("error", { message: "boom" }));
        expect(await screen.findByText("Unexpected error")).toBeInTheDocument();
        expect(screen.getByText("boom")).toBeInTheDocument();

        const rejection = new Event("unhandledrejection") as Event & { reason?: unknown };
        rejection.reason = new Error("nope");
        fireEvent(window, rejection);
        expect(await screen.findByText("Error: nope")).toBeInTheDocument();
    });

    it("ignores resize observer loop notifications", async () => {
        render(<App />);
        await screen.findByRole("heading", { name: "Solve" });

        fireEvent(
            window,
            new ErrorEvent("error", {
                message: "ResizeObserver loop completed with undelivered notifications.",
            }),
        );
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(screen.queryByText("Unexpected error")).not.toBeInTheDocument();
    });
});
