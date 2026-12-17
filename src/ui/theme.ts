import {
    createDarkTheme,
    createLightTheme,
    type BrandVariants,
    type Theme,
} from "@fluentui/react-components";

// The teal identity as a Fluent brand ramp: 10 is the darkest tint, 160 the
// lightest. Shade 80 is the identity color used by the logo and accents.
const brand: BrandVariants = {
    10: "#001f1f",
    20: "#003535",
    30: "#004b4b",
    40: "#006161",
    50: "#007878",
    60: "#008f8f",
    70: "#009c9c",
    80: "#00a6a6",
    90: "#12b0b0",
    100: "#2ababa",
    110: "#45c4c4",
    120: "#5ecece",
    130: "#76d8d8",
    140: "#8ee2e2",
    150: "#a5ecec",
    160: "#bdf3f3",
};

/** The teal used by the logo, the manifest and the provider accent. */
export const BRAND_ACCENT = "#00a6a6";

/** Page canvas per theme, for the html background and the provider fill. */
export const CANVAS_COLOR = { light: "#ffffff", dark: "#1a1a1a" } as const;

// White text on brand 80 fails WCAG AA (2.59:1), so interactive surfaces use
// darker brand shades while the logo and accents keep #00a6a6.
const interactive = {
    colorBrandBackground: "#007878",
    colorBrandBackgroundHover: "#006161",
    colorBrandBackgroundPressed: "#004b4b",
    colorBrandBackgroundSelected: "#006161",
    colorCompoundBrandBackground: "#007878",
    colorCompoundBrandBackgroundHover: "#006161",
    colorCompoundBrandBackgroundPressed: "#004b4b",
};

const fontFamilyBase =
    "'Noto Sans', 'Noto Sans SC', 'Noto Sans TC', 'Segoe UI', system-ui, sans-serif";

export const lightTheme: Theme = {
    ...createLightTheme(brand),
    ...interactive,
    colorBrandForegroundLink: "#006161",
    colorBrandForegroundLinkHover: "#004b4b",
    colorBrandForegroundLinkPressed: "#003535",
    colorBrandForegroundLinkSelected: "#004b4b",
    fontFamilyBase,
};

export const darkTheme: Theme = {
    ...createDarkTheme(brand),
    ...interactive,
    fontFamilyBase,
};

// Scaling a theme walks every token, so results are cached per base theme and
// scale. App.tsx still owns the call site; it can adopt this helper later.
const scaledThemes = new WeakMap<Theme, Map<number, Theme>>();

/** Returns `base` with every px font size and line height multiplied by `scale`. */
export function scaledTheme(base: Theme, scale: number): Theme {
    if (scale === 1) return base;
    let byScale = scaledThemes.get(base);
    if (!byScale) {
        byScale = new Map();
        scaledThemes.set(base, byScale);
    }
    const cached = byScale.get(scale);
    if (cached) return cached;

    const out: Record<string, unknown> = { ...base };
    for (const [key, value] of Object.entries(base)) {
        if (
            /^(fontSize|lineHeight)/.test(key) &&
            typeof value === "string" &&
            value.endsWith("px")
        ) {
            out[key] = `${Math.round(parseFloat(value) * scale * 100) / 100}px`;
        }
    }
    const scaled = out as unknown as Theme;
    byScale.set(scale, scaled);
    return scaled;
}

function channel(value: number): number {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** WCAG relative luminance of a `#rrggbb` color. */
export function relativeLuminance(hex: string): number {
    const match = /^#([\da-f]{6})$/i.exec(hex.trim());
    if (!match) throw new Error(`Expected a #rrggbb color, got "${hex}".`);
    const value = parseInt(match[1]!, 16);
    return (
        0.2126 * channel((value >> 16) & 0xff) +
        0.7152 * channel((value >> 8) & 0xff) +
        0.0722 * channel(value & 0xff)
    );
}

/** WCAG contrast ratio between two `#rrggbb` colors (1 to 21). */
export function contrastRatio(a: string, b: string): number {
    const [high, low] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x) as [
        number,
        number,
    ];
    return (high + 0.05) / (low + 0.05);
}

/** Minimum contrast for normal body text under WCAG 2.2 AA. */
export const MIN_AA_TEXT_CONTRAST = 4.5;

/** Minimum contrast for large text and non-text UI under WCAG 2.2 AA. */
export const MIN_AA_LARGE_CONTRAST = 3;
