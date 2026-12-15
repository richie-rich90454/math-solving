import {
    Button,
    Menu,
    MenuItem,
    MenuList,
    MenuPopover,
    MenuTrigger,
    Tab,
    TabList,
} from "@fluentui/react-components";
import { MoreHorizontalRegular } from "@fluentui/react-icons";
import { useI18n } from "../../i18n/I18nProvider.js";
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
    const { primary, secondary } = splitRoutes(routes);
    const secondaryActive = secondary.some((route) => route.path === path);
    const label = (route: AppRoute): string => (route.titleKey ? t(route.titleKey) : route.title);

    return (
        <nav className="bottom-tabs" aria-label={t("shell.nav.primary")}>
            <TabList
                className="bottom-tabs__list"
                selectedValue={path}
                onTabSelect={(_, data) => onNavigate(String(data.value))}
            >
                {primary.map((route) => (
                    <Tab
                        key={route.path}
                        value={route.path}
                        icon={route.icon}
                        className="bottom-tabs__tab"
                    >
                        {label(route)}
                    </Tab>
                ))}
            </TabList>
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
