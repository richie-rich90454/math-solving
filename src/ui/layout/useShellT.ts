import { useI18n } from "../../i18n/I18nProvider.js";
import { englishMessages, type Catalog } from "../../i18n/messages.js";

let english: Catalog | undefined;

function englishT(key: string): string {
    english ??= englishMessages();
    return english[key] ?? key;
}

/**
 * The translator for shell components.
 *
 * Most of these components are always rendered inside I18nProvider. A few are
 * also rendered on their own in component tests, where there is no provider,
 * so this falls back to the English catalog instead of throwing.
 * `useI18n` only reads context before throwing, so catching is safe.
 */
export function useShellT(): (key: string) => string {
    try {
        return useI18n().t;
    } catch {
        return englishT;
    }
}
