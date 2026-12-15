import {
    Button,
    Link,
    Menu,
    MenuItem,
    MenuList,
    MenuPopover,
    MenuTrigger,
} from "@fluentui/react-components";
import { MoreHorizontalRegular } from "@fluentui/react-icons";
import { useI18n } from "../../i18n/I18nProvider.js";
import { useLocalizedHref } from "../../i18n/useLocalizedHref.js";
import { splitRoutes, type AppRoute } from "../routes.js";

export function BottomTabs({
    routes,
    path,
    onNavigate,
}: {
    routes: AppRoute[];
    path: string;
    onNavigate: (path: string) => void;
}): React.ReactElement {
    const { t } = useI18n();
    const href = useLocalizedHref();
    const { primary, secondary } = splitRoutes(routes);
    const secondaryActive = secondary.some((route) => route.path === path);
    const label = (route: AppRoute): string => (route.titleKey ? t(route.titleKey) : route.title);

    return (
        <nav className="bottom-tabs" aria-label={t("shell.nav.primary")}>
            <div className="bottom-tabs__list">
                {primary.map((route) => (
                    <Link
                        key={route.path}
                        href={href(route.path)}
                        appearance="subtle"
                        className="bottom-tabs__tab"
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
            </div>
            {secondary.length ? (
                <Menu>
                    <MenuTrigger disableButtonEnhancement>
                        <Button
                            className="bottom-tabs__more"
                            appearance={secondaryActive ? "primary" : "subtle"}
                            size="small"
                            icon={<MoreHorizontalRegular />}
                            aria-label={t("app.nav.more")}
                        >
                            {t("app.nav.more")}
                        </Button>
                    </MenuTrigger>
                    <MenuPopover>
                        <MenuList>
                            {secondary.map((route) => (
                                <MenuItem
                                    key={route.path}
                                    icon={route.icon}
                                    onClick={() => onNavigate(route.path)}
                                >
                                    {label(route)}
                                </MenuItem>
                            ))}
                        </MenuList>
                    </MenuPopover>
                </Menu>
            ) : null}
        </nav>
    );
}
