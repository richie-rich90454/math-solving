import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToolsPage } from "../src/ui/pages/ToolsPage.js";

describe("Tools page", () => {
    it("renders every tool section", () => {
        render(<ToolsPage />);
        for (const name of [
            "Unit converter",
            "Triangle solver",
            "System solver",
            "Statistics calculator",
            "Matrix calculator",
            "Equation rearranger",
        ]) {
            expect(screen.getByRole("heading", { name })).toBeInTheDocument();
        }
    });

    it("converts units live", async () => {
        const user = userEvent.setup();
        render(<ToolsPage />);
        const value = screen.getAllByLabelText("Value")[0]!;
        await user.clear(value);
        await user.type(value, "2");
        expect(screen.getByText("2 m = 0.002 km")).toBeInTheDocument();
    });
});
