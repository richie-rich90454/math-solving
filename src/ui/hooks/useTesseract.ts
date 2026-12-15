import { useCallback, useEffect, useRef, useState } from "react";
import type { ScanCapture } from "../../input/ScanCapture.js";
import { useI18n } from "../../i18n/I18nProvider.js";

export interface OcrState {
    busy: boolean;
    progress: number;
    error: string;
    recognizeFile: (file: File) => Promise<string | null>;
    recognizeDataUrl: (dataUrl: string, singleLine?: boolean) => Promise<string | null>;
}

export function useTesseract(): OcrState {
    const { t } = useI18n();
    const capture = useRef<ScanCapture | null>(null);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState("");
    // The OCR worker can only handle one job at a time.
    const queue = useRef<Promise<void>>(Promise.resolve());

    useEffect(
        () => () => {
            void capture.current?.terminate().catch(() => {});
        },
        [],
    );

    const getCapture = useCallback(async (): Promise<ScanCapture> => {
        if (!capture.current) {
            const { ScanCapture } = await import("../../input/ScanCapture.js");
            capture.current = new ScanCapture();
            capture.current.onProgress((p) => setProgress(p));
        }
        return capture.current;
    }, []);

    const run = useCallback(
        (task: (capture: ScanCapture) => Promise<string>): Promise<string | null> => {
            const next = queue.current.then(async () => {
                setBusy(true);
                setProgress(0);
                setError("");
                try {
                    const text = await task(await getCapture());
                    if (!text) {
                        setError(t("solve.scanNoText"));
                        return null;
                    }
                    return text;
                } catch {
                    setError(t("solve.scanReadError"));
                    return null;
                } finally {
                    setBusy(false);
                }
            });
            queue.current = next.then(
                () => undefined,
                () => undefined,
            );
            return next;
        },
        [getCapture, t],
    );

    const recognizeFile = useCallback((file: File) => run((c) => c.recognizeFromFile(file)), [run]);
    const recognizeDataUrl = useCallback(
        (dataUrl: string, singleLine = false) =>
            run((c) => c.recognizeFromDataUrl(dataUrl, singleLine)),
        [run],
    );

    return { busy, progress, error, recognizeFile, recognizeDataUrl };
}
