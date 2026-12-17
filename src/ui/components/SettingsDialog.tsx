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
import { useShellT } from "../layout/useShellT.js";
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
    const t = useShellT();
    return (
        <Dialog
            open={open}
            // Without a DialogTrigger the surface can only request a close
            // (Escape, backdrop), so every change notification means close.
            onOpenChange={() => onClose()}
        >
            <DialogSurface
                aria-label={t("shell.settings.title")}
                // Tabster can transiently aria-hide the active surface right
                // after it opens; this documented escape hatch keeps the
                // dialog readable for assistive tech.
                data-tabster-never-hide=""
            >
                <DialogBody>
                    <DialogTitle>{t("shell.settings.title")}</DialogTitle>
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
                            {t("shell.settings.done")}
                        </Button>
                    </DialogActions>
                </DialogBody>
            </DialogSurface>
        </Dialog>
    );
}
