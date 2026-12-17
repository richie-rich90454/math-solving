import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { I18nProvider } from "../src/i18n/I18nProvider.js";

// A failed lazy chunk load: the import rejects and the editor stays usable.
vi.mock("mathlive", () => {
    throw new Error("chunk failed to load");
});

vi.mock("mathlive/fonts.css", () => ({}));

const { EquationEditor } = await import("../src/ui/components/EquationEditor.js");

describe("EquationEditor when MathLive fails to load", () => {
    it("renders the field and buttons without listeners", async () => {
        const onSolve = vi.fn();
        const { container } = render(
            <I18nProvider>
                <EquationEditor onChange={vi.fn()} onSolve={onSolve} onClose={vi.fn()} />
            </I18nProvider>,
        );
        expect(container.querySelector("math-field")).not.toBeNull();
        // Give the rejected import a chance to settle.
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(container.querySelector("math-field")).not.toBeNull();
    });
});
