import {
    NavDivider,
    NavDrawer,
    NavDrawerBody,
    NavDrawerFooter,
    NavItem,
    NavSectionHeader,
} from "@fluentui/react-components";
import { useI18n } from "../../i18n/I18nProvider.js";
import { useLocalizedHref } from "../../i18n/useLocalizedHref.js";
import { splitRoutes, type AppRoute } from "../routes.js";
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
    const item = (route: AppRoute): React.ReactElement => (
        <NavItem
            key={route.path}
            value={route.path}
            href={href(route.path)}
            icon={route.icon}
            onClick={(event) => {
                event.preventDefault();
                onNavigate(route.path);
            }}
        >
            {label(route)}
        </NavItem>
    );

    return (
        <NavDrawer
            className="sidebar"
            open
            type="inline"
            density="small"
            selectedValue={path}
            aria-label={t("shell.nav.primary")}
        >
            <NavDrawerBody>
                {primary.map(item)}
                {secondary.length ? (
                    <>
                        <NavDivider />
                        <NavSectionHeader>{t("shell.nav.secondary")}</NavSectionHeader>
                    </>
                ) : null}
                {secondary.map(item)}
            </NavDrawerBody>
            <NavDrawerFooter>
                <ThemeControls
                    theme={theme}
                    onToggleTheme={onToggleTheme}
                    fontSize={fontSize}
                    onFontSize={onFontSize}
                />
            </NavDrawerFooter>
        </NavDrawer>
    );
}
