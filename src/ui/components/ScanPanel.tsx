import { useCallback, useEffect, useRef, useState } from "react";
import type { DragEvent } from "react";
import { Button, Card, ProgressBar, Switch, Text, Textarea } from "@fluentui/react-components";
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
    const [starting, setStarting] = useState(false);
    const [cameraError, setCameraError] = useState("");
    const [dragging, setDragging] = useState(false);
    const mountedRef = useRef(true);

    const stopCamera = useCallback((): void => {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        // The video element only exists while the camera is on.
        videoRef.current!.srcObject = null;
        setCameraOn(false);
    }, []);

    // Never leave the camera light on after closing or navigating away.
    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
            streamRef.current?.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        };
    }, []);

    // The video element only exists once the camera is on, so the stream is
    // attached here instead of in startCamera.
    useEffect(() => {
        const video = videoRef.current;
        if (!video || !streamRef.current) return;
        video.srcObject = streamRef.current;
        void video.play().catch(() => undefined);
    }, [cameraOn]);

    const startCamera = async (): Promise<void> => {
        if (starting) return;
        setStarting(true);
        setCameraError("");
        const media = navigator.mediaDevices;
        if (!media?.getUserMedia) {
            setCameraError(t("solve.scanCameraUnavailable"));
            setStarting(false);
            return;
        }
        try {
            const stream = await media.getUserMedia({
                video: { facingMode: "environment" },
                audio: false,
            });
            // The panel closed while the permission prompt was open.
            if (!mountedRef.current) {
                stream.getTracks().forEach((track) => track.stop());
                return;
            }
            streamRef.current = stream;
            setCameraOn(true);
        } catch {
            setCameraError(t("solve.scanCameraUnavailable"));
        } finally {
            setStarting(false);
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
        // The page behind the scanner has its own drop handler for the same image.
        event.stopPropagation();
        setDragging(false);
        const file = Array.from(event.dataTransfer.files).find((item) =>
            item.type.startsWith("image/"),
        );
        if (file) readFile(file);
    };

    return (
        <Card className="scan-panel">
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
                <Text as="h3" weight="semibold" className="scan-panel__title">
                    {t("solve.scanTitle")}
                </Text>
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
                <Text as="p" className="scan-panel__guide">
                    {t("solve.scanGuide")}
                </Text>
                <Text as="p" className="scan-panel__drop-text">
                    {t("solve.scanDrop")}
                </Text>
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
                {cameraError ? (
                    <Text as="p" className="scan-panel__error">
                        {cameraError}
                    </Text>
                ) : null}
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
                    <Text className="scan-panel__status">{t("solve.scanReading")}</Text>
                </div>
            ) : null}

            {text ? (
                <div className="scan-panel__result">
                    <Text as="p" className="scan-panel__result-title">
                        {t("solve.scanRecognized")}
                    </Text>
                    <Textarea
                        aria-label={t("solve.scanRecognized")}
                        rows={3}
                        resize="vertical"
                        value={text}
                        onChange={(_, data) => setText(data.value)}
                    />
                    <Text as="p" className="scan-panel__hint">
                        {t("solve.scanEditHint")}
                    </Text>
                    <Button
                        appearance="primary"
                        onClick={() => onInsert(text)}
                        disabled={busy || !text.trim()}
                    >
                        {t("solve.scanInsert")}
                    </Button>
                </div>
            ) : null}
        </Card>
    );
}
