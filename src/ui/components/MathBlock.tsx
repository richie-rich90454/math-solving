import { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

export function MathBlock({
    latex,
    display = true,
    className,
}: {
    latex: string;
    display?: boolean;
    className?: string;
}): React.ReactElement {
    const html = useMemo(() => {
        try {
            return katex.renderToString(latex || "\\text{ }", {
                displayMode: display,
                throwOnError: false,
            });
        } catch {
            return null;
        }
    }, [latex, display]);

    if (!html) return <code className={className}>{latex}</code>;
    return (
        <div
            className={`math-block${className ? ` ${className}` : ""}`}
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
}
