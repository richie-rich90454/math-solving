import { useCallback, useEffect, useState } from "react";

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

function toHref(path: string): string {
    return `${BASE.replace(/\/$/, "")}${path}`;
}

export function usePathRoute(): { path: string; navigate: (path: string) => void } {
    const [path, setPath] = useState(() => normalizePath(window.location.pathname));

    useEffect(() => {
        const onChange = () => setPath(normalizePath(window.location.pathname));
        window.addEventListener("popstate", onChange);
        return () => window.removeEventListener("popstate", onChange);
    }, []);

    const navigate = useCallback((next: string) => {
        const href = toHref(next);
        if (`${window.location.pathname}${window.location.search}` === href) return;
        window.history.pushState(null, "", href);
        setPath(normalizePath(next));
    }, []);

    return { path, navigate };
}
