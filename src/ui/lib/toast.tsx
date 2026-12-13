import { useCallback } from "react";
import { Toast, ToastBody, ToastTitle, useToastController } from "@fluentui/react-components";

export const TOAST_ID = "app-toast";

export type NotifyIntent = "success" | "error" | "info" | "warning";

export function useNotify(): (title: string, body?: string, intent?: NotifyIntent) => void {
    const { dispatchToast } = useToastController(TOAST_ID);
    return useCallback(
        (title, body, intent = "info") => {
            dispatchToast(
                <Toast>
                    <ToastTitle>{title}</ToastTitle>
                    {body ? <ToastBody>{body}</ToastBody> : null}
                </Toast>,
                { intent, timeout: 2500 },
            );
        },
        [dispatchToast],
    );
}
