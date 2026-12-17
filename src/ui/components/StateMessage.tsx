import { Spinner, Text } from "@fluentui/react-components";

export type StateKind = "empty" | "error" | "loading";

export function StateMessage({
    kind,
    title,
    detail,
}: {
    kind: StateKind;
    title: string;
    detail?: string;
}): React.ReactElement {
    return (
        <div
            className={`state-message state-message--${kind}`}
            role={kind === "error" ? "alert" : "status"}
        >
            {kind === "loading" ? <Spinner size="tiny" aria-hidden /> : null}
            <div>
                <Text as="p" weight="semibold" className="state-message__title">
                    {title}
                </Text>
                {detail ? (
                    <Text as="p" size={200} className="state-message__detail">
                        {detail}
                    </Text>
                ) : null}
            </div>
        </div>
    );
}
