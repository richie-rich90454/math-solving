import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => cleanup());

// Fluent components measure their layout with ResizeObserver, which jsdom
// does not implement. A no-op class is enough: nothing is actually laid out.
if (!("ResizeObserver" in globalThis)) {
    class ResizeObserver {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
    }
    globalThis.ResizeObserver = ResizeObserver as unknown as typeof globalThis.ResizeObserver;
}
