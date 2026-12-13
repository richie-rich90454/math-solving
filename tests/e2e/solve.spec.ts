import { test, expect } from "@playwright/test";

test.describe("solve page", () => {
    test("solves an expression and shows the result", async ({ page }) => {
        await page.goto("/#/solve");
        await page.getByLabel("Math expression").fill("2+3");
        await page.getByRole("button", { name: "Solve" }).click();
        await expect(page.getByText("Result")).toBeVisible();
        await expect(page.locator(".result-card").first()).toContainText("5");
    });

    test("shows an error for invalid input", async ({ page }) => {
        await page.goto("/#/solve");
        await page.getByLabel("Math expression").fill("(2+3");
        await page.getByRole("button", { name: "Solve" }).click();
        await expect(page.getByText("Could not solve that")).toBeVisible();
    });

    test("navigates between pages", async ({ page }) => {
        await page.goto("/#/solve");
        await page.getByRole("tab", { name: "Tools" }).click();
        await expect(page.getByRole("heading", { name: "Tools" })).toBeVisible();
    });

    test("keeps solved problems in history", async ({ page }) => {
        await page.goto("/#/solve");
        await page.getByLabel("Math expression").fill("7*6");
        await page.getByRole("button", { name: "Solve" }).click();
        await expect(page.locator(".history__entry").first()).toHaveText("7*6");
    });
});
