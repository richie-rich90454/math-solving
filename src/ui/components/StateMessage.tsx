import {
    MessageBar,
    MessageBarBody,
    MessageBarTitle,
    Spinner,
    Text,
} from "@fluentui/react-components";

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
        <MessageBar
            className={`state-message state-message--${kind}`}
            intent={kind === "error" ? "error" : "info"}
            role={kind === "error" ? "alert" : "status"}
            layout="multiline"
        >
            <MessageBarBody>
                <MessageBarTitle className="state-message__title">
                    {kind === "loading" ? <Spinner size="tiny" aria-hidden /> : null}
                    {title}
                </MessageBarTitle>
                {detail ? (
                    <Text as="p" className="state-message__detail">
                        {detail}
                    </Text>
                ) : null}
            </MessageBarBody>
        </MessageBar>
    );
}
