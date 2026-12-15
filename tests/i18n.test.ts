import { describe, it, expect } from "vitest";
import { localePath, splitLocalePath, localePrefix } from "../src/i18n/path.js";
import { LOCALES, localeFromLanguageTag } from "../src/i18n/types.js";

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
});

describe("language tags", () => {
    it("maps regional Chinese tags", () => {
        expect(localeFromLanguageTag("zh-CN")).toBe("zh-Hans");
        expect(localeFromLanguageTag("zh-TW")).toBe("zh-Hant");
        expect(localeFromLanguageTag("zh-HK")).toBe("zh-Hant");
    });

    it("maps base languages and rejects unknown ones", () => {
        expect(localeFromLanguageTag("de-AT")).toBe("de");
        expect(localeFromLanguageTag("fr")).toBe("fr");
        expect(localeFromLanguageTag("ja-JP")).toBeNull();
    });
});
