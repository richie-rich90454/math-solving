import { test, expect } from "@playwright/test";

test.describe("app shell", () => {
    test("persists the theme across reloads", async ({ page }) => {
        await page.goto("/#/solve");
        await page.getByRole("button", { name: "Toggle theme" }).click();
        await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
        await page.reload();
        await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    });

    test("opens the scan panel", async ({ page }) => {
        await page.goto("/#/solve");
        await page.getByRole("button", { name: "Scan from photo" }).click();
        await expect(
            page.getByRole("button", { name: "Take photo or choose image" }),
        ).toBeVisible();
    });

    test("draws and clears handwriting", async ({ page }) => {
        await page.goto("/#/solve");
        await page.getByRole("button", { name: "Write by hand" }).click();
        const canvas = page.locator(".ink-canvas__canvas");
        await expect(canvas).toBeVisible();
        const box = (await canvas.boundingBox())!;
        await page.mouse.move(box.x + 40, box.y + 40);
        await page.mouse.down();
        await page.mouse.move(box.x + 140, box.y + 120, { steps: 6 });
        await page.mouse.up();
        await expect(page.locator(".ink-canvas__svg path")).toHaveCount(1);
        await page.locator(".ink-panel").getByRole("button", { name: "Clear" }).click();
        await expect(page.locator(".ink-canvas__svg path")).toHaveCount(0);
    });
});
