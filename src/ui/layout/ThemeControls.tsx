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
import type { FontSize } from "../hooks/usePreferences.js";
import type { ThemeMode } from "../ThemeManager.js";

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
    const [settingsOpen, setSettingsOpen] = useState(false);

    return (
        <div className="theme-controls">
            <Menu>
                <MenuTrigger disableButtonEnhancement>
                    <Tooltip content="Text size" relationship="label">
                        <Button
                            appearance="subtle"
                            icon={<TextFontSizeRegular />}
                            aria-label="Text size"
                        />
                    </Tooltip>
                </MenuTrigger>
                <MenuPopover>
                    <MenuList>
                        {FONT_SIZES.map((size) => (
                            <MenuItem
                                key={size.value}
                                icon={
                                    fontSize === size.value ? (
                                        <CheckmarkRegular />
                                    ) : (
                                        <span className="menu-icon-spacer" />
                                    )
                                }
                                onClick={() => onFontSize(size.value)}
                            >
                                {size.label}
                            </MenuItem>
                        ))}
                    </MenuList>
                </MenuPopover>
            </Menu>
            <Tooltip
                content={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
                relationship="label"
            >
                <Button
                    appearance="subtle"
                    icon={theme === "dark" ? <WeatherSunnyRegular /> : <WeatherMoonRegular />}
                    onClick={onToggleTheme}
                    aria-label="Toggle theme"
                />
            </Tooltip>
            <Tooltip content="Settings" relationship="label">
                <Button
                    appearance="subtle"
                    icon={<SettingsRegular />}
                    onClick={() => setSettingsOpen(true)}
                    aria-label="Settings"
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
