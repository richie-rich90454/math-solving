import type { ComponentType, ReactElement } from "react";
import { BookRegular, CalculatorRegular, GridRegular, WrenchRegular } from "@fluentui/react-icons";
import { SolvePage } from "./pages/SolvePage.js";
import { GraphPage } from "./pages/GraphPage.js";
import { PracticePage } from "./pages/PracticePage.js";
import { ToolsPage } from "./pages/ToolsPage.js";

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
