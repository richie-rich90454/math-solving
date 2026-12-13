import {
    Button,
    Dialog,
    DialogActions,
    DialogBody,
    DialogContent,
    DialogSurface,
    DialogTitle,
} from "@fluentui/react-components";
import type { StorageBackend } from "../../storage/IndexedDBManager.js";
import type { FontSize } from "../hooks/usePreferences.js";
import type { ThemeMode } from "../ThemeManager.js";
import { SettingsContent } from "./SettingsContent.js";

export { DATA_CLEARED_EVENT, FONT_SIZES } from "./SettingsContent.js";

export function SettingsDialog({
    open,
    onClose,
    theme,
    onToggleTheme,
    fontSize,
    onFontSize,
    db,
}: {
    open: boolean;
    onClose: () => void;
    theme: ThemeMode;
    onToggleTheme: () => void;
    fontSize: FontSize;
    onFontSize: (size: FontSize) => void;
    db?: StorageBackend;
}): React.ReactElement {
    return (
        <Dialog
            open={open}
            onOpenChange={(_, data) => {
                if (!data.open) onClose();
            }}
        >
            <DialogSurface
                aria-label="Settings"
                // Tabster can transiently aria-hide the active surface right
                // after it opens; this documented escape hatch keeps the
                // dialog readable for assistive tech.
                data-tabster-never-hide=""
            >
                <DialogBody>
                    <DialogTitle>Settings</DialogTitle>
                    <DialogContent>
                        <SettingsContent
                            theme={theme}
                            onToggleTheme={onToggleTheme}
                            fontSize={fontSize}
                            onFontSize={onFontSize}
                            db={db}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button appearance="primary" onClick={onClose}>
                            Done
                        </Button>
                    </DialogActions>
                </DialogBody>
            </DialogSurface>
        </Dialog>
    );
}
