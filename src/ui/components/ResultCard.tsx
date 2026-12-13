import { Card } from "@fluentui/react-components";
import type { ReactNode } from "react";

export function ResultCard({
    label,
    actions,
    children,
}: {
    label: string;
    actions?: ReactNode;
    children: ReactNode;
}): React.ReactElement {
    return (
        <Card appearance="filled-alternative" className="result-card">
            <div className="result-card__head">
                <span className="result-card__label">{label}</span>
                {actions ? <div className="result-card__actions">{actions}</div> : null}
            </div>
            <div className="result-card__body">{children}</div>
        </Card>
    );
}
