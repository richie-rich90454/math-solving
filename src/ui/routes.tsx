import { lazy } from "react";
import type { ComponentType, ReactElement } from "react";
import { BookRegular, CalculatorRegular, GridRegular, WrenchRegular } from "@fluentui/react-icons";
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

export interface AppRoute {
    path: string;
    title: string;
    icon: ReactElement;
    Component: ComponentType;
}

export const ROUTES: AppRoute[] = [
    { path: "/solve", title: "Solve", icon: <CalculatorRegular />, Component: SolvePage },
    { path: "/graph", title: "Graph", icon: <GridRegular />, Component: GraphPage },
    { path: "/practice", title: "Practice", icon: <BookRegular />, Component: PracticePage },
    { path: "/tools", title: "Tools", icon: <WrenchRegular />, Component: ToolsPage },
];
