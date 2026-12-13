import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const plotSpy = vi.hoisted(() => vi.fn());

vi.mock("../src/ui/hooks/useFunctionPlot.js", () => ({
    useFunctionPlot: () => ({ error: "", plot: plotSpy }),
}));

import { GraphPage } from "../src/ui/pages/GraphPage.js";
import { summarizeFeatures } from "../src/graph/features.js";

const lastPlotConfig = () => {
    const calls = plotSpy.mock.calls;
    return calls[calls.length - 1]?.[0];
};

describe("Graph page", () => {
    it("rejects invalid ranges", async () => {
        const user = userEvent.setup();
        render(<GraphPage />);
        const xMin = screen.getByLabelText("X min");
        const xMax = screen.getByLabelText("X max");
        await user.clear(xMin);
        await user.type(xMin, "10");
        await user.clear(xMax);
        await user.type(xMax, "-10");
        expect(screen.getByText("Check the ranges")).toBeInTheDocument();
    });

    it("renders the default function", () => {
        render(<GraphPage />);
        expect(screen.getByLabelText("Functions")).toHaveValue("x^2");
    });

    it("expands comma separated input into multiple expressions", async () => {
        const user = userEvent.setup();
        render(<GraphPage />);
        await user.clear(screen.getByLabelText("Functions"));
        await user.type(screen.getByLabelText("Functions"), "x^2, sin(x)");
        await user.click(screen.getByRole("button", { name: "Plot" }));

        expect(screen.getByLabelText("Expression 2")).toHaveValue("sin(x)");
        await waitFor(() => {
            expect(lastPlotConfig()?.expressions).toHaveLength(2);
        });
    });

    it("adds and removes expressions", async () => {
        const user = userEvent.setup();
        render(<GraphPage />);
        await user.click(screen.getByRole("button", { name: "Add expression" }));
        expect(screen.getByLabelText("Expression 2")).toBeInTheDocument();

        await user.click(screen.getByLabelText("Remove expression 1"));
        expect(screen.queryByLabelText("Expression 2")).not.toBeInTheDocument();
        expect(screen.getByLabelText("Functions")).toBeInTheDocument();
    });

    it("toggles an expression's visibility", async () => {
        const user = userEvent.setup();
        render(<GraphPage />);
        const toggle = screen.getByRole("checkbox", { name: "Show expression 1" });
        expect(toggle).toBeChecked();
        await user.click(toggle);
        expect(toggle).not.toBeChecked();
    });

    it("shows parameter sliders for a, b and c", async () => {
        const user = userEvent.setup();
        render(<GraphPage />);
        expect(screen.queryByRole("slider", { name: "Parameter a" })).not.toBeInTheDocument();

        await user.clear(screen.getByLabelText("Functions"));
        await user.type(screen.getByLabelText("Functions"), "a*sin(b*x)");

        expect(screen.getByRole("slider", { name: "Parameter a" })).toBeInTheDocument();
        expect(screen.getByRole("slider", { name: "Parameter b" })).toBeInTheDocument();
        expect(screen.queryByRole("slider", { name: "Parameter c" })).not.toBeInTheDocument();
    });

    it("renders a table of values", () => {
        render(<GraphPage />);
        expect(screen.getByRole("columnheader", { name: "x" })).toBeInTheDocument();
        // header row + 11 samples
        expect(screen.getAllByRole("row")).toHaveLength(12);
    });

    it("passes detected feature markers to the plot", async () => {
        const user = userEvent.setup();
        render(<GraphPage />);
        await user.clear(screen.getByLabelText("Functions"));
        await user.type(screen.getByLabelText("Functions"), "x^2-4");
        await waitFor(() => {
            const markers = lastPlotConfig()?.markers ?? [];
            expect(markers.length).toBeGreaterThan(0);
        });
    });

    it("summarizes features as markers", () => {
        const summary = summarizeFeatures(
            [{ id: "one", source: "x^2-4", color: "#000000", visible: true }],
            { a: 1, b: 1, c: 1 },
            -10,
            10,
        );
        expect(summary.intercepts.length).toBeGreaterThan(0);
        expect(summary.markers.length).toBeGreaterThan(0);
    });

    it("plots csv data and shows the regression fit", async () => {
        const user = userEvent.setup();
        render(<GraphPage />);
        await user.type(screen.getByLabelText("CSV data"), "1,2{enter}2,4{enter}3,6");
        await user.click(screen.getByRole("button", { name: "Add data" }));

        expect(screen.getByText(/R²/)).toBeInTheDocument();
        await waitFor(() => {
            expect(lastPlotConfig()?.points).toHaveLength(3);
            expect(lastPlotConfig()?.regression?.fn).toContain("x");
        });
    });

    it("reports unparseable csv data", async () => {
        const user = userEvent.setup();
        render(<GraphPage />);
        await user.type(screen.getByLabelText("CSV data"), "not,numbers");
        await user.click(screen.getByRole("button", { name: "Add data" }));
        expect(screen.getByText("Check the data")).toBeInTheDocument();
    });
});
