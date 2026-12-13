import { useCallback, useEffect, useState } from "react";

const normalize = (hash: string): string => hash.replace(/^#/, "") || "/solve";

export function useHashRoute(): { path: string; navigate: (path: string) => void } {
    const [path, setPath] = useState(() => normalize(window.location.hash));

    useEffect(() => {
        const onChange = () => setPath(normalize(window.location.hash));
        window.addEventListener("hashchange", onChange);
        return () => window.removeEventListener("hashchange", onChange);
    }, []);

    const navigate = useCallback((next: string) => {
        if (window.location.hash === `#${next}`) return;
        window.location.hash = `#${next}`;
    }, []);

    return { path, navigate };
}
