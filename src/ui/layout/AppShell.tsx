import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Toaster } from "@fluentui/react-components";
import { useShellT } from "./useShellT.js";
import { useMediaQuery } from "../hooks/useMediaQuery.js";
import { Sidebar } from "./Sidebar.js";
import { BottomTabs } from "./BottomTabs.js";
import { TopBar } from "./TopBar.js";
import { OfflineIndicator } from "../components/OfflineIndicator.js";
import { TOAST_ID } from "../lib/toast.js";
import type { AppRoute } from "../routes.js";
import type { FontSize } from "../hooks/usePreferences.js";
import type { ThemeMode } from "../ThemeManager.js";

export function AppShell({
    routes,
    path,
    onNavigate,
    theme,
    onToggleTheme,
    fontSize,
    onFontSize,
    children,
}: {
    routes: AppRoute[];
    path: string;
    onNavigate: (path: string) => void;
    theme: ThemeMode;
    onToggleTheme: () => void;
    fontSize: FontSize;
    onFontSize: (size: FontSize) => void;
    children: ReactNode;
}): React.ReactElement {
    const t = useShellT();
    const wide = useMediaQuery("(min-width: 900px)");
    const mainRef = useRef<HTMLElement>(null);
    const firstRoute = useRef(true);

    // Move focus to the content on route changes so keyboard and screen reader
    // users are not left on the previous page's controls. The content pane is
    // the scroll container, so reset it here rather than on the window.
    useEffect(() => {
        if (firstRoute.current) {
            firstRoute.current = false;
            return;
        }
        mainRef.current?.scrollTo?.({ top: 0 });
        mainRef.current?.focus();
    }, [path]);

    return (
        <div className={`app-shell ${wide ? "app-shell--wide" : ""}`}>
            <a className="skip-link" href="#main-content">
                {t("shell.a11y.skip")}
            </a>
            {wide ? (
                <Sidebar
                    routes={routes}
                    path={path}
                    onNavigate={onNavigate}
                    theme={theme}
                    onToggleTheme={onToggleTheme}
                    fontSize={fontSize}
                    onFontSize={onFontSize}
                />
            ) : (
                <TopBar
                    theme={theme}
                    onToggleTheme={onToggleTheme}
                    fontSize={fontSize}
                    onFontSize={onFontSize}
                />
            )}
            <main className="app-main" id="main-content" ref={mainRef} tabIndex={-1}>
                <OfflineIndicator />
                <div className="app-content">{children}</div>
            </main>
            {wide ? null : <BottomTabs routes={routes} path={path} onNavigate={onNavigate} />}
            <Toaster toasterId={TOAST_ID} position="bottom-end" />
        </div>
    );
}
