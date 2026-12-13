import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("../src/ui/hooks/useFunctionPlot.js", () => ({
    useFunctionPlot: () => ({ error: "", plot: vi.fn() }),
}));

import { GraphPage } from "../src/ui/pages/GraphPage.js";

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
});
