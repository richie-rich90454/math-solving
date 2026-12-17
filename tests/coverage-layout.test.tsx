import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import { useMediaQuery } from "../src/ui/hooks/useMediaQuery.js";
import { FluentProvider } from "@fluentui/react-components";
import { CalculatorRegular } from "@fluentui/react-icons";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { AppShell } from "../src/ui/layout/AppShell.js";
import { Sidebar } from "../src/ui/layout/Sidebar.js";
import { BottomTabs } from "../src/ui/layout/BottomTabs.js";
import { TopBar } from "../src/ui/layout/TopBar.js";
import { ThemeControls } from "../src/ui/layout/ThemeControls.js";
import { BrandMark } from "../src/ui/layout/Brand.js";
import { useShellT } from "../src/ui/layout/useShellT.js";
import { PageHeader } from "../src/ui/components/PageHeader.js";
import { ResultCard } from "../src/ui/components/ResultCard.js";
import { StateMessage } from "../src/ui/components/StateMessage.js";
import { StepList } from "../src/ui/components/StepList.js";
import { SettingsDialog } from "../src/ui/components/SettingsDialog.js";
import { ErrorBoundary } from "../src/ui/components/ErrorBoundary.js";
import { OfflineIndicator } from "../src/ui/components/OfflineIndicator.js";
import type { AppRoute } from "../src/ui/routes.js";

// jsdom has no ResizeObserver, which Fluent's menus, dialogs and message bars use.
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
    const entry = mediaLists.get(query) ?? { matches, listeners: new Set() };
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

const routes: AppRoute[] = [
    {
        path: "/solve",
        title: "Solve",
        titleKey: "app.nav.solve",
        icon: <CalculatorRegular />,
        Component: () => null,
    },
    {
        path: "/settings",
        title: "Settings",
        titleKey: "app.nav.settings",
        icon: <CalculatorRegular />,
        Component: () => null,
        group: "secondary",
    },
    {
        path: "/plain",
        title: "Plain",
        icon: <CalculatorRegular />,
        Component: () => null,
        group: "secondary",
    },
];

const primaryOnly: AppRoute[] = [routes[0]!];

function renderWithI18n(ui: React.ReactElement) {
    return render(<I18nProvider>{ui}</I18nProvider>);
}

beforeEach(() => {
    mediaLists.clear();
    installMatchMedia();
});

afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
});

describe("Brand and page building blocks", () => {
    it("renders the brand mark", () => {
        render(<BrandMark />);
        expect(screen.getByText("Kalveriel")).toBeInTheDocument();
        expect(document.querySelector("svg.brand__mark")).toHaveAttribute("aria-hidden", "true");
    });

    it("renders a page header with and without optional parts", () => {
        const { rerender } = render(<PageHeader title="Hello" />);
        expect(screen.getByRole("heading", { name: "Hello" })).toBeInTheDocument();

        rerender(<PageHeader title="Hello" subtitle="World" actions={<button>Act</button>} />);
        expect(screen.getByText("World")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Act" })).toBeInTheDocument();
    });

    it("renders a result card with and without actions", () => {
        const { rerender } = render(
            <ResultCard label="Answer">
                <p>body</p>
            </ResultCard>,
        );
        expect(screen.getByText("Answer")).toBeInTheDocument();
        expect(screen.getByText("body")).toBeInTheDocument();

        rerender(
            <ResultCard label="Answer" actions={<button>copy</button>}>
                <p>body</p>
            </ResultCard>,
        );
        expect(screen.getByRole("button", { name: "copy" })).toBeInTheDocument();
    });

    it("renders each state message kind", () => {
        const { rerender } = render(<StateMessage kind="empty" title="Nothing here" />);
        expect(screen.getByRole("status")).toHaveTextContent("Nothing here");
        expect(screen.queryByText("Detail")).not.toBeInTheDocument();

        rerender(<StateMessage kind="loading" title="Loading" detail="Detail" />);
        expect(screen.getByRole("status")).toHaveTextContent("Detail");

        rerender(<StateMessage kind="error" title="Broken" />);
        expect(screen.getByRole("alert")).toHaveTextContent("Broken");
    });

    it("renders a step list, skipping it when empty", () => {
        const { rerender, container } = render(<StepList steps={[]} />);
        expect(container).toBeEmptyDOMElement();

        rerender(
            <StepList
                steps={[{ index: 0, description: "no title", expression: "1", latex: "" }]}
            />,
        );
        expect(screen.queryByRole("heading")).not.toBeInTheDocument();

        rerender(
            <StepList
                title="Steps"
                steps={[
                    { index: 0, description: "with latex", expression: "x", latex: "x^2" },
                    { index: 1, description: "plain", expression: "x + 1", latex: "" },
                ]}
            />,
        );
        expect(screen.getByRole("heading", { name: "Steps" })).toBeInTheDocument();
        expect(screen.getByText("with latex")).toBeInTheDocument();
        expect(screen.getByText("x + 1")).toBeInTheDocument();
    });
});

describe("useShellT", () => {
    function Label({
        messageKey = "shell.theme.toggle",
    }: {
        messageKey?: string;
    }): React.ReactElement {
        const t = useShellT();
        return <span>{t(messageKey)}</span>;
    }

    it("translates inside the provider", () => {
        renderWithI18n(<Label />);
        expect(screen.getByText("Toggle theme")).toBeInTheDocument();
    });

    it("falls back to the English catalog without a provider", () => {
        render(
            <>
                <Label />
                <Label />
                <Label messageKey="shell.does.not.exist" />
            </>,
        );
        expect(screen.getAllByText("Toggle theme")).toHaveLength(2);
        expect(screen.getByText("shell.does.not.exist")).toBeInTheDocument();
    });
});

describe("useMediaQuery", () => {
    function Probe(): React.ReactElement {
        const wide = useMediaQuery("(min-width: 900px)");
        return <span>{wide ? "wide" : "narrow"}</span>;
    }

    it("reads the query and follows change events", () => {
        setMedia("(min-width: 900px)", true);
        render(<Probe />);
        expect(screen.getByText("wide")).toBeInTheDocument();

        act(() => setMedia("(min-width: 900px)", false));
        expect(screen.getByText("narrow")).toBeInTheDocument();
    });

    it("defaults to false when matchMedia is unavailable", () => {
        // @ts-expect-error - deliberately removing the jsdom polyfill.
        delete window.matchMedia;
        render(<Probe />);
        expect(screen.getByText("narrow")).toBeInTheDocument();
    });

    it("uses the server snapshot when rendered to a string", () => {
        setMedia("(min-width: 900px)", true);
        expect(renderToString(<Probe />)).toContain("narrow");
    });
});

describe("TopBar and ThemeControls", () => {
    it("toggles the theme and changes the text size from the menu", async () => {
        const user = userEvent.setup();
        const onToggleTheme = vi.fn();
        const onFontSize = vi.fn();
        renderWithI18n(
            <TopBar
                theme="light"
                onToggleTheme={onToggleTheme}
                fontSize={16}
                onFontSize={onFontSize}
            />,
        );

        await user.click(screen.getByRole("button", { name: "Toggle theme" }));
        expect(onToggleTheme).toHaveBeenCalledTimes(1);

        await user.click(screen.getByRole("button", { name: "Text size" }));
        await user.click(await screen.findByRole("menuitem", { name: "Large" }));
        expect(onFontSize).toHaveBeenCalledWith(18);
    });

    it("shows the light-theme affordance in dark mode", () => {
        renderWithI18n(
            <ThemeControls
                theme="dark"
                onToggleTheme={vi.fn()}
                fontSize={18}
                onFontSize={vi.fn()}
            />,
        );
        expect(screen.getByRole("button", { name: "Toggle theme" })).toBeInTheDocument();
    });

    it("opens the settings dialog and closes it with Done", async () => {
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
        const dialog = await screen.findByRole("dialog");
        expect(within(dialog).getByText("Settings")).toBeInTheDocument();
        await user.click(within(dialog).getByRole("button", { name: "Done" }));
    });
});

describe("SettingsDialog", () => {
    it("closes through the dialog's open-change handler", async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        renderWithI18n(
            <SettingsDialog
                open
                onClose={onClose}
                theme="light"
                onToggleTheme={vi.fn()}
                fontSize={16}
                onFontSize={vi.fn()}
            />,
        );
        expect(await screen.findByRole("dialog")).toBeInTheDocument();
        await user.keyboard("{Escape}");
        expect(onClose).toHaveBeenCalled();
    });

    it("stays closed when open is false", () => {
        renderWithI18n(
            <SettingsDialog
                open={false}
                onClose={vi.fn()}
                theme="dark"
                onToggleTheme={vi.fn()}
                fontSize={14}
                onFontSize={vi.fn()}
            />,
        );
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
});

describe("Sidebar", () => {
    it("navigates from the primary and secondary lists", async () => {
        const user = userEvent.setup();
        const onNavigate = vi.fn();
        renderWithI18n(
            <Sidebar
                routes={routes}
                path="/solve"
                onNavigate={onNavigate}
                theme="light"
                onToggleTheme={vi.fn()}
                fontSize={16}
                onFontSize={vi.fn()}
            />,
        );
        await user.click(screen.getByRole("link", { name: "Solve" }));
        expect(onNavigate).toHaveBeenCalledWith("/solve");
        await user.click(
            within(screen.getByRole("navigation", { name: "More sections" })).getByRole("link", {
                name: "Settings",
            }),
        );
        expect(onNavigate).toHaveBeenCalledWith("/settings");
    });

    it("omits the secondary section when there are no secondary routes", () => {
        renderWithI18n(
            <Sidebar
                routes={primaryOnly}
                path="/solve"
                onNavigate={vi.fn()}
                theme="light"
                onToggleTheme={vi.fn()}
                fontSize={16}
                onFontSize={vi.fn()}
            />,
        );
        expect(screen.getAllByRole("navigation")).toHaveLength(1);
        expect(screen.queryByText("More sections")).not.toBeInTheDocument();
    });
});

describe("BottomTabs", () => {
    it("navigates from a tab and from the More menu", async () => {
        const user = userEvent.setup();
        const onNavigate = vi.fn();
        renderWithI18n(<BottomTabs routes={routes} path="/solve" onNavigate={onNavigate} />);
        await user.click(screen.getByRole("link", { name: "Solve" }));
        expect(onNavigate).toHaveBeenCalledWith("/solve");

        await user.click(screen.getByRole("button", { name: "More" }));
        await user.click(await screen.findByRole("menuitem", { name: "Settings" }));
        expect(onNavigate).toHaveBeenCalledWith("/settings");
    });

    it("highlights More while a secondary route is active", async () => {
        const user = userEvent.setup();
        const { rerender } = renderWithI18n(
            <BottomTabs routes={routes} path="/solve" onNavigate={vi.fn()} />,
        );
        const inactive = screen.getByRole("button", { name: "More" }).className;

        rerender(
            <I18nProvider>
                <BottomTabs routes={routes} path="/settings" onNavigate={vi.fn()} />
            </I18nProvider>,
        );
        const more = screen.getByRole("button", { name: "More" });
        expect(more.className).not.toBe(inactive);

        await user.click(more);
        expect(await screen.findByRole("menuitem", { name: "Settings" })).toBeInTheDocument();
    });

    it("renders without the More menu when there are no secondary routes", () => {
        renderWithI18n(<BottomTabs routes={primaryOnly} path="/solve" onNavigate={vi.fn()} />);
        expect(screen.queryByRole("button", { name: "More" })).not.toBeInTheDocument();
    });
});

describe("AppShell", () => {
    function shell(overrides: Partial<React.ComponentProps<typeof AppShell>> = {}) {
        return (
            <FluentProvider>
                <I18nProvider>
                    <AppShell
                        routes={routes}
                        path="/solve"
                        onNavigate={vi.fn()}
                        theme="light"
                        onToggleTheme={vi.fn()}
                        fontSize={16}
                        onFontSize={vi.fn()}
                        {...overrides}
                    >
                        <p>content</p>
                    </AppShell>
                </I18nProvider>
            </FluentProvider>
        );
    }

    it("uses the sidebar on wide screens", () => {
        setMedia("(min-width: 900px)", true);
        render(shell());
        expect(document.querySelector(".app-shell--wide")).not.toBeNull();
        expect(document.querySelector(".bottom-tabs")).toBeNull();
        expect(screen.getAllByRole("navigation").length).toBeGreaterThan(0);
    });

    it("uses the top bar and bottom tabs on narrow screens", () => {
        render(shell());
        expect(document.querySelector(".app-shell--wide")).toBeNull();
        expect(screen.getByRole("navigation")).toBeInTheDocument();
        expect(screen.getByRole("banner")).toBeInTheDocument();
    });

    it("focuses and scrolls the content on route changes", () => {
        const { rerender } = render(shell());
        const main = document.querySelector("main") as HTMLElement;
        const scrollTo = vi.fn();
        main.scrollTo = scrollTo;
        rerender(shell({ path: "/settings" }));
        expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
        expect(document.activeElement).toBe(main);
    });

    it("focuses the content even when the pane cannot scroll", () => {
        const { rerender } = render(shell());
        const main = document.querySelector("main") as HTMLElement;
        rerender(shell({ path: "/settings" }));
        expect(document.activeElement).toBe(main);
    });
});

describe("OfflineIndicator", () => {
    it("stays hidden while online", () => {
        const { container } = renderWithI18n(<OfflineIndicator />);
        expect(container).toBeEmptyDOMElement();
    });

    it("announces offline and back online", () => {
        vi.useFakeTimers();
        try {
            Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false });
            renderWithI18n(<OfflineIndicator />);
            expect(screen.getByRole("status")).toHaveTextContent("You are offline");

            act(() => {
                Object.defineProperty(navigator, "onLine", {
                    configurable: true,
                    get: () => true,
                });
                window.dispatchEvent(new Event("online"));
            });
            expect(screen.getByRole("status")).toHaveTextContent("Back online.");

            act(() => {
                vi.advanceTimersByTime(4000);
            });
            expect(screen.queryByRole("status")).not.toBeInTheDocument();

            act(() => {
                Object.defineProperty(navigator, "onLine", {
                    configurable: true,
                    get: () => false,
                });
                window.dispatchEvent(new Event("offline"));
            });
            expect(screen.getByRole("status")).toHaveTextContent("You are offline");
        } finally {
            vi.useRealTimers();
            Object.defineProperty(navigator, "onLine", { configurable: true, get: () => true });
        }
    });
});

describe("ErrorBoundary", () => {
    let fail = true;

    function Boom(): React.ReactElement {
        if (fail) throw new Error("boom");
        return <p>recovered</p>;
    }

    beforeEach(() => {
        fail = true;
    });

    it("catches a render error and retries", async () => {
        const user = userEvent.setup();
        const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
        renderWithI18n(
            <ErrorBoundary>
                <Boom />
            </ErrorBoundary>,
        );
        expect(screen.getByText("Something went wrong")).toBeInTheDocument();
        expect(screen.getByText("boom")).toBeInTheDocument();

        fail = false;
        await user.click(screen.getByRole("button", { name: "Try again" }));
        expect(screen.getByText("recovered")).toBeInTheDocument();
        consoleError.mockRestore();
    });

    it("shows the fallback detail for an empty error message", () => {
        const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
        function Empty(): React.ReactElement {
            throw new Error("");
        }
        render(
            <ErrorBoundary>
                <Empty />
            </ErrorBoundary>,
        );
        expect(screen.getByText("This page failed to load.")).toBeInTheDocument();
        consoleError.mockRestore();
    });

    it("offers only a reload for a failed lazy chunk", async () => {
        const user = userEvent.setup();
        const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
        const reload = vi.fn();
        const original = window.location;
        Object.defineProperty(window, "location", {
            configurable: true,
            value: { ...original, reload },
        });
        try {
            function Chunk(): React.ReactElement {
                throw new Error("Failed to fetch dynamically imported module: /assets/page.js");
            }
            render(
                <ErrorBoundary>
                    <Chunk />
                </ErrorBoundary>,
            );
            expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
            await user.click(screen.getByRole("button", { name: "Reload" }));
            expect(reload).toHaveBeenCalled();
        } finally {
            Object.defineProperty(window, "location", { configurable: true, value: original });
            consoleError.mockRestore();
        }
    });

    it("reloads the page from the fallback", async () => {
        const user = userEvent.setup();
        const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
        const reload = vi.fn();
        const original = window.location;
        Object.defineProperty(window, "location", {
            configurable: true,
            value: { ...original, reload },
        });
        try {
            render(
                <ErrorBoundary>
                    <Boom />
                </ErrorBoundary>,
            );
            await user.click(screen.getByRole("button", { name: "Reload" }));
            expect(reload).toHaveBeenCalled();
        } finally {
            Object.defineProperty(window, "location", { configurable: true, value: original });
            consoleError.mockRestore();
        }
    });
});
