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
    TextFontSizeRegular,
    WeatherMoonRegular,
    WeatherSunnyRegular,
} from "@fluentui/react-icons";
import type { FontSize } from "../hooks/usePreferences.js";
import type { ThemeMode } from "../ThemeManager.js";

const SIZES: { value: FontSize; label: string }[] = [
    { value: 14, label: "Small" },
    { value: 16, label: "Medium" },
    { value: 18, label: "Large" },
];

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
                        {SIZES.map((size) => (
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
        </div>
    );
}
