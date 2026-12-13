import { Tab, TabList } from "@fluentui/react-components";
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
    const { primary, secondary } = splitRoutes(routes);

    return (
        <aside className="sidebar">
            <div className="sidebar__brand">
                <BrandMark />
            </div>
            <TabList
                vertical
                className="sidebar__nav"
                selectedValue={path}
                onTabSelect={(_, data) => onNavigate(String(data.value))}
            >
                {primary.map((route) => (
                    <Tab key={route.path} value={route.path} icon={route.icon}>
                        {route.title}
                    </Tab>
                ))}
            </TabList>
            {secondary.length ? (
                <>
                    <div className="sidebar__divider" role="separator" />
                    <TabList
                        vertical
                        className="sidebar__nav"
                        selectedValue={path}
                        onTabSelect={(_, data) => onNavigate(String(data.value))}
                    >
                        {secondary.map((route) => (
                            <Tab key={route.path} value={route.path} icon={route.icon}>
                                {route.title}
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
