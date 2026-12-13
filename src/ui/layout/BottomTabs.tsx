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
    const { primary, secondary } = splitRoutes(routes);
    const secondaryActive = secondary.some((route) => route.path === path);

    return (
        <nav className="bottom-tabs" aria-label="Primary">
            <TabList
                className="bottom-tabs__list"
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
                <Menu>
                    <MenuTrigger disableButtonEnhancement>
                        <Button
                            className="bottom-tabs__more"
                            appearance={secondaryActive ? "primary" : "subtle"}
                            size="small"
                            icon={<MoreHorizontalRegular />}
                            aria-label="More sections"
                        >
                            More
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
                                    {route.title}
                                </MenuItem>
                            ))}
                        </MenuList>
                    </MenuPopover>
                </Menu>
            ) : null}
        </nav>
    );
}
