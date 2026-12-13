import { lazy } from "react";
import type { ComponentType, ReactElement } from "react";
import {
    BeakerRegular,
    BookRegular,
    CalculatorRegular,
    GridRegular,
    InfoRegular,
    NotebookRegular,
    SettingsRegular,
    WrenchRegular,
} from "@fluentui/react-icons";
import { CONTENT_PAGES } from "../content/index.js";
import { SolvePage } from "./pages/SolvePage.js";

const GraphPage = lazy(() =>
    import("./pages/GraphPage.js").then((module) => ({ default: module.GraphPage })),
);
const PracticePage = lazy(() =>
    import("./pages/PracticePage.js").then((module) => ({ default: module.PracticePage })),
);
const ToolsPage = lazy(() =>
    import("./pages/ToolsPage.js").then((module) => ({ default: module.ToolsPage })),
);
const FormulasPage = lazy(() =>
    import("./pages/FormulasPage.js").then((module) => ({ default: module.FormulasPage })),
);
const ContentPage = lazy(() =>
    import("./pages/ContentPage.js").then((module) => ({ default: module.ContentPage })),
);
const SciencePage = lazy(() =>
    import("./pages/SciencePage.js").then((module) => ({ default: module.SciencePage })),
);
const NotebookPage = lazy(() =>
    import("./pages/NotebookPage.js").then((module) => ({ default: module.NotebookPage })),
);
const GuidePage = lazy(() =>
    import("./pages/GuidePage.js").then((module) => ({ default: module.GuidePage })),
);
const SettingsPage = lazy(() =>
    import("./pages/SettingsPage.js").then((module) => ({ default: module.SettingsPage })),
);
const AboutPage = lazy(() =>
    import("./pages/AboutPage.js").then((module) => ({ default: module.AboutPage })),
);

export interface AppRoute {
    path: string;
    title: string;
    icon: ReactElement;
    Component: ComponentType;
    /** Content pages are reachable but never listed in navigation. */
    nav?: boolean;
    /** Primary routes are the mobile tabs; secondary ones live behind "More". */
    group?: "primary" | "secondary";
}

export const ROUTES: AppRoute[] = [
    { path: "/solve", title: "Solve", icon: <CalculatorRegular />, Component: SolvePage },
    { path: "/graph", title: "Graph", icon: <GridRegular />, Component: GraphPage },
    { path: "/practice", title: "Practice", icon: <BookRegular />, Component: PracticePage },
    { path: "/formulas", title: "Formulas", icon: <BookRegular />, Component: FormulasPage },
    { path: "/tools", title: "Tools", icon: <WrenchRegular />, Component: ToolsPage },
    {
        path: "/science",
        title: "Science",
        icon: <BeakerRegular />,
        Component: SciencePage,
        group: "secondary",
    },
    {
        path: "/notebook",
        title: "Notebook",
        icon: <NotebookRegular />,
        Component: NotebookPage,
        group: "secondary",
    },
    {
        path: "/guide",
        title: "Guide",
        icon: <BookRegular />,
        Component: GuidePage,
        group: "secondary",
    },
    {
        path: "/settings",
        title: "Settings",
        icon: <SettingsRegular />,
        Component: SettingsPage,
        group: "secondary",
    },
    {
        path: "/about",
        title: "About",
        icon: <InfoRegular />,
        Component: AboutPage,
        group: "secondary",
    },
    ...CONTENT_PAGES.map((page) => ({
        path: `/${page.slug}`,
        title: page.h1,
        icon: <BookRegular />,
        nav: false,
        Component: () => <ContentPage page={page} />,
    })),
];

export const NAV_ROUTES = ROUTES.filter((route) => route.nav !== false);

export function splitRoutes(routes: AppRoute[]): {
    primary: AppRoute[];
    secondary: AppRoute[];
} {
    return {
        primary: routes.filter((route) => route.group !== "secondary"),
        secondary: routes.filter((route) => route.group === "secondary"),
    };
}
