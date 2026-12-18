import { Card, CardHeader, Text } from "@fluentui/react-components";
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
            <CardHeader
                header={
                    <Text weight="semibold" className="result-card__label">
                        {label}
                    </Text>
                }
                action={actions ? <div className="result-card__actions">{actions}</div> : null}
            />
            <div className="result-card__body">{children}</div>
        </Card>
    );
}
