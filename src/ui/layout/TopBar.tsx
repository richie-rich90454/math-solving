import { BrandMark } from "./Brand.js";
import { ThemeControls } from "./ThemeControls.js";
import type { FontSize } from "../hooks/usePreferences.js";
import type { ThemeMode } from "../ThemeManager.js";

export function TopBar({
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
        <header className="top-bar">
            <BrandMark />
            <ThemeControls
                theme={theme}
                onToggleTheme={onToggleTheme}
                fontSize={fontSize}
                onFontSize={onFontSize}
            />
        </header>
    );
}
