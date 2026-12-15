import { useCallback, useEffect, useRef, useState } from "react";
import { registerSW } from "virtual:pwa-register";

export interface SharedText {
    title: string;
    text: string;
    url: string;
}

// Query params delivered by the Web Share Target manifest entry (GET "/").
export function readSharedText(search: string = window.location.search): SharedText | null {
    const params = new URLSearchParams(search);
    const title = params.get("title") ?? "";
    const text = params.get("text") ?? "";
    const url = params.get("url") ?? "";
    return title || text || url ? { title, text, url } : null;
}

export interface ServiceWorkerUpdate {
    updateAvailable: boolean;
    applyUpdate: () => void;
}

export function useServiceWorkerUpdate(): ServiceWorkerUpdate {
    const [updateAvailable, setUpdateAvailable] = useState(false);
    const updateRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);

    useEffect(() => {
        updateRef.current = registerSW({
            immediate: true,
            onNeedRefresh: () => setUpdateAvailable(true),
        });
    }, []);

    const applyUpdate = useCallback(() => {
        const update = updateRef.current;
        if (!update) return;
        // Hide the banner only after the reload succeeds; a failed update keeps
        // it visible so the user can retry.
        update(true).then(
            () => setUpdateAvailable(false),
            () => {},
        );
    }, []);

    return { updateAvailable, applyUpdate };
}
