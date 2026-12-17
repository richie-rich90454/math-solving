import { describe, expect, it, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";

// A failed lazy chunk load: the import rejects and MathBlock keeps the plain
// fallback while allowing a later render to retry.
vi.mock("katex", () => {
    throw new Error("chunk failed to load");
});

vi.mock("katex/dist/katex.min.css", () => ({}));

const { MathBlock } = await import("../src/ui/components/MathBlock.js");

describe("MathBlock when KaTeX fails to load", () => {
    it("keeps the plain fallback and does not cache the failure", async () => {
        const { container } = render(<MathBlock latex="x^2" />);
        await waitFor(() => expect(container.querySelector("code")).not.toBeNull());
        expect(container.querySelector(".math-block")).toBeNull();
        expect(container.querySelector("code")).toHaveTextContent("x^2");
    });
});
