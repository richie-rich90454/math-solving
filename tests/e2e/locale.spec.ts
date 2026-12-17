import { test, expect } from "@playwright/test";

test.describe("locale routing", () => {
    test("a locale prefix localizes the document and stays on navigation", async ({ page }) => {
        await page.goto("/de/solve");
        await expect(page.locator("html")).toHaveAttribute("lang", "de");
        await expect(
            page.locator(".sidebar").getByRole("link", { name: "Lösen" }).first(),
        ).toBeVisible();

        await page.locator(".sidebar").getByRole("link", { name: "Formeln" }).first().click();
        await expect(page).toHaveURL(/\/de\/formulas$/);
        await expect(page.locator("html")).toHaveAttribute("lang", "de");
    });

    test("Traditional Chinese and Spanish prefixes render their own language", async ({ page }) => {
        await page.goto("/zh-Hant/solve");
        await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant");
        await expect(
            page.locator(".sidebar").getByRole("link", { name: "求解" }).first(),
        ).toBeVisible();

        await page.goto("/es/solve");
        await expect(page.locator("html")).toHaveAttribute("lang", "es");
    });

    test("the language picker in Settings updates the URL and the document", async ({ page }) => {
        await page.goto("/settings");
        await page.getByRole("combobox", { name: /language/i }).click();
        await page.getByRole("option", { name: "Deutsch" }).click();
        await expect(page).toHaveURL(/\/de\/settings$/);
        await expect(page.locator("html")).toHaveAttribute("lang", "de");
    });

    test("English stays unprefixed", async ({ page }) => {
        await page.goto("/solve");
        await expect(page.locator("html")).toHaveAttribute("lang", "en");
        await expect(page).toHaveURL(/\/solve$/);
    });
});
