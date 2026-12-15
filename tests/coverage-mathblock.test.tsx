import { describe, expect, it } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { MathBlock } from "../src/ui/components/MathBlock.js";

// This file must be the first place MathBlock renders: the KaTeX module is
// cached at module level, so the lazy-load path only runs once per module.
describe("MathBlock", () => {
    it("renders the plain fallback, then KaTeX", async () => {
        const { container } = render(<MathBlock latex="x^2" />);
        expect(container.querySelector("code")).toHaveTextContent("x^2");
        await waitFor(() => expect(container.querySelector(".math-block")).not.toBeNull());
        expect(container.querySelector(".katex")).not.toBeNull();
    });

    it("reuses the loaded renderer with a custom class and inline display", async () => {
        const { container } = render(<MathBlock latex="x^2" display={false} className="mine" />);
        await waitFor(() => expect(container.querySelector(".math-block")).not.toBeNull());
        expect(container.querySelector(".math-block.mine")).not.toBeNull();
    });

    it("renders an empty latex placeholder", async () => {
        const { container } = render(<MathBlock latex="" />);
        await waitFor(() => expect(container.querySelector(".math-block")).not.toBeNull());
        expect(container.textContent).not.toBe("");
    });

    it("falls back to the plain code when KaTeX cannot render the input", async () => {
        const { container } = render(<MathBlock latex={42 as unknown as string} />);
        await waitFor(() => expect(container.querySelector("code")).not.toBeNull());
        expect(container.querySelector(".math-block")).toBeNull();
    });
});
