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
    /** Message key for the localized title; the English title is the fallback. */
    titleKey?: string;
    icon: ReactElement;
    Component: ComponentType;
    /** Content pages are reachable but never listed in navigation. */
    nav?: boolean;
    /** Primary routes are the mobile tabs; secondary ones live behind "More". */
    group?: "primary" | "secondary";
}

export const ROUTES: AppRoute[] = [
    {
        path: "/solve",
        title: "Solve",
        titleKey: "app.nav.solve",
        icon: <CalculatorRegular />,
        Component: SolvePage,
    },
    {
        path: "/graph",
        title: "Graph",
        titleKey: "app.nav.graph",
        icon: <GridRegular />,
        Component: GraphPage,
    },
    {
        path: "/practice",
        title: "Practice",
        titleKey: "app.nav.practice",
        icon: <BookRegular />,
        Component: PracticePage,
    },
    {
        path: "/formulas",
        title: "Formulas",
        titleKey: "app.nav.formulas",
        icon: <BookRegular />,
        Component: FormulasPage,
    },
    {
        path: "/tools",
        title: "Tools",
        titleKey: "app.nav.tools",
        icon: <WrenchRegular />,
        Component: ToolsPage,
    },
    {
        path: "/science",
        title: "Science",
        titleKey: "app.nav.science",
        icon: <BeakerRegular />,
        Component: SciencePage,
        group: "secondary",
    },
    {
        path: "/notebook",
        title: "Notebook",
        titleKey: "app.nav.notebook",
        icon: <NotebookRegular />,
        Component: NotebookPage,
        group: "secondary",
    },
    {
        path: "/guide",
        title: "Guide",
        titleKey: "app.nav.guide",
        icon: <BookRegular />,
        Component: GuidePage,
        group: "secondary",
    },
    {
        path: "/settings",
        title: "Settings",
        titleKey: "app.nav.settings",
        icon: <SettingsRegular />,
        Component: SettingsPage,
        group: "secondary",
    },
    {
        path: "/about",
        title: "About",
        titleKey: "app.nav.about",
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
