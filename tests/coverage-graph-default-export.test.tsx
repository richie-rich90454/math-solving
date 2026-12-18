import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// function-plot ships both a named and a default export; this file pins the
// default-export shape so the hook's interop branch stays covered.
vi.mock("function-plot", () => ({
    default: class {
        static cache = {};
        listeners = new Map<string, Array<() => void>>();
        meta = {};
        root = { node: () => document.createElement("div"), remove: () => undefined };
        on(): void {}
        removeListener(): void {}
        draw(): void {}
    },
}));

import { useFunctionPlot } from "../src/ui/hooks/useFunctionPlot.js";

describe("function-plot default export", () => {
    it("resolves the default export when there is no named export", () => {
        const container = document.createElement("div");
        document.body.appendChild(container);
        const { result } = renderHook(() => useFunctionPlot({ current: container }));
        expect(result.current.plot).toBeTypeOf("function");
    });
});
