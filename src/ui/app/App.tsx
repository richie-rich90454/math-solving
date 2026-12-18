import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
    Button,
    FluentProvider,
    MessageBar,
    MessageBarActions,
    MessageBarBody,
    Spinner,
    ToggleButton,
} from "@fluentui/react-components";
import { SplitHorizontalRegular } from "@fluentui/react-icons";
import { AppShell } from "../layout/AppShell.js";
import { NAV_ROUTES, ROUTES } from "../routes.js";
import { ErrorBoundary } from "../components/ErrorBoundary.js";
import { usePathRoute } from "../hooks/usePathRoute.js";
import { normalizePath, resolveLocation } from "../hooks/usePathRoute.js";
import { usePreferences } from "../hooks/usePreferences.js";
import { useServiceWorkerUpdate } from "../lib/useServiceWorkerUpdate.js";
import { useDocumentMeta } from "../lib/useDocumentMeta.js";
import { SITE_NAME } from "../lib/structuredData.js";
import { useNotify } from "../lib/toast.js";
import { darkTheme, lightTheme, scaledTheme } from "../theme.js";
import { I18nProvider, useI18n } from "../../i18n/I18nProvider.js";
import { localePath, localePrefix } from "../../i18n/path.js";
import { detectBrowserLocale, readStoredLocale } from "../../i18n/detect.js";
import { LOCALES, htmlLang, type Locale } from "../../i18n/types.js";
import { setSplit, useWorkspace } from "../../session/workspace.js";
import "../styles/workspace.css";

const META_KEYS: Record<string, string> = {
    "/solve": "solve",
    "/graph": "graph",
    "/practice": "practice",
    "/formulas": "formulas",
    "/tools": "tools",
    "/science": "science",
    "/notebook": "notebook",
    "/guide": "guide",
    "/settings": "settings",
    "/about": "about",
};

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

// The palette is only opened on demand, so it stays out of the entry chunk.
const CommandPalette = lazy(() =>
    import("../components/CommandPalette.js").then((module) => ({
        default: module.CommandPalette,
    })),
);

const SPLIT_QUERY = "(min-width: 1200px)";

/** Wide enough for two panes; re-evaluates on resize. */
function useWideScreen(): boolean {
    const [wide, setWide] = useState(
        () =>
            typeof window !== "undefined" &&
            typeof window.matchMedia === "function" &&
            window.matchMedia(SPLIT_QUERY).matches,
    );
    useEffect(() => {
        if (typeof window.matchMedia !== "function") return;
        const query = window.matchMedia(SPLIT_QUERY);
        const onChange = () => setWide(query.matches);
        query.addEventListener("change", onChange);
        return () => query.removeEventListener("change", onChange);
    }, []);
    return wide;
}

function initialLocale(): Locale {
    // The raw pathname still contains the deployment base, so strip it first:
    // under /math-solving/ the first segment is not the locale.
    const { locale } = resolveLocation(window.location.pathname);
    if (localePrefix(normalizePath(window.location.pathname)) !== null) return locale;
    return readStoredLocale() ?? detectBrowserLocale();
}

export function App(): React.ReactElement {
    const { path, navigate } = usePathRoute();
    return (
        <I18nProvider initialLocale={initialLocale()}>
            <AppView path={path} navigate={navigate} />
        </I18nProvider>
    );
}

function AppView({
    path,
    navigate,
}: {
    path: string;
    navigate: (path: string) => void;
}): React.ReactElement {
    const { t, locale, setLocale } = useI18n();
    const { theme, fontSize, setTheme, setFontSize } = usePreferences();
    const { updateAvailable, applyUpdate } = useServiceWorkerUpdate();
    const notify = useNotify();
    const [paletteOpen, setPaletteOpen] = useState(false);
    const route = ROUTES.find((item) => item.path === path) ?? ROUTES[0]!;
    const Page = route.Component;
    const metaKey = META_KEYS[route.path];
    const alternates = useMemo(
        () =>
            LOCALES.map((item) => ({
                hreflang: htmlLang(item),
                path: localePath(item, route.path),
            })),
        [route.path],
    );
    useDocumentMeta({
        // The brand lives once here instead of being repeated in every catalog.
        title: metaKey ? `${t(`app.meta.${metaKey}.title`)} - ${SITE_NAME}` : "",
        description: metaKey ? t(`app.meta.${metaKey}.description`) : "",
        path: localePath(locale, route.path),
        enabled: Boolean(metaKey),
        alternates,
    });

    // Keep the URL and the active locale in sync: a locale change updates the
    // address bar (so the page stays shareable), and back/forward follows it.
    const firstSync = useRef(true);
    useEffect(() => {
        const prefix = localePrefix(window.location.pathname);
        if (prefix === (locale === "en" ? null : locale)) {
            firstSync.current = false;
            return;
        }
        const href = `${BASE}${localePath(locale, path)}${window.location.search}`;
        if (firstSync.current) window.history.replaceState(null, "", href);
        else window.history.pushState(null, "", href);
        firstSync.current = false;
    }, [locale, path]);
    useEffect(() => {
        firstSync.current = false;
        const onPop = () => setLocale(resolveLocation(window.location.pathname).locale);
        window.addEventListener("popstate", onPop);
        return () => window.removeEventListener("popstate", onPop);
    }, [setLocale]);

    const scale = fontSize === 14 ? 0.9 : fontSize === 18 ? 1.15 : 1;
    const fluentTheme = useMemo(
        () => scaledTheme(theme === "dark" ? darkTheme : lightTheme, scale),
        [theme, scale],
    );

    const workspace = useWorkspace();
    const wide = useWideScreen();
    const graphRoute = ROUTES.find((item) => item.path === "/graph");
    const canSplit = route.path === "/solve";
    const splitActive = workspace.split === "solve-graph" && wide;
    const Secondary = graphRoute?.Component;

    const pageBoundary = (component: React.ReactElement, key: string): React.ReactElement => (
        <ErrorBoundary key={key}>
            <Suspense
                fallback={
                    <div className="page-loading" role="status" aria-live="polite">
                        <Spinner size="large" label={t("app.loading")} />
                    </div>
                }
            >
                {component}
            </Suspense>
        </ErrorBoundary>
    );

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                setPaletteOpen((open) => !open);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    useEffect(() => {
        const onError = (event: ErrorEvent) => {
            // Chrome reports this when a ResizeObserver callback changes the
            // observed box; it is a browser-internal timing note, not a failure.
            if (event.message.startsWith("ResizeObserver loop")) return;
            notify(t("app.error.title"), event.message, "error");
        };
        const onRejection = (event: PromiseRejectionEvent) => {
            notify(t("app.error.title"), String(event.reason), "error");
        };
        window.addEventListener("error", onError);
        window.addEventListener("unhandledrejection", onRejection);
        return () => {
            window.removeEventListener("error", onError);
            window.removeEventListener("unhandledrejection", onRejection);
        };
    }, [notify, t]);

    return (
        <FluentProvider
            theme={fluentTheme}
            style={{ height: "100%", backgroundColor: "var(--colorNeutralBackground2)" }}
        >
            <AppShell
                routes={NAV_ROUTES}
                path={route.path}
                onNavigate={navigate}
                theme={theme}
                onToggleTheme={() => setTheme(theme === "light" ? "dark" : "light")}
                fontSize={fontSize}
                onFontSize={setFontSize}
            >
                {wide && canSplit ? (
                    <div className="workspace-bar">
                        <ToggleButton
                            appearance="subtle"
                            size="small"
                            icon={<SplitHorizontalRegular />}
                            checked={splitActive}
                            onClick={() => setSplit(splitActive ? "none" : "solve-graph")}
                        >
                            {t("app.split.toggle")}
                        </ToggleButton>
                    </div>
                ) : null}
                {splitActive && Secondary ? (
                    <div className="workspace-split">
                        <div className="workspace-split__pane">
                            {pageBoundary(<Page />, route.path)}
                        </div>
                        <div className="workspace-split__pane">
                            {pageBoundary(<Secondary />, "secondary-graph")}
                        </div>
                    </div>
                ) : (
                    pageBoundary(<Page />, route.path)
                )}
            </AppShell>
            {updateAvailable ? (
                <MessageBar
                    intent="info"
                    style={{
                        position: "fixed",
                        right: 16,
                        bottom: 16,
                        zIndex: 1000,
                        maxWidth: 360,
                    }}
                >
                    <MessageBarBody>{t("app.update.available")}</MessageBarBody>
                    <MessageBarActions>
                        <Button appearance="primary" size="small" onClick={applyUpdate}>
                            {t("app.update.action")}
                        </Button>
                    </MessageBarActions>
                </MessageBar>
            ) : null}
            {paletteOpen ? (
                <Suspense fallback={null}>
                    <CommandPalette
                        routes={ROUTES}
                        onClose={() => setPaletteOpen(false)}
                        onNavigate={navigate}
                    />
                </Suspense>
            ) : null}
        </FluentProvider>
    );
}
