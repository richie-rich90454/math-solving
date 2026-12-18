import { useEffect, useRef, useState } from "react";
import { Button, Card, Text } from "@fluentui/react-components";
import {
    ArrowRedoRegular,
    ArrowUndoRegular,
    DismissRegular,
    EraserRegular,
    ScanTextRegular,
} from "@fluentui/react-icons";
import { InkCanvas } from "../../input/InkCanvas.js";
import { useI18n } from "../../i18n/I18nProvider.js";

export function InkPanel({
    busy,
    onRecognize,
    onClose,
}: {
    busy: boolean;
    onRecognize: (dataUrl: string) => void;
    onClose: () => void;
}): React.ReactElement {
    const { t } = useI18n();
    const hostRef = useRef<HTMLDivElement>(null);
    const inkRef = useRef<InkCanvas | null>(null);
    const [canUndo, setCanUndo] = useState(false);
    const [canRedo, setCanRedo] = useState(false);

    useEffect(() => {
        const host = hostRef.current!;
        const ink = new InkCanvas(host, Math.min(620, host.clientWidth || 620), 220);
        ink.onChange(() => {
            setCanUndo(ink.canUndo);
            setCanRedo(ink.canRedo);
        });
        inkRef.current = ink;
        return () => {
            inkRef.current = null;
            host.replaceChildren();
        };
    }, []);

    return (
        <Card className="ink-panel">
            <div
                className="ink-panel__canvas"
                ref={hostRef}
                role="group"
                aria-label={t("solve.inkCanvasLabel")}
            />
            <div className="ink-panel__actions">
                <Button
                    appearance="subtle"
                    icon={<ArrowUndoRegular />}
                    disabled={!canUndo}
                    onClick={() => inkRef.current?.undo()}
                >
                    {t("solve.inkUndo")}
                </Button>
                <Button
                    appearance="subtle"
                    icon={<ArrowRedoRegular />}
                    disabled={!canRedo}
                    onClick={() => inkRef.current?.redo()}
                >
                    {t("solve.inkRedo")}
                </Button>
                <Button
                    appearance="subtle"
                    icon={<EraserRegular />}
                    onClick={() => inkRef.current?.clear()}
                >
                    {t("solve.inkClear")}
                </Button>
                <Button
                    appearance="primary"
                    icon={<ScanTextRegular />}
                    disabled={busy}
                    onClick={() => {
                        const ink = inkRef.current;
                        if (ink && !ink.isEmpty) onRecognize(ink.toDataURL());
                    }}
                >
                    {t("solve.inkRecognize")}
                </Button>
                <Button
                    appearance="subtle"
                    icon={<DismissRegular />}
                    onClick={onClose}
                    aria-label={t("solve.inkClose")}
                />
            </div>
            {busy ? (
                <Text className="ink-panel__status">{t("solve.inkReading")}</Text>
            ) : null}
        </Card>
    );
}
