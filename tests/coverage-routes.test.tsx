import { describe, expect, it, vi } from "vitest";
import { Suspense } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { NAV_ROUTES, ROUTES, splitRoutes } from "../src/ui/routes.js";
import { normalizePath, resolveLocation } from "../src/ui/hooks/usePathRoute.js";

// Every page is replaced with a trivial stub: this test is about the route
// table and its lazy wiring, not the pages themselves.
vi.mock("../src/ui/pages/SolvePage.js", () => ({ SolvePage: () => null }));
vi.mock("../src/ui/pages/GraphPage.js", () => ({ GraphPage: () => null }));
vi.mock("../src/ui/pages/PracticePage.js", () => ({ PracticePage: () => null }));
vi.mock("../src/ui/pages/ToolsPage.js", () => ({ ToolsPage: () => null }));
vi.mock("../src/ui/pages/FormulasPage.js", () => ({ FormulasPage: () => null }));
vi.mock("../src/ui/pages/ContentPage.js", () => ({ ContentPage: () => null }));
vi.mock("../src/ui/pages/SciencePage.js", () => ({ SciencePage: () => null }));
vi.mock("../src/ui/pages/NotebookPage.js", () => ({ NotebookPage: () => null }));
vi.mock("../src/ui/pages/GuidePage.js", () => ({ GuidePage: () => null }));
vi.mock("../src/ui/pages/SettingsPage.js", () => ({ SettingsPage: () => null }));
vi.mock("../src/ui/pages/AboutPage.js", () => ({ AboutPage: () => null }));

describe("route table", () => {
    it("lists every route and hides content pages from navigation", () => {
        expect(ROUTES.length).toBeGreaterThan(10);
        expect(NAV_ROUTES.every((route) => route.nav !== false)).toBe(true);
        expect(ROUTES.some((route) => route.nav === false)).toBe(true);
    });

    it("splits primary and secondary routes", () => {
        const { primary, secondary } = splitRoutes(ROUTES);
        expect(primary.length).toBeGreaterThan(0);
        expect(secondary.length).toBeGreaterThan(0);
        expect(primary.every((route) => route.group !== "secondary")).toBe(true);
        expect(secondary.every((route) => route.group === "secondary")).toBe(true);
    });

    it("renders every route component, resolving its lazy chunk", async () => {
        for (const route of ROUTES) {
            const { unmount } = render(
                <Suspense fallback={<span>loading</span>}>
                    <route.Component />
                </Suspense>,
            );
            await waitFor(() => expect(screen.queryByText("loading")).not.toBeInTheDocument());
            unmount();
        }
    });
});

describe("normalizePath", () => {
    it("strips the deployed base path and trailing slashes", () => {
        expect(normalizePath("/app/solve", "/app/")).toBe("/solve");
        expect(normalizePath("/app", "/app/")).toBe("/solve");
        expect(normalizePath("/app/graph/", "/app/")).toBe("/graph");
        expect(normalizePath("/app-other/x", "/app/")).toBe("/app-other/x");
        expect(normalizePath("/", "/")).toBe("/solve");
        expect(normalizePath("/solve/", "/")).toBe("/solve");
    });

    it("adds a leading slash and keeps multi-segment paths", () => {
        expect(normalizePath("solve", "")).toBe("/solve");
        expect(normalizePath("/de/solve", "")).toBe("/de/solve");
    });
});

describe("resolveLocation", () => {
    it("splits a locale prefix from the app path", () => {
        expect(resolveLocation("/de/solve", "")).toEqual({
            path: "/solve",
            locale: "de",
            appPath: "/de/solve",
        });
        expect(resolveLocation("/solve", "")).toEqual({
            path: "/solve",
            locale: "en",
            appPath: "/solve",
        });
        expect(resolveLocation("/de", "")).toEqual({
            path: "/",
            locale: "de",
            appPath: "/de",
        });
    });
});
