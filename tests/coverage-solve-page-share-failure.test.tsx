import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@fluentui/react-components";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { SolvePage } from "../src/ui/pages/SolvePage.js";
import { SolverClient } from "../src/engine/SolverClient.js";

// The lazy sharing chunk never loads in this scenario.
vi.mock("../src/ui/lib/shareSolution.js", () => {
    throw new Error("chunk failed to load");
});

describe("SolvePage when the sharing module fails", () => {
    let solveSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        window.history.replaceState(null, "", "/");
        solveSpy = vi.spyOn(SolverClient.prototype, "solve").mockResolvedValue({
            expression: "2+3",
            latex: "2+3",
            resultLatex: "5",
            raw: "5",
            steps: [],
        });
    });

    afterEach(() => vi.restoreAllMocks());

    it("keeps working and drops check results", async () => {
        const user = userEvent.setup();
        render(
            <I18nProvider>
                <SolvePage />
                <Toaster toasterId="app-toast" />
            </I18nProvider>,
        );
        await user.type(screen.getByLabelText("Math expression"), "2+3");
        await user.click(screen.getByRole("switch", { name: "Check my work" }));
        await user.click(screen.getByRole("button", { name: "Check" }));
        // No verdict is rendered when the checker cannot be loaded.
        expect(screen.queryByText("Add at least one line of work.")).toBeNull();
        await user.click(screen.getByRole("button", { name: "Solve" }));
        expect(await screen.findByText("Result")).toBeInTheDocument();
        expect(solveSpy).toHaveBeenCalled();
    });
});
