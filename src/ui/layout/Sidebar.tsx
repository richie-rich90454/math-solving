import { Divider, Link } from "@fluentui/react-components";
import { useI18n } from "../../i18n/I18nProvider.js";
import { useLocalizedHref } from "../../i18n/useLocalizedHref.js";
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
    const href = useLocalizedHref();
    const { primary, secondary } = splitRoutes(routes);
    const label = (route: AppRoute): string => (route.titleKey ? t(route.titleKey) : route.title);
    const nav = (items: AppRoute[], ariaLabel: string): React.ReactElement => (
        <nav className="sidebar__nav" aria-label={ariaLabel}>
            {items.map((route) => (
                <Link
                    key={route.path}
                    href={href(route.path)}
                    appearance="subtle"
                    className="sidebar__tab"
                    style={{ display: "flex", width: "100%" }}
                    aria-current={route.path === path ? "page" : undefined}
                    onClick={(event) => {
                        event.preventDefault();
                        onNavigate(route.path);
                    }}
                >
                    {route.icon}
                    {label(route)}
                </Link>
            ))}
        </nav>
    );

    return (
        <aside className="sidebar">
            <div className="sidebar__brand">
                <BrandMark />
            </div>
            {nav(primary, t("shell.nav.primary"))}
            {secondary.length ? (
                <>
                    <Divider />
                    {nav(secondary, t("shell.nav.secondary"))}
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
