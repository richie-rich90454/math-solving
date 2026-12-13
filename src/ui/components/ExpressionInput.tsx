import { useMemo } from "react";
import { Button, Textarea } from "@fluentui/react-components";
import type { ReactNode, RefObject } from "react";
import { MathBlock } from "./MathBlock.js";
import { toLatex } from "../lib/toLatex.js";

export function ExpressionInput({
    value,
    onChange,
    textareaRef,
    onSolve,
    onClear,
    toolbar,
    children,
}: {
    value: string;
    onChange: (value: string) => void;
    textareaRef: RefObject<HTMLTextAreaElement | null>;
    onSolve: () => void;
    onClear: () => void;
    toolbar?: ReactNode;
    children?: ReactNode;
}): React.ReactElement {
    const latex = useMemo(() => toLatex(value), [value]);

    return (
        <div className="expression-input">
            <Textarea
                ref={(node) => {
                    textareaRef.current = node;
                }}
                className="expression-input__field"
                value={value}
                rows={2}
                resize="vertical"
                placeholder="e.g. x^2 + 3x + 2 = 0"
                aria-label="Math expression"
                onChange={(_, data) => onChange(data.value)}
                onKeyDown={(event) => {
                    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                        event.preventDefault();
                        onSolve();
                    }
                }}
            />
            {value.trim() ? (
                <div className="expression-input__preview">
                    <MathBlock latex={latex} />
                </div>
            ) : null}
            <div className="expression-input__actions">
                <div className="expression-input__tools">{toolbar}</div>
                <div className="expression-input__buttons">
                    <Button appearance="subtle" onClick={onClear}>
                        Clear
                    </Button>
                    <Button appearance="primary" onClick={onSolve}>
                        Solve
                    </Button>
                </div>
            </div>
            {children}
        </div>
    );
}
