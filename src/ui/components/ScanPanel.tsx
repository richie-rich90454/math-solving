import { useRef } from "react";
import { Button, ProgressBar } from "@fluentui/react-components";
import { CameraRegular, DismissRegular } from "@fluentui/react-icons";

export function ScanPanel({
    busy,
    progress,
    onFile,
    onClose,
}: {
    busy: boolean;
    progress: number;
    onFile: (file: File) => void;
    onClose: () => void;
}): React.ReactElement {
    const inputRef = useRef<HTMLInputElement>(null);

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
                    if (file) onFile(file);
                    event.target.value = "";
                }}
            />
            <div className="scan-panel__row">
                <Button
                    icon={<CameraRegular />}
                    onClick={() => inputRef.current?.click()}
                    disabled={busy}
                >
                    Take photo or choose image
                </Button>
                <Button
                    appearance="subtle"
                    icon={<DismissRegular />}
                    onClick={onClose}
                    aria-label="Close scan"
                />
            </div>
            {busy ? (
                <div className="scan-panel__progress">
                    <ProgressBar value={progress / 100} />
                    <span className="scan-panel__status">Reading image</span>
                </div>
            ) : null}
        </div>
    );
}
