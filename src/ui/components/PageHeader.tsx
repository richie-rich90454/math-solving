import type { ReactNode } from "react";
import { Text } from "@fluentui/react-components";

export function PageHeader({
    title,
    subtitle,
    actions,
}: {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
}): React.ReactElement {
    return (
        <header className="page-header">
            <div className="page-header__text">
                <Text as="h1" size={800} weight="semibold" className="page-header__title">
                    {title}
                </Text>
                {subtitle ? (
                    <Text as="p" size={300} className="page-header__subtitle">
                        {subtitle}
                    </Text>
                ) : null}
            </div>
            {actions ? <div className="page-header__actions">{actions}</div> : null}
        </header>
    );
}
