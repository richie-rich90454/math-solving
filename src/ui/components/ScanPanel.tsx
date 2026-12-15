import { useCallback, useEffect, useRef, useState } from "react";
import type { DragEvent } from "react";
import { Button, ProgressBar, Switch, Textarea } from "@fluentui/react-components";
import { CameraRegular, DismissRegular, StopRegular } from "@fluentui/react-icons";
import { useI18n } from "../../i18n/I18nProvider.js";

function imageFrom(items: DataTransferItemList | null | undefined): File | null {
    if (!items) return null;
    for (const item of Array.from(items)) {
        if (item.kind === "file" && item.type.startsWith("image/")) {
            const file = item.getAsFile();
            if (file) return file;
        }
    }
    return null;
}

export function ScanPanel({
    busy,
    progress,
    recognizeFile,
    recognizeDataUrl,
    onInsert,
    onClose,
}: {
    busy: boolean;
    progress: number;
    recognizeFile: (file: File) => Promise<string | null>;
    recognizeDataUrl: (dataUrl: string, singleLine?: boolean) => Promise<string | null>;
    onInsert: (text: string) => void;
    onClose: () => void;
}): React.ReactElement {
    const { t } = useI18n();
    const inputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [text, setText] = useState("");
    const [multiLine, setMultiLine] = useState(false);
    const [cameraOn, setCameraOn] = useState(false);
    const [cameraError, setCameraError] = useState("");
    const [dragging, setDragging] = useState(false);

    const stopCamera = useCallback((): void => {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (videoRef.current) videoRef.current.srcObject = null;
        setCameraOn(false);
    }, []);

    // Never leave the camera light on after closing or navigating away.
    useEffect(
        () => () => {
            streamRef.current?.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        },
        [],
    );

    const startCamera = async (): Promise<void> => {
        setCameraError("");
        const media = navigator.mediaDevices;
        if (!media?.getUserMedia) {
            setCameraError(t("solve.scanCameraUnavailable"));
            return;
        }
        try {
            const stream = await media.getUserMedia({
                video: { facingMode: "environment" },
                audio: false,
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play().catch(() => undefined);
            }
            setCameraOn(true);
        } catch {
            setCameraError(t("solve.scanCameraUnavailable"));
        }
    };

    const readFile = (file: File): void => {
        void recognizeFile(file).then((recognized) => {
            if (recognized) setText(recognized);
        });
    };

    // Images can be pasted anywhere on the page while the scanner is open.
    useEffect(() => {
        const onPaste = (event: ClipboardEvent): void => {
            const file = imageFrom(event.clipboardData?.items);
            if (!file) return;
            event.preventDefault();
            void recognizeFile(file).then((recognized) => {
                if (recognized) setText(recognized);
            });
        };
        window.addEventListener("paste", onPaste);
        return () => window.removeEventListener("paste", onPaste);
    }, [recognizeFile]);

    const capture = (): void => {
        const video = videoRef.current;
        if (!video || !video.videoWidth || !video.videoHeight) return;
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d")?.drawImage(video, 0, 0);
        const dataUrl = canvas.toDataURL("image/png");
        void recognizeDataUrl(dataUrl, !multiLine).then((recognized) => {
            if (recognized) setText(recognized);
        });
    };

    const onDrop = (event: DragEvent<HTMLDivElement>): void => {
        event.preventDefault();
        setDragging(false);
        const file = Array.from(event.dataTransfer.files).find((item) =>
            item.type.startsWith("image/"),
        );
        if (file) readFile(file);
    };

    return (
        <div className="scan-panel">
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) readFile(file);
                    event.target.value = "";
                }}
            />
            <div className="scan-panel__head">
                <h3 className="scan-panel__title">{t("solve.scanTitle")}</h3>
                <Button
                    appearance="subtle"
                    icon={<DismissRegular />}
                    onClick={onClose}
                    aria-label={t("solve.scanClose")}
                />
            </div>

            <div
                className={`scan-panel__drop ${dragging ? "is-dragging" : ""}`}
                role="group"
                aria-label={t("solve.scanDrop")}
                onDrop={onDrop}
                onDragOver={(event) => {
                    event.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
            >
                <p className="scan-panel__guide">{t("solve.scanGuide")}</p>
                <p className="scan-panel__drop-text">{t("solve.scanDrop")}</p>
                <div className="scan-panel__row">
                    <Button
                        icon={<CameraRegular />}
                        onClick={() => inputRef.current?.click()}
                        disabled={busy}
                    >
                        {t("solve.scanTakePhoto")}
                    </Button>
                    {cameraOn ? (
                        <>
                            <Button icon={<StopRegular />} onClick={stopCamera}>
                                {t("solve.scanStopCamera")}
                            </Button>
                            <Button appearance="primary" onClick={capture} disabled={busy}>
                                {t("solve.scanCapture")}
                            </Button>
                        </>
                    ) : (
                        <Button onClick={() => void startCamera()} disabled={busy}>
                            {t("solve.scanStartCamera")}
                        </Button>
                    )}
                </div>
                <Switch
                    label={t("solve.scanMultiLine")}
                    checked={multiLine}
                    onChange={(_, data) => setMultiLine(data.checked)}
                />
                {cameraError ? <p className="scan-panel__error">{cameraError}</p> : null}
            </div>

            {cameraOn ? (
                <div className="scan-panel__camera">
                    <video ref={videoRef} className="scan-panel__video" playsInline muted />
                    <div className="scan-panel__frame" aria-hidden="true" />
                </div>
            ) : null}

            {busy ? (
                <div className="scan-panel__progress">
                    <ProgressBar value={progress / 100} />
                    <span className="scan-panel__status">{t("solve.scanReading")}</span>
                </div>
            ) : null}

            {text ? (
                <div className="scan-panel__result">
                    <p className="scan-panel__result-title">{t("solve.scanRecognized")}</p>
                    <Textarea
                        aria-label={t("solve.scanRecognized")}
                        rows={3}
                        resize="vertical"
                        value={text}
                        onChange={(_, data) => setText(data.value)}
                    />
                    <p className="scan-panel__hint">{t("solve.scanEditHint")}</p>
                    <Button
                        appearance="primary"
                        onClick={() => onInsert(text)}
                        disabled={busy || !text.trim()}
                    >
                        {t("solve.scanInsert")}
                    </Button>
                </div>
            ) : null}
        </div>
    );
}
