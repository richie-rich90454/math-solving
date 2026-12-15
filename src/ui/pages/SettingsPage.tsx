import { Card } from "@fluentui/react-components";
import { PageHeader } from "../components/PageHeader.js";
import { SettingsContent } from "../components/SettingsContent.js";
import { usePreferences } from "../hooks/usePreferences.js";
import { useI18n } from "../../i18n/I18nProvider.js";
import type { StorageBackend } from "../../storage/IndexedDBManager.js";
import "../styles/settings-page.css";

export function SettingsPage({ db }: { db?: StorageBackend } = {}): React.ReactElement {
    const { theme, fontSize, setTheme, setFontSize } = usePreferences();
    const { t } = useI18n();

    return (
        <div className="page settings-page">
            <PageHeader title={t("shell.settings.title")} subtitle={t("shell.settings.subtitle")} />
            <Card appearance="outline" className="settings-page__groups">
                <SettingsContent
                    theme={theme}
                    onToggleTheme={() => setTheme(theme === "light" ? "dark" : "light")}
                    fontSize={fontSize}
                    onFontSize={setFontSize}
                    db={db}
                />
            </Card>
        </div>
    );
}
