import { lazy } from "react";
import type { ComponentType, ReactElement } from "react";
import { BookRegular, CalculatorRegular, GridRegular, WrenchRegular } from "@fluentui/react-icons";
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

export interface AppRoute {
    path: string;
    title: string;
    icon: ReactElement;
    Component: ComponentType;
    nav?: boolean;
}

export const ROUTES: AppRoute[] = [
    { path: "/solve", title: "Solve", icon: <CalculatorRegular />, Component: SolvePage },
    { path: "/graph", title: "Graph", icon: <GridRegular />, Component: GraphPage },
    { path: "/practice", title: "Practice", icon: <BookRegular />, Component: PracticePage },
    { path: "/formulas", title: "Formulas", icon: <BookRegular />, Component: FormulasPage },
    { path: "/tools", title: "Tools", icon: <WrenchRegular />, Component: ToolsPage },
    ...CONTENT_PAGES.map((page) => ({
        path: `/${page.slug}`,
        title: page.h1,
        icon: <BookRegular />,
        nav: false,
        Component: () => <ContentPage page={page} />,
    })),
];

export const NAV_ROUTES = ROUTES.filter((route) => route.nav !== false);
