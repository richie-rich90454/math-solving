import { describe, expect, it, vi } from "vitest";

// Some bundlers expose a CommonJS default as { default: fn } twice.
vi.mock("function-plot", () => {
    const plot = (): Record<string, never> => ({});
    return {
        default: { default: plot },
        Chart: class {
            static cache: Record<string, unknown> = {};
        },
    };
});

import { useFunctionPlot } from "../src/ui/hooks/useFunctionPlot.js";

describe("function-plot interop", () => {
    it("unwraps a double default export", () => {
        expect(typeof useFunctionPlot).toBe("function");
    });
});
