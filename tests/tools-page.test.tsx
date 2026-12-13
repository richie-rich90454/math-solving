import { beforeAll, describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToolsPage } from "../src/ui/pages/ToolsPage.js";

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
        render(<ToolsPage />);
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
        render(<ToolsPage />);
        const value = screen.getAllByLabelText("Value")[0]!;
        await user.clear(value);
        await user.type(value, "2");
        expect(screen.getByText("2 m = 0.002 km")).toBeInTheDocument();
    });

    it("computes a geometry result", async () => {
        const user = userEvent.setup();
        render(<ToolsPage />);
        await user.click(screen.getByRole("tab", { name: "Geometry" }));
        const card = screen
            .getByRole("heading", { name: "Geometry calculator" })
            .closest(".tool-card")!;
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByText(/Area = 3\.141593/)).toBeInTheDocument();
    });

    it("shows a validation message for bad geometry input", async () => {
        const user = userEvent.setup();
        render(<ToolsPage />);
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
        render(<ToolsPage />);
        await user.click(screen.getByRole("tab", { name: "Number theory" }));
        const card = screen.getByRole("heading", { name: "Number theory" }).closest(".tool-card")!;
        await user.click(within(card).getByRole("button", { name: "Calculate" }));
        expect(within(card).getByText("12 is not prime.")).toBeInTheDocument();
    });

    it("clears a triangle result after the input changes", async () => {
        const user = userEvent.setup();
        render(<ToolsPage />);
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
