import { useState } from "react";
import {
    Button,
    Menu,
    MenuItem,
    MenuList,
    MenuPopover,
    MenuTrigger,
    Tooltip,
} from "@fluentui/react-components";
import {
    CheckmarkRegular,
    SettingsRegular,
    TextFontSizeRegular,
    WeatherMoonRegular,
    WeatherSunnyRegular,
} from "@fluentui/react-icons";
import { FONT_SIZES, SettingsDialog } from "../components/SettingsDialog.js";
import { useShellT } from "./useShellT.js";
import type { FontSize } from "../hooks/usePreferences.js";
import type { ThemeMode } from "../ThemeManager.js";

const SIZE_KEYS: Record<FontSize, string> = {
    14: "small",
    16: "medium",
    18: "large",
};

export function ThemeControls({
    theme,
    onToggleTheme,
    fontSize,
    onFontSize,
}: {
    theme: ThemeMode;
    onToggleTheme: () => void;
    fontSize: FontSize;
    onFontSize: (size: FontSize) => void;
}): React.ReactElement {
    const t = useShellT();
    const [settingsOpen, setSettingsOpen] = useState(false);

    return (
        <div className="theme-controls">
            <Menu>
                <MenuTrigger disableButtonEnhancement>
                    <Tooltip content={t("shell.theme.textSize")} relationship="label">
                        <Button
                            appearance="subtle"
                            icon={<TextFontSizeRegular />}
                            aria-label={t("shell.theme.textSize")}
                        />
                    </Tooltip>
                </MenuTrigger>
                <MenuPopover>
                    <MenuList hasCheckmarks>
                        {FONT_SIZES.map((size) => (
                            <MenuItem
                                key={size.value}
                                icon={fontSize === size.value ? <CheckmarkRegular /> : null}
                                onClick={() => onFontSize(size.value)}
                            >
                                {t(`shell.theme.size.${SIZE_KEYS[size.value]}`)}
                            </MenuItem>
                        ))}
                    </MenuList>
                </MenuPopover>
            </Menu>
            <Tooltip
                content={theme === "dark" ? t("shell.theme.toLight") : t("shell.theme.toDark")}
                relationship="label"
            >
                <Button
                    appearance="subtle"
                    icon={theme === "dark" ? <WeatherSunnyRegular /> : <WeatherMoonRegular />}
                    onClick={onToggleTheme}
                    aria-label={t("shell.theme.toggle")}
                />
            </Tooltip>
            <Tooltip content={t("shell.settings.title")} relationship="label">
                <Button
                    appearance="subtle"
                    icon={<SettingsRegular />}
                    onClick={() => setSettingsOpen(true)}
                    aria-label={t("shell.settings.title")}
                />
            </Tooltip>
            <SettingsDialog
                open={settingsOpen}
                onClose={() => setSettingsOpen(false)}
                theme={theme}
                onToggleTheme={onToggleTheme}
                fontSize={fontSize}
                onFontSize={onFontSize}
            />
        </div>
    );
}
