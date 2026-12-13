import { useEffect } from "react";
import { FluentProvider } from "@fluentui/react-components";
import { AppShell } from "../layout/AppShell.js";
import { ROUTES } from "../routes.js";
import { StateMessage } from "../components/StateMessage.js";
import { Suspense } from "react";
import { useHashRoute } from "../hooks/useHashRoute.js";
import { usePreferences } from "../hooks/usePreferences.js";
import { useNotify } from "../lib/toast.js";
import { darkTheme, lightTheme } from "../theme.js";

export function App(): React.ReactElement {
    const { path, navigate } = useHashRoute();
    const { theme, fontSize, setTheme, setFontSize } = usePreferences();
    const notify = useNotify();
    const route = ROUTES.find((item) => item.path === path) ?? ROUTES[0]!;
    const Page = route.Component;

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
            theme={theme === "dark" ? darkTheme : lightTheme}
            style={{ height: "100%", backgroundColor: "var(--colorNeutralBackground2)" }}
        >
            <AppShell
                routes={ROUTES}
                path={route.path}
                onNavigate={navigate}
                theme={theme}
                onToggleTheme={() => setTheme(theme === "light" ? "dark" : "light")}
                fontSize={fontSize}
                onFontSize={setFontSize}
            >
                <Suspense
                    fallback={
                        <div className="page">
                            <StateMessage kind="loading" title="Loading" />
                        </div>
                    }
                >
                    <Page />
                </Suspense>
            </AppShell>
        </FluentProvider>
    );
}
