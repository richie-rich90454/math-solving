import { Divider, Tab, TabList } from "@fluentui/react-components";
import { useI18n } from "../../i18n/I18nProvider.js";
import { splitRoutes, type AppRoute } from "../routes.js";
import { BrandMark } from "./Brand.js";
import { ThemeControls } from "./ThemeControls.js";
import type { FontSize } from "../hooks/usePreferences.js";
import type { ThemeMode } from "../ThemeManager.js";

export function Sidebar({
    routes,
    path,
    onNavigate,
    theme,
    onToggleTheme,
    fontSize,
    onFontSize,
}: {
    routes: AppRoute[];
    path: string;
    onNavigate: (path: string) => void;
    theme: ThemeMode;
    onToggleTheme: () => void;
    fontSize: FontSize;
    onFontSize: (size: FontSize) => void;
}): React.ReactElement {
    const { t } = useI18n();
    const { primary, secondary } = splitRoutes(routes);
    const label = (route: AppRoute): string => (route.titleKey ? t(route.titleKey) : route.title);

    return (
        <aside className="sidebar">
            <div className="sidebar__brand">
                <BrandMark />
            </div>
            <TabList
                vertical
                className="sidebar__nav"
                aria-label={t("shell.nav.primary")}
                selectedValue={path}
                onTabSelect={(_, data) => onNavigate(String(data.value))}
            >
                {primary.map((route) => (
                    <Tab
                        key={route.path}
                        value={route.path}
                        icon={route.icon}
                        className="sidebar__tab"
                    >
                        {label(route)}
                    </Tab>
                ))}
            </TabList>
            {secondary.length ? (
                <>
                    <Divider />
                    <TabList
                        vertical
                        className="sidebar__nav"
                        aria-label={t("shell.nav.secondary")}
                        selectedValue={path}
                        onTabSelect={(_, data) => onNavigate(String(data.value))}
                    >
                        {secondary.map((route) => (
                            <Tab
                                key={route.path}
                                value={route.path}
                                icon={route.icon}
                                className="sidebar__tab"
                            >
                                {label(route)}
                            </Tab>
                        ))}
                    </TabList>
                </>
            ) : null}
            <div className="sidebar__footer">
                <ThemeControls
                    theme={theme}
                    onToggleTheme={onToggleTheme}
                    fontSize={fontSize}
                    onFontSize={onFontSize}
                />
            </div>
        </aside>
    );
}
