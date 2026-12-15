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

export function I18nProvider({
    children,
    initialLocale = DEFAULT_LOCALE,
}: {
    children: ReactNode;
    initialLocale?: Locale;
}): React.ReactElement {
    const [locale, setLocaleState] = useState<Locale>(initialLocale);
    const [messages, setMessages] = useState<Catalog>(englishMessages);

    useEffect(() => {
        document.documentElement.lang = htmlLang(locale);
        void loadLocaleFonts(locale);
        if (locale === DEFAULT_LOCALE) return;
        let active = true;
        // English stays underneath as the fallback for a key a translation misses.
        loadLocaleMessages(locale)
            .then((loaded) => {
                if (active) setMessages({ ...englishMessages(), ...loaded });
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
