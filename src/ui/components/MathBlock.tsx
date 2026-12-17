import { useEffect, useMemo, useState } from "react";

type Katex = typeof import("katex").default;

let katex: Katex | null = null;
let katexPromise: Promise<Katex> | null = null;

function loadKatex(): Promise<Katex> {
    return (katexPromise ??= Promise.all([
        import("katex"),
        // The stylesheet ships with the renderer, not with the entry CSS.
        import("katex/dist/katex.min.css"),
    ]).then(
        ([m]) => {
            katex = m.default;
            return katex;
        },
        (error: unknown) => {
            // Do not cache a failed chunk load: a later render may succeed.
            katexPromise = null;
            throw error;
        },
    ));
}

export function MathBlock({
    latex,
    display = true,
    className,
}: {
    latex: string;
    display?: boolean;
    className?: string;
}): React.ReactElement {
    const [loaded, setLoaded] = useState(katex !== null);

    useEffect(() => {
        if (loaded) return;
        let active = true;
        loadKatex().then(
            () => {
                if (active) setLoaded(true);
            },
            () => {},
        );
        return () => {
            active = false;
        };
    }, [loaded]);

    const html = useMemo(() => {
        if (!loaded || !katex) return null;
        try {
            return katex.renderToString(latex || "\\text{ }", {
                displayMode: display,
                throwOnError: false,
            });
        } catch {
            return null;
        }
    }, [latex, display, loaded]);

    if (!html) return <code className={className}>{latex}</code>;
    return (
        <div
            className={`math-block${className ? ` ${className}` : ""}`}
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
}
