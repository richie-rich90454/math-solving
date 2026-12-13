import { useEffect, useMemo, useState } from "react";
import {
    Button,
    FluentProvider,
    MessageBar,
    MessageBarActions,
    MessageBarBody,
    type Theme,
} from "@fluentui/react-components";
import { AppShell } from "../layout/AppShell.js";
import { NAV_ROUTES, ROUTES } from "../routes.js";
import { CommandPalette } from "../components/CommandPalette.js";
import { ErrorBoundary } from "../components/ErrorBoundary.js";
import { StateMessage } from "../components/StateMessage.js";
import { Suspense } from "react";
import { usePathRoute } from "../hooks/usePathRoute.js";
import { usePreferences } from "../hooks/usePreferences.js";
import { useServiceWorkerUpdate } from "../lib/useServiceWorkerUpdate.js";
import { useNotify } from "../lib/toast.js";
import { darkTheme, lightTheme } from "../theme.js";

function scaleTheme(base: Theme, scale: number): Theme {
    if (scale === 1) return base;
    const out: Record<string, unknown> = { ...base };
    for (const [key, value] of Object.entries(base)) {
        if (
            /^(fontSize|lineHeight)/.test(key) &&
            typeof value === "string" &&
            value.endsWith("px")
        ) {
            out[key] = `${Math.round(parseFloat(value) * scale * 100) / 100}px`;
        }
    }
    return out as unknown as Theme;
}

export function App(): React.ReactElement {
    const { path, navigate } = usePathRoute();
    const { theme, fontSize, setTheme, setFontSize } = usePreferences();
    const { updateAvailable, applyUpdate } = useServiceWorkerUpdate();
    const notify = useNotify();
    const [paletteOpen, setPaletteOpen] = useState(false);
    const route = ROUTES.find((item) => item.path === path) ?? ROUTES[0]!;
    const Page = route.Component;

    const scale = fontSize === 14 ? 0.9 : fontSize === 18 ? 1.15 : 1;
    const fluentTheme = useMemo(
        () => scaleTheme(theme === "dark" ? darkTheme : lightTheme, scale),
        [theme, scale],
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
            notify("Unexpected error", event.message, "error");
        };
        const onRejection = (event: PromiseRejectionEvent) => {
            notify("Unexpected error", String(event.reason), "error");
        };
        window.addEventListener("error", onError);
        window.addEventListener("unhandledrejection", onRejection);
        return () => {
            window.removeEventListener("error", onError);
            window.removeEventListener("unhandledrejection", onRejection);
        };
    }, [notify]);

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
                <ErrorBoundary key={route.path}>
                    <Suspense
                        fallback={
                            <div className="page">
                                <StateMessage kind="loading" title="Loading" />
                            </div>
                        }
                    >
                        <Page />
                    </Suspense>
                </ErrorBoundary>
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
                    <MessageBarBody>A new version is available.</MessageBarBody>
                    <MessageBarActions>
                        <Button appearance="primary" size="small" onClick={applyUpdate}>
                            Update
                        </Button>
                    </MessageBarActions>
                </MessageBar>
            ) : null}
            {paletteOpen ? (
                <CommandPalette
                    routes={ROUTES}
                    onClose={() => setPaletteOpen(false)}
                    onNavigate={navigate}
                />
            ) : null}
        </FluentProvider>
    );
}
