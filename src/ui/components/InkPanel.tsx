import { useEffect, useRef } from "react";
import { Button } from "@fluentui/react-components";
import { DismissRegular } from "@fluentui/react-icons";
import { InkCanvas } from "../../input/InkCanvas.js";

export function InkPanel({
    busy,
    onRecognize,
    onClose,
}: {
    busy: boolean;
    onRecognize: (dataUrl: string) => void;
    onClose: () => void;
}): React.ReactElement {
    const hostRef = useRef<HTMLDivElement>(null);
    const inkRef = useRef<InkCanvas | null>(null);

    useEffect(() => {
        const host = hostRef.current;
        if (!host) return;
        inkRef.current = new InkCanvas(host, 620, 220);
        return () => {
            inkRef.current = null;
            host.replaceChildren();
        };
    }, []);

    return (
        <div className="ink-panel">
            <div className="ink-panel__canvas" ref={hostRef} />
            <div className="ink-panel__actions">
                <Button appearance="subtle" onClick={() => inkRef.current?.undo()}>
                    Undo
                </Button>
                <Button appearance="subtle" onClick={() => inkRef.current?.clear()}>
                    Clear
                </Button>
                <Button
                    appearance="primary"
                    disabled={busy}
                    onClick={() => {
                        const ink = inkRef.current;
                        if (ink && !ink.isEmpty) onRecognize(ink.toDataURL());
                    }}
                >
                    Recognize
                </Button>
                <Button
                    appearance="subtle"
                    icon={<DismissRegular />}
                    onClick={onClose}
                    aria-label="Close handwriting"
                />
            </div>
            {busy ? <span className="ink-panel__status">Reading handwriting</span> : null}
        </div>
    );
}
