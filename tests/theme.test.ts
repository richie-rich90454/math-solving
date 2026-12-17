import { describe, expect, it } from "vitest";
import {
    contrastRatio,
    darkTheme,
    lightTheme,
    MIN_AA_LARGE_CONTRAST,
    MIN_AA_TEXT_CONTRAST,
    relativeLuminance,
    scaledTheme,
} from "../src/ui/theme.js";

describe("scaledTheme", () => {
    it("returns the base theme unchanged at scale 1", () => {
        expect(scaledTheme(lightTheme, 1)).toBe(lightTheme);
    });

    it("memoizes per base theme and scale", () => {
        const scaled = scaledTheme(lightTheme, 0.9);
        expect(scaledTheme(lightTheme, 0.9)).toBe(scaled);
        expect(scaledTheme(lightTheme, 1.15)).not.toBe(scaled);
        expect(scaledTheme(darkTheme, 0.9)).not.toBe(scaled);
    });

    it("scales px font tokens without mutating the base theme", () => {
        const base = lightTheme.fontSizeBase300;
        const scaled = scaledTheme(lightTheme, 0.9);

        expect(parseFloat(scaled.fontSizeBase300)).toBeCloseTo(parseFloat(base) * 0.9, 2);
        expect(lightTheme.fontSizeBase300).toBe(base);
    });
});

describe("contrast helpers", () => {
    it("computes WCAG relative luminance", () => {
        expect(relativeLuminance("#000000")).toBe(0);
        expect(relativeLuminance("#ffffff")).toBeCloseTo(1, 5);
    });

    it("computes contrast ratios", () => {
        expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
        expect(contrastRatio("#007878", "#007878")).toBeCloseTo(1, 5);
        expect(contrastRatio("#ffffff", "#007878")).toBeCloseTo(5.31, 1);
    });

    it("rejects colors that are not #rrggbb", () => {
        expect(() => relativeLuminance("teal")).toThrow();
    });

    it("keeps text and primary buttons readable in both themes", () => {
        for (const theme of [lightTheme, darkTheme]) {
            expect(
                contrastRatio(theme.colorNeutralForeground1, theme.colorNeutralBackground1),
            ).toBeGreaterThanOrEqual(MIN_AA_TEXT_CONTRAST);
            expect(
                contrastRatio(theme.colorNeutralForegroundOnBrand, theme.colorBrandBackground),
            ).toBeGreaterThanOrEqual(MIN_AA_TEXT_CONTRAST);
            expect(
                contrastRatio(theme.colorBrandForegroundLink, theme.colorNeutralBackground1),
            ).toBeGreaterThanOrEqual(MIN_AA_TEXT_CONTRAST);
        }
    });

    it("keeps the teal accent usable for large text and UI", () => {
        expect(contrastRatio("#00a6a6", "#ffffff")).toBeGreaterThanOrEqual(
            MIN_AA_LARGE_CONTRAST - 0.01,
        );
    });
});
