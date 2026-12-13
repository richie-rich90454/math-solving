import { Spinner } from "@fluentui/react-components";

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
                <p className="state-message__title">{title}</p>
                {detail ? <p className="state-message__detail">{detail}</p> : null}
            </div>
        </div>
    );
}
