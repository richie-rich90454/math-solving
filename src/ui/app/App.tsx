import { FluentProvider } from "@fluentui/react-components";
import { AppShell } from "../layout/AppShell.js";
import { ROUTES } from "../routes.js";
import { useHashRoute } from "../hooks/useHashRoute.js";
import { usePreferences } from "../hooks/usePreferences.js";
import { darkTheme, lightTheme } from "../theme.js";

export function App(): React.ReactElement {
    const { path, navigate } = useHashRoute();
    const { theme, fontSize, setTheme, setFontSize } = usePreferences();
    const route = ROUTES.find((item) => item.path === path) ?? ROUTES[0]!;
    const Page = route.Component;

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
                <Page />
            </AppShell>
        </FluentProvider>
    );
}
