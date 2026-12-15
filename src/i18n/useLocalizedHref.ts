import { useCallback } from "react";
import { useI18n } from "./I18nProvider.js";
import { localePath } from "./path.js";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

/**
 * Builds internal links that keep the active locale prefix, so German users
 * stay on /de/... when they follow a link. Use for every in-app href.
 */
export function useLocalizedHref(): (path: string) => string {
    const { locale } = useI18n();
    return useCallback((path: string) => `${BASE}${localePath(locale, path)}` || "/", [locale]);
}
