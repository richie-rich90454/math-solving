import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { globSync } from "node:fs";
import { englishMessages } from "../src/i18n/messages.js";

// Every literal t("...") key in the source must exist in the English catalog;
// a typo would otherwise render the raw key to the user.
const sources = globSync("src/**/*.{ts,tsx}", { cwd: process.cwd() });
const KEY = /\bt\(\s*"([^"]+)"/g;
const PLURAL = /\.(zero|one|two|few|many|other)$/;

function hasKey(messages: Record<string, string>, key: string): boolean {
    if (messages[key] !== undefined) return true;
    // Plural entries are stored as `key.one`, `key.other`, ...
    return Object.keys(messages).some((entry) => entry.startsWith(`${key}.`) && PLURAL.test(entry));
}

describe("message keys used by the source", () => {
    it("all resolve in the English catalog", () => {
        const messages = englishMessages();
        const missing: string[] = [];
        for (const file of sources) {
            const text = readFileSync(file, "utf8");
            for (const match of text.matchAll(KEY)) {
                const key = match[1]!;
                if (!hasKey(messages, key)) missing.push(`${file}: ${key}`);
            }
        }
        expect(missing).toEqual([]);
    });
});
