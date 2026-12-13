import {
    createDarkTheme,
    createLightTheme,
    type BrandVariants,
    type Theme,
} from "@fluentui/react-components";

const brand: BrandVariants = {
    10: "#001f1f",
    20: "#003535",
    30: "#004b4b",
    40: "#006161",
    50: "#007878",
    60: "#008f8f",
    70: "#00a6a6",
    80: "#00b3b3",
    90: "#12bbbb",
    100: "#2ac4c4",
    110: "#45cccc",
    120: "#5ed4d4",
    130: "#76dcdc",
    140: "#8ee4e4",
    150: "#a5ecec",
    160: "#bdf3f3",
};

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

const fontFamilyBase = "'Noto Sans', 'Segoe UI', system-ui, sans-serif";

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
