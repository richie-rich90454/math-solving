import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import {
    Button,
    MessageBar,
    MessageBarBody,
    MessageBarTitle,
    Text,
} from "@fluentui/react-components";
import { useShellT } from "../layout/useShellT.js";

interface Props {
    children: ReactNode;
}

interface State {
    error: Error | null;
}

function isChunkError(error: Error): boolean {
    return /dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError/i.test(
        error.message,
    );
}

function ErrorFallback({
    error,
    onRetry,
}: {
    error: Error;
    onRetry: () => void;
}): React.ReactElement {
    const t = useShellT();
    // React.lazy caches a rejected import, so a retry can never recover a
    // failed chunk: the only way out is a fresh page load.
    const chunkError = isChunkError(error);
    return (
        <div className="page">
            <MessageBar intent="error">
                <MessageBarBody>
                    <MessageBarTitle>{t("shell.error.title")}</MessageBarTitle>
                    <Text as="p" className="state-message__detail">
                        {error.message || t("shell.error.fallback")}
                    </Text>
                </MessageBarBody>
            </MessageBar>
            <div style={{ display: "flex", gap: "var(--spacingHorizontalS)" }}>
                {chunkError ? (
                    <Button appearance="primary" onClick={() => window.location.reload()}>
                        {t("shell.error.reload")}
                    </Button>
                ) : (
                    <>
                        <Button appearance="primary" onClick={onRetry}>
                            {t("shell.error.tryAgain")}
                        </Button>
                        <Button onClick={() => window.location.reload()}>
                            {t("shell.error.reload")}
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
}

/**
 * Catches render errors from the current page (including a failed lazy chunk)
 * so one broken route cannot blank the whole app.
 */
export class ErrorBoundary extends Component<Props, State> {
    override state: State = { error: null };

    static getDerivedStateFromError(error: Error): State {
        return { error };
    }

    override componentDidCatch(error: Error, info: ErrorInfo): void {
        console.error("Unhandled UI error", error, info.componentStack);
    }

    override render(): ReactNode {
        const { error } = this.state;
        if (!error) return this.props.children;
        return <ErrorFallback error={error} onRetry={() => this.setState({ error: null })} />;
    }
}
