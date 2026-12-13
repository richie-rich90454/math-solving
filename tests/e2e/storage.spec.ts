import { test, expect } from "@playwright/test";

/*
 * Real-browser coverage for the storage migration pipeline: seed a legacy
 * `openmathsolver` IndexedDB database, reload so the app copies it into
 * `kalveriel`, then check both the UI and the databases directly.
 */

const LEGACY_EXPRESSION = "legacy expression";

test.describe("storage migration", () => {
    test("copies a legacy openmathsolver database into kalveriel", async ({ page }) => {
        await page.goto("/solve");

        await page.evaluate(async () => {
            await new Promise<void>((resolve, reject) => {
                const req = indexedDB.open("openmathsolver", 1);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    db.createObjectStore("history", { keyPath: "id" });
                    db.createObjectStore("preferences", { keyPath: "id" });
                };
                req.onerror = () => reject(req.error);
                req.onsuccess = () => {
                    const db = req.result;
                    const tx = db.transaction(["history", "preferences"], "readwrite");
                    tx.objectStore("history").put({
                        id: "legacy-history-1",
                        expression: "legacy expression",
                        resultLatex: "42",
                        createdAt: 1,
                    });
                    tx.objectStore("preferences").put({
                        id: "user",
                        theme: "dark",
                        fontSize: 18,
                    });
                    tx.oncomplete = () => {
                        db.close();
                        resolve();
                    };
                    tx.onerror = () => reject(tx.error);
                };
            });
        });

        await page.reload();

        // Observable through the UI: migrated history entry and theme preference.
        await page.locator("summary.history__head").click();
        await expect(page.locator(".history__entry", { hasText: LEGACY_EXPRESSION })).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

        // And directly in IndexedDB: records landed in kalveriel, legacy kept.
        const state = await page.evaluate(async () => {
            const names = (await indexedDB.databases()).map((db) => db.name);
            const target = await new Promise<{
                history: { expression: string }[];
                preferences: { theme: string; fontSize: number } | undefined;
            }>((resolve, reject) => {
                const req = indexedDB.open("kalveriel");
                req.onerror = () => reject(req.error);
                req.onsuccess = () => {
                    const db = req.result;
                    const tx = db.transaction(["history", "preferences"], "readonly");
                    const history = tx.objectStore("history").getAll();
                    const preferences = tx.objectStore("preferences").get("user");
                    tx.oncomplete = () => {
                        db.close();
                        resolve({
                            history: history.result,
                            preferences: preferences.result,
                        });
                    };
                    tx.onerror = () => reject(tx.error);
                };
            });
            return { names, target };
        });

        expect(state.names).toContain("openmathsolver");
        expect(state.names).toContain("kalveriel");
        expect(state.target.history.some((entry) => entry.expression === LEGACY_EXPRESSION)).toBe(
            true,
        );
        expect(state.target.preferences).toMatchObject({ theme: "dark", fontSize: 18 });
    });
});
