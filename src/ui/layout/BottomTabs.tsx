import { Tab, TabList } from "@fluentui/react-components";
import type { AppRoute } from "../routes.js";

export function BottomTabs({
    routes,
    path,
    onNavigate,
}: {
    routes: AppRoute[];
    path: string;
    onNavigate: (path: string) => void;
}): React.ReactElement {
    return (
        <nav className="bottom-tabs" aria-label="Primary">
            <TabList
                className="bottom-tabs__list"
                selectedValue={path}
                onTabSelect={(_, data) => onNavigate(String(data.value))}
            >
                {routes.map((route) => (
                    <Tab key={route.path} value={route.path} icon={route.icon}>
                        {route.title}
                    </Tab>
                ))}
            </TabList>
        </nav>
    );
}
