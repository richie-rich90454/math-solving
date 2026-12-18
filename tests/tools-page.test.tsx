import { beforeAll, describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToolsPage } from "../src/ui/pages/ToolsPage.js";
import { SciencePage } from "../src/ui/pages/SciencePage.js";
import { I18nProvider } from "../src/i18n/I18nProvider.js";

const renderPage = () =>
    render(
        <I18nProvider>
            <ToolsPage />
        </I18nProvider>,
    );

beforeAll(() => {
    if (!("ResizeObserver" in globalThis)) {
        Object.defineProperty(globalThis, "ResizeObserver", {
            configurable: true,
            value: class {
                observe(): void {}
                unobserve(): void {}
                disconnect(): void {}
            },
        });
    }
});

describe("Tools page", () => {
    it("renders every tool section inside its group", async () => {
        const user = userEvent.setup();
        renderPage();
        const groups: [string, string[]][] = [
            ["Units", ["Unit converter"]],
            [
                "Algebra tools",
                [
                    "Triangle solver",
                    "System solver",
                    "Statistics calculator",
                    "Equation rearranger",
                ],
            ],
            ["Matrix", ["Matrix calculator"]],
            ["Geometry", ["Geometry calculator"]],
            ["Number theory", ["Number theory"]],
            ["Distributions", ["Distributions"]],
            ["Finance", ["Finance"]],
        ];
        for (const [tab, names] of groups) {
            await user.click(screen.getByRole("tab", { name: tab }));
            for (const name of names) {
                expect(screen.getByRole("heading", { name })).toBeInTheDocument();
            }
        }
        expect(screen.queryByRole("heading", { name: "Unit converter" })).not.toBeInTheDocument();
    });

    it("converts units live", async () => {
        const user = userEvent.setup();
        renderPage();
        const value = screen.getAllByLabelText("Value")[0]!;
        await user.clear(value);
        await user.type(value, "2");
        expect(screen.getByText("2 m = 0.002 km")).toBeInTheDocument();
    });

    it("evaluates unit arithmetic with an explanation", async () => {
        const user = userEvent.setup();
        renderPage();
        const expression = screen.getByLabelText("Unit arithmetic");
        await user.type(expression, "5 km + 300 m in miles");
        expect(screen.getByText(/mi$/)).toBeInTheDocument();
        await user.clear(expression);
        await user.type(expression, "1 km + 1 kg in m");
        expect(screen.getByText(/Cannot mix/)).toBeInTheDocument();
    }, 30000);

    it("renders the new science calculators and trends explorer", async () => {
        const user = userEvent.setup();
        render(
            <I18nProvider>
                <SciencePage />
            </I18nProvider>,
        );
        await user.click(screen.getByRole("tab", { name: "Chemistry" }));
        expect(screen.getByRole("heading", { name: "Equation balancer" })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Formula mass" })).toBeInTheDocument();
        await user.click(screen.getByRole("tab", { name: "Periodic trends" }));
        expect(screen.getByLabelText("Sort by")).toBeInTheDocument();
    }, 30000);

    it("classifies every element family in the detail panel", async () => {
        const user = userEvent.setup();
        render(
            <I18nProvider>
                <SciencePage />
            </I18nProvider>,
        );
        const cases: [string, string][] = [
            ["Boron, B, atomic number 5", "Metalloid"],
            ["Hydrogen, H, atomic number 1", "Nonmetal"],
            ["Fluorine, F, atomic number 9", "Nonmetal"],
            ["Helium, He, atomic number 2", "Nonmetal"],
            ["Iron, Fe, atomic number 26", "Metal"],
        ];
        for (const [name, classification] of cases) {
            await user.click(screen.getByRole("button", { name }));
            const detail = document.querySelector(".element-detail")!;
            expect(within(detail as HTMLElement).getByText("Classification")).toBeInTheDocument();
            expect(
                within(detail as HTMLElement).getAllByText(classification).length,
            ).toBeGreaterThan(0);
        }
    }, 30000);

    it("computes a geometry result", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("tab", { name: "Geometry" }));
        const card = screen
            .getByRole("heading", { name: "Geometry calculator" })
            .closest(".tool-card")!;
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByText(/Area = 3\.141593/)).toBeInTheDocument();
    });

    it("shows a validation message for bad geometry input", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("tab", { name: "Geometry" }));
        const card = screen
            .getByRole("heading", { name: "Geometry calculator" })
            .closest(".tool-card")!;
        const radius = within(card).getByLabelText("Radius");
        await user.clear(radius);
        await user.type(radius, "0");
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByRole("alert")).toHaveTextContent(/positive/);
    });

    it("runs a number-theory operation", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("tab", { name: "Number theory" }));
        const card = screen.getByRole("heading", { name: "Number theory" }).closest(".tool-card")!;
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByText("12 is not prime.")).toBeInTheDocument();
    });

    it("clears a triangle result after the input changes", async () => {
        const user = userEvent.setup();
        renderPage();
        await user.click(screen.getByRole("tab", { name: "Algebra tools" }));
        const card = screen
            .getByRole("heading", { name: "Triangle solver" })
            .closest(".tool-card")!;
        await user.type(within(card).getByLabelText("Side a"), "3");
        await user.type(within(card).getByLabelText("Side b"), "4");
        await user.type(within(card).getByLabelText("Side c"), "5");
        await user.click(within(card).getByRole("button", { name: "Solve" }));
        expect(within(card).getByText(/Area = 6/)).toBeInTheDocument();
        await user.type(within(card).getByLabelText("Side a"), "0");
        expect(within(card).queryByText(/Area = 6/)).not.toBeInTheDocument();
    });
});
