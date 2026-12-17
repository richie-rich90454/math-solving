import type { Locale } from "./types.js";

/**
 * CJK fonts are far too large to ship eagerly, so each Chinese locale loads
 * its Noto Sans family only when it is active. The font files themselves are
 * unicode-range subsets, so the browser fetches only the ranges it draws.
 */
const LOADERS: Partial<Record<Locale, (() => Promise<unknown>)[]>> = {
    "zh-Hans": [
        () => import("@fontsource/noto-sans-sc/400.css"),
        () => import("@fontsource/noto-sans-sc/500.css"),
        () => import("@fontsource/noto-sans-sc/600.css"),
    ],
    "zh-Hant": [
        () => import("@fontsource/noto-sans-tc/400.css"),
        () => import("@fontsource/noto-sans-tc/500.css"),
        () => import("@fontsource/noto-sans-tc/600.css"),
    ],
};

export async function loadLocaleFonts(locale: Locale): Promise<void> {
    const loaders = LOADERS[locale];
    if (!loaders) return;
    await Promise.all(loaders.map((load) => load().catch(() => {})));
}
