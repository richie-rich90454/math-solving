import { useCallback, useEffect, useState } from "react";
import { localePath, splitLocalePath } from "../../i18n/path.js";
import type { Locale } from "../../i18n/types.js";

const BASE = import.meta.env.BASE_URL;

export function normalizePath(pathname: string, base: string = BASE): string {
    const root = base.replace(/\/$/, "");
    let path = pathname;
    if (root) {
        if (path === root) path = "/";
        else if (path.startsWith(`${root}/`)) path = path.slice(root.length);
    }
    if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
    if (!path.startsWith("/")) path = `/${path}`;
    return path === "/" ? "/solve" : path;
}

/**
 * Resolves the current location into the app path (without locale prefix),
 * the active locale and the href builder used for navigation.
 */
export function resolveLocation(
    pathname: string,
    base: string = BASE,
): {
    path: string;
    locale: Locale;
    appPath: string;
} {
    const normalized = normalizePath(pathname, base);
    const { locale, path } = splitLocalePath(normalized);
    return { path, locale, appPath: normalized };
}

function toHref(path: string): string {
    return `${BASE.replace(/\/$/, "")}${path}`;
}

export function usePathRoute(): {
    path: string;
    locale: Locale;
    navigate: (path: string) => void;
} {
    const [state, setState] = useState(() => resolveLocation(window.location.pathname));

    useEffect(() => {
        const onChange = () => setState(resolveLocation(window.location.pathname));
        window.addEventListener("popstate", onChange);
        return () => window.removeEventListener("popstate", onChange);
    }, []);

    const navigate = useCallback((next: string) => {
        // Keep whatever locale prefix the current URL has.
        const current = resolveLocation(window.location.pathname);
        const target = localePath(current.locale, next);
        const href = toHref(target);
        if (`${window.location.pathname}${window.location.search}` === href) return;
        window.history.pushState(null, "", href);
        setState(resolveLocation(target));
    }, []);

    return { path: state.path, locale: state.locale, navigate };
}
