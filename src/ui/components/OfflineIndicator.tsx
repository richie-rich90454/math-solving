import { useEffect, useState } from "react";
import { MessageBar, MessageBarBody } from "@fluentui/react-components";
import { useShellT } from "../layout/useShellT.js";

const BACK_ONLINE_MS = 4000;

export function OfflineIndicator(): React.ReactElement | null {
    const t = useShellT();
    const [online, setOnline] = useState(() => navigator.onLine !== false);
    const [backOnline, setBackOnline] = useState(false);

    useEffect(() => {
        const goOnline = () => {
            setOnline(true);
            setBackOnline(true);
        };
        const goOffline = () => {
            setOnline(false);
            setBackOnline(false);
        };
        window.addEventListener("online", goOnline);
        window.addEventListener("offline", goOffline);
        return () => {
            window.removeEventListener("online", goOnline);
            window.removeEventListener("offline", goOffline);
        };
    }, []);

    useEffect(() => {
        if (!backOnline) return;
        const timer = window.setTimeout(() => setBackOnline(false), BACK_ONLINE_MS);
        return () => window.clearTimeout(timer);
    }, [backOnline]);

    if (online && !backOnline) return null;

    return (
        <div className="offline-indicator" role="status" aria-live="polite">
            <MessageBar intent={online ? "success" : "warning"}>
                <MessageBarBody>
                    {online ? t("shell.offline.online") : t("shell.offline.offline")}
                </MessageBarBody>
            </MessageBar>
        </div>
    );
}
