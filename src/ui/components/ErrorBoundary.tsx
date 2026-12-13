import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { Button, MessageBar, MessageBarBody, MessageBarTitle } from "@fluentui/react-components";

interface Props {
    children: ReactNode;
}

interface State {
    error: Error | null;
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
        return (
            <div className="page">
                <MessageBar intent="error">
                    <MessageBarBody>
                        <MessageBarTitle>Something went wrong</MessageBarTitle>
                        {error.message || "This page failed to load."}
                    </MessageBarBody>
                </MessageBar>
                <div style={{ display: "flex", gap: 8 }}>
                    <Button appearance="primary" onClick={() => this.setState({ error: null })}>
                        Try again
                    </Button>
                    <Button onClick={() => window.location.reload()}>Reload</Button>
                </div>
            </div>
        );
    }
}
