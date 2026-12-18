import { useMemo } from "react";
import { Button, Card, Textarea } from "@fluentui/react-components";
import type { ClipboardEvent, ReactNode, RefObject } from "react";
import { MathBlock } from "./MathBlock.js";
import { toLatex } from "../lib/toLatex.js";
import { useI18n } from "../../i18n/I18nProvider.js";

export function ExpressionInput({
    value,
    onChange,
    textareaRef,
    onSolve,
    onClear,
    onPaste,
    intent,
    toolbar,
    children,
}: {
    value: string;
    onChange: (value: string) => void;
    textareaRef: RefObject<HTMLTextAreaElement | null>;
    onSolve: () => void;
    onClear: () => void;
    onPaste?: (event: ClipboardEvent<HTMLTextAreaElement>) => void;
    intent?: ReactNode;
    toolbar?: ReactNode;
    children?: ReactNode;
}): React.ReactElement {
    const { t } = useI18n();
    const latex = useMemo(() => toLatex(value), [value]);

    return (
        <Card className="expression-input">
            <Textarea
                ref={(node) => {
                    textareaRef.current = node;
                }}
                className="expression-input__field"
                value={value}
                rows={2}
                resize="vertical"
                placeholder={t("solve.expressionPlaceholder")}
                aria-label={t("solve.expressionLabel")}
                onChange={(_, data) => onChange(data.value)}
                onPaste={onPaste}
                onKeyDown={(event) => {
                    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                        event.preventDefault();
                        onSolve();
                    }
                }}
            />
            {intent}
            {value.trim() ? (
                <div className="expression-input__preview">
                    <MathBlock latex={latex} />
                </div>
            ) : null}
            <div className="expression-input__actions">
                <div className="expression-input__tools">{toolbar}</div>
                <div className="expression-input__buttons">
                    <Button appearance="subtle" onClick={onClear}>
                        {t("solve.clear")}
                    </Button>
                    <Button appearance="primary" onClick={onSolve}>
                        {t("solve.solve")}
                    </Button>
                </div>
            </div>
            {children}
        </Card>
    );
}
