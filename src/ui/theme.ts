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

const fontFamilyBase = "'Noto Sans', 'Segoe UI', system-ui, sans-serif";

export const lightTheme: Theme = {
    ...createLightTheme(brand),
    fontFamilyBase,
};

export const darkTheme: Theme = {
    ...createDarkTheme(brand),
    fontFamilyBase,
};
