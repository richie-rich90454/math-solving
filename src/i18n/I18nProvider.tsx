import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { DEFAULT_LOCALE, htmlLang, type Locale } from "./types.js";
import { englishMessages, loadLocaleMessages, type Catalog } from "./messages.js";
import { translate, type TranslateParams } from "./translate.js";
import { writeStoredLocale } from "./detect.js";
import { loadLocaleFonts } from "./fonts.js";

export interface I18n {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    t: (key: string, params?: TranslateParams) => string;
    messages: Catalog;
}

const I18nContext = createContext<I18n | null>(null);

// English catalogs are always bundled: they are the source and the fallback.
const ENGLISH_MESSAGES = englishMessages();

export function I18nProvider({
    children,
    initialLocale = DEFAULT_LOCALE,
}: {
    children: ReactNode;
    initialLocale?: Locale;
}): React.ReactElement {
    const [locale, setLocaleState] = useState<Locale>(initialLocale);
    const [loaded, setLoaded] = useState<{ locale: Locale; messages: Catalog } | null>(null);

    // Derived, not stored: switching back to English drops the other catalog
    // immediately, and a locale still loading shows English until it arrives.
    const messages =
        locale === DEFAULT_LOCALE
            ? ENGLISH_MESSAGES
            : loaded?.locale === locale
              ? loaded.messages
              : ENGLISH_MESSAGES;

    useEffect(() => {
        document.documentElement.lang = htmlLang(locale);
        void loadLocaleFonts(locale);
        if (locale === DEFAULT_LOCALE) return;
        let active = true;
        loadLocaleMessages(locale)
            .then((catalog) => {
                if (active) setLoaded({ locale, messages: { ...ENGLISH_MESSAGES, ...catalog } });
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [locale]);

    const setLocale = useCallback((next: Locale) => {
        writeStoredLocale(next);
        setLocaleState(next);
    }, []);

    const plural = useMemo(() => {
        try {
            return new Intl.PluralRules(locale);
        } catch {
            return undefined;
        }
    }, [locale]);

    const t = useCallback(
        (key: string, params?: TranslateParams) => translate(messages, key, params, plural),
        [messages, plural],
    );

    const value = useMemo<I18n>(
        () => ({ locale, setLocale, t, messages }),
        [locale, setLocale, t, messages],
    );
    return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
    const context = useContext(I18nContext);
    if (!context) throw new Error("useI18n must be used inside I18nProvider.");
    return context;
}
