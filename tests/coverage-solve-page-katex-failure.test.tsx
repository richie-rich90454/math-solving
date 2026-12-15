import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "@fluentui/react-components";
import { I18nProvider } from "../src/i18n/I18nProvider.js";
import { SolvePage } from "../src/ui/pages/SolvePage.js";
import { SolverClient } from "../src/engine/SolverClient.js";

// Sharing is loaded, but building the link fails; KaTeX never loads.
vi.mock("../src/ui/lib/shareSolution.js", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../src/ui/lib/shareSolution.js")>();
    return {
        ...actual,
        solutionShareUrl: vi.fn(() => Promise.reject(new Error("cannot build url"))),
    };
});

vi.mock("katex", () => {
    throw new Error("katex chunk failed");
});

vi.mock("katex/dist/katex.min.css", () => ({}));

describe("SolvePage when sharing and KaTeX fail", () => {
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

    it("reports failures for the share link and MathML", async () => {
        const user = userEvent.setup();
        render(
            <I18nProvider>
                <SolvePage />
                <Toaster toasterId="app-toast" />
            </I18nProvider>,
        );
        await user.type(screen.getByLabelText("Math expression"), "2+3");
        await user.click(screen.getByRole("button", { name: "Solve" }));
        await screen.findByText("Result");
        expect(solveSpy).toHaveBeenCalled();

        await user.click(screen.getByRole("button", { name: "Share" }));
        await waitFor(() =>
            expect(screen.getAllByText("Could not copy").length).toBeGreaterThan(0),
        );

        await user.click(screen.getByRole("button", { name: "MathML" }));
        await waitFor(() =>
            expect(screen.getAllByText("Could not copy").length).toBeGreaterThan(1),
        );
    });
});
