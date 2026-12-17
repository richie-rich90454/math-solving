import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { I18nProvider } from "../src/i18n/I18nProvider.js";

vi.mock("mathlive", () => ({}));
vi.mock("mathlive/fonts.css", () => ({}));

const { EquationEditor } = await import("../src/ui/components/EquationEditor.js");

function editor(onChange: (plain: string) => void, initialLatex?: string) {
    return (
        <I18nProvider>
            <EquationEditor
                onChange={onChange}
                onSolve={vi.fn()}
                onClose={vi.fn()}
                initialLatex={initialLatex}
            />
        </I18nProvider>
    );
}

async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("EquationEditor seed", () => {
    it("loads a seed on mount", async () => {
        const onChange = vi.fn();
        render(editor(onChange, "\\frac{1}{2}"));
        await settle();
        expect(onChange).toHaveBeenCalledWith("1/2");
    });

    it("applies a seed that arrives while the editor is open, once", async () => {
        const onChange = vi.fn();
        const { rerender } = render(editor(onChange));
        await settle();
        expect(onChange).not.toHaveBeenCalled();

        rerender(editor(onChange, "x^{2}"));
        expect(onChange).toHaveBeenCalledWith("x^2");

        onChange.mockClear();
        rerender(editor(onChange, "x^{2}"));
        expect(onChange).not.toHaveBeenCalled();

        // Clearing the seed lets the same LaTeX be pasted again later.
        rerender(editor(onChange));
        rerender(editor(onChange, "x^{2}"));
        expect(onChange).toHaveBeenCalledWith("x^2");
    });
});
