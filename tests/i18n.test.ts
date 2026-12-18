import { afterEach, describe, expect, it, vi } from "vitest";
import { localePath, splitLocalePath, localePrefix } from "../src/i18n/path.js";
import {
    DEFAULT_LOCALE,
    LOCALES,
    LOCALE_LABELS,
    htmlLang,
    isLocale,
    localeFromLanguageTag,
    localeFromSegment,
} from "../src/i18n/types.js";
import { formatDate, formatList, formatNumber, translate } from "../src/i18n/translate.js";
import {
    LOCALE_STORAGE_KEY,
    detectBrowserLocale,
    readStoredLocale,
    writeStoredLocale,
} from "../src/i18n/detect.js";
import { loadLocaleFonts } from "../src/i18n/fonts.js";
import {
    englishMessages,
    hasLocaleNamespace,
    loadLocaleMessages,
    namespaces,
} from "../src/i18n/messages.js";
import { translateError, translateStep } from "../src/i18n/scienceError.js";
import { scienceError, scienceStep } from "../src/science/errors.js";

// One font file fails to load so the loader's catch path runs.
vi.mock("@fontsource/noto-sans-sc/400.css", () => {
    throw new Error("font file missing");
});

describe("locale paths", () => {
    it("round-trips every locale", () => {
        for (const locale of LOCALES) {
            expect(splitLocalePath(localePath(locale, "/solve"))).toEqual({
                locale,
                path: "/solve",
            });
        }
    });

    it("maps a bare locale segment to the root", () => {
        expect(splitLocalePath("/de")).toEqual({ locale: "de", path: "/" });
        expect(splitLocalePath("/zh-Hant/solve")).toEqual({ locale: "zh-Hant", path: "/solve" });
    });

    it("leaves an unprefixed path as English", () => {
        expect(splitLocalePath("/formulas")).toEqual({ locale: "en", path: "/formulas" });
        expect(localePath("en", "/formulas")).toBe("/formulas");
        expect(localePrefix("/formulas")).toBeNull();
    });

    it("is case-insensitive on the prefix", () => {
        expect(splitLocalePath("/ZH-HANS/solve")).toEqual({ locale: "zh-Hans", path: "/solve" });
    });

    it("normalizes relative paths, empty paths and trailing slashes", () => {
        expect(splitLocalePath("solve")).toEqual({ locale: "en", path: "/solve" });
        expect(splitLocalePath("")).toEqual({ locale: "en", path: "/" });
        expect(splitLocalePath("/")).toEqual({ locale: "en", path: "/" });
        expect(splitLocalePath("/de/")).toEqual({ locale: "de", path: "/" });
    });

    it("prefixes relative paths and the root", () => {
        expect(localePath("de", "solve")).toBe("/de/solve");
        expect(localePath("de", "/")).toBe("/de");
        expect(localePath("en", "")).toBe("/");
    });

    it("parses the prefix before a query string", () => {
        expect(localePrefix("/de/solve?x=1")).toBe("de");
        expect(localePrefix("")).toBeNull();
    });
});

describe("locale types", () => {
    it("guards locale values", () => {
        expect(isLocale("de")).toBe(true);
        expect(isLocale(42)).toBe(false);
        expect(isLocale("xx")).toBe(false);
    });

    it("looks up segments case-insensitively", () => {
        expect(localeFromSegment("DE")).toBe("de");
        expect(localeFromSegment("xx")).toBeNull();
    });

    it("maps html lang attributes", () => {
        expect(htmlLang("zh-Hans")).toBe("zh-Hans");
        expect(htmlLang("zh-Hant")).toBe("zh-Hant");
        expect(htmlLang("de")).toBe("de");
    });

    it("labels every locale", () => {
        expect(Object.keys(LOCALE_LABELS)).toEqual([...LOCALES]);
    });

    it("maps regional Chinese tags", () => {
        expect(localeFromLanguageTag("zh-CN")).toBe("zh-Hans");
        expect(localeFromLanguageTag("zh-TW")).toBe("zh-Hant");
        expect(localeFromLanguageTag("zh-HK")).toBe("zh-Hant");
        expect(localeFromLanguageTag("zh")).toBe("zh-Hans");
    });

    it("maps base languages and rejects unknown ones", () => {
        expect(localeFromLanguageTag("de-AT")).toBe("de");
        expect(localeFromLanguageTag("fr")).toBe("fr");
        expect(localeFromLanguageTag("ja-JP")).toBeNull();
        expect(localeFromLanguageTag("")).toBeNull();
    });
});

describe("translate", () => {
    const catalog = {
        hello: "Hello {name}",
        "items.one": "{count} item",
        "items.other": "{count} items",
        bare: "Bare",
    };

    it("interpolates placeholders and leaves unknown ones intact", () => {
        expect(translate(catalog, "hello")).toBe("Hello {name}");
        expect(translate(catalog, "hello", { name: "Ann" })).toBe("Hello Ann");
        expect(translate(catalog, "hello", { other: "x" })).toBe("Hello {name}");
        expect(translate(catalog, "bare", { count: 1 })).toBe("Bare");
    });

    it("returns the key for a missing message", () => {
        expect(translate(catalog, "missing")).toBe("missing");
    });

    it("selects plural categories and falls back to other", () => {
        const rules = new Intl.PluralRules("en");
        expect(translate(catalog, "items", { count: 1 }, rules)).toBe("1 item");
        expect(translate(catalog, "items", { count: 2 }, rules)).toBe("2 items");
        expect(translate({ "x.other": "{count} many" }, "x", { count: 1 }, rules)).toBe("1 many");
        expect(translate({}, "x", { count: 1 }, rules)).toBe("x");
    });

    it("ignores the plural lookup without plural rules or a numeric count", () => {
        expect(translate(catalog, "items", { count: 1 })).toBe("items");
        expect(translate(catalog, "items", { count: "1" }, new Intl.PluralRules("en"))).toBe(
            "items",
        );
    });

    it("formats numbers, lists and dates and falls back on invalid locales", () => {
        expect(formatNumber("en-US", 1234.5)).toBe("1,234.5");
        expect(formatNumber("en_US", 5)).toBe("5");
        expect(formatList("en", ["a", "b"])).toBe("a and b");
        expect(formatList("en_US", ["a", "b"])).toBe("a, b");
        expect(formatDate("en-US", 0)).toContain("1970");
        expect(formatDate("en_US", 0)).toBe("1970-01-01");
    });
});

describe("locale detection", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        localStorage.clear();
    });

    it("reads and writes the stored locale", () => {
        expect(readStoredLocale()).toBeNull();
        writeStoredLocale("de");
        expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("de");
        expect(readStoredLocale()).toBe("de");
        localStorage.setItem(LOCALE_STORAGE_KEY, "xx");
        expect(readStoredLocale()).toBeNull();
    });

    it("ignores storage failures", () => {
        vi.stubGlobal("localStorage", {
            getItem: () => {
                throw new Error("denied");
            },
            setItem: () => {
                throw new Error("denied");
            },
        });
        expect(readStoredLocale()).toBeNull();
        expect(() => writeStoredLocale("fr")).not.toThrow();
    });

    it("maps browser languages to the first supported locale", () => {
        expect(detectBrowserLocale(["ja-JP", "de-AT"])).toBe("de");
        expect(detectBrowserLocale(["ja-JP"])).toBe(DEFAULT_LOCALE);
        expect(detectBrowserLocale([])).toBe(DEFAULT_LOCALE);
        expect(detectBrowserLocale()).toBe("en");
    });

    it("falls back to navigator.language when languages is empty", () => {
        vi.stubGlobal("navigator", { languages: [], language: "fr-CA" });
        expect(detectBrowserLocale()).toBe("fr");
    });

    it("uses English when there is no navigator", () => {
        vi.stubGlobal("navigator", undefined);
        expect(detectBrowserLocale()).toBe(DEFAULT_LOCALE);
    });
});

describe("locale fonts", () => {
    it("loads nothing extra for Latin locales", async () => {
        await expect(loadLocaleFonts("en")).resolves.toBeUndefined();
        await expect(loadLocaleFonts("de")).resolves.toBeUndefined();
    });

    it("loads the CJK families and tolerates a failed file", async () => {
        await expect(loadLocaleFonts("zh-Hans")).resolves.toBeUndefined();
        await expect(loadLocaleFonts("zh-Hant")).resolves.toBeUndefined();
    });
});

describe("messages", () => {
    it("lists namespaces once in sorted order", () => {
        expect(namespaces()).toEqual([...namespaces()].sort());
        expect(new Set(namespaces()).size).toBe(namespaces().length);
    });

    it("merges the English catalogs by namespace", () => {
        const messages = englishMessages();
        expect(messages["app.nav.solve"]).toBe("Solve");
        expect(Object.keys(messages).every((key) => key.includes("."))).toBe(true);
    });

    it("loads a locale and reports missing namespace files", async () => {
        const german = await loadLocaleMessages("de");
        expect(german["app.nav.solve"]).toBe("Lösen");
        expect(hasLocaleNamespace("app", "de")).toBe(true);
        expect(hasLocaleNamespace("nope", "de")).toBe(false);
    });
});

describe("science message helpers", () => {
    const t = (key: string, params?: Record<string, string | number>): string =>
        params && Object.keys(params).length ? `${key}:${JSON.stringify(params)}` : key;

    it("translates science errors, plain errors and raw values", () => {
        expect(translateError(scienceError("science.x", { a: "1" }), t)).toBe(
            "science.x:" + JSON.stringify({ a: "1" }),
        );
        expect(translateError(new Error("boom"), t)).toBe("boom");
        expect(translateError("raw", t)).toBe("raw");
    });

    it("translates encoded steps and leaves notation alone", () => {
        expect(translateStep(scienceStep("science.y"), t)).toBe("science.y");
        expect(translateStep("2x = 4", t)).toBe("2x = 4");
    });
});
