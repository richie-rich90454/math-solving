import { test, expect } from "@playwright/test";

// The solver runs in a worker and can take a few seconds under parallel load.
const SOLVED = { timeout: 20_000 };

test.describe("solve page", () => {
    test("solves an expression and shows the result", async ({ page }) => {
        await page.goto("/solve");
        await page.getByLabel("Math expression").fill("2+3");
        await page.getByRole("button", { name: "Solve" }).click();
        await expect(page.getByText("Result")).toBeVisible(SOLVED);
        await expect(page.locator(".result-card").first()).toContainText("5", SOLVED);
    });

    test("shows an error for invalid input", async ({ page }) => {
        await page.goto("/solve");
        await page.getByLabel("Math expression").fill("(2+3");
        await page.getByRole("button", { name: "Solve" }).click();
        await expect(page.getByText("Could not solve that")).toBeVisible(SOLVED);
    });

    test("navigates between pages", async ({ page }) => {
        await page.goto("/solve");
        await page.getByRole("tab", { name: "Tools" }).click();
        await expect(page.getByRole("heading", { name: "Tools" })).toBeVisible(SOLVED);
    });

    test("keeps solved problems in history", async ({ page }) => {
        await page.goto("/solve");
        await page.getByLabel("Math expression").fill("7*6");
        await page.getByRole("button", { name: "Solve" }).click();
        await expect(page.locator(".history__entry").first()).toHaveText("7*6", SOLVED);
    });

    test("restores a shared solution from the url", async ({ page }) => {
        await page.goto("/solve?q=2%2B3&category=arithmetic");
        await expect(page.getByText("Result")).toBeVisible(SOLVED);
        await expect(page.locator(".result-card").first()).toContainText("5", SOLVED);
        await expect(page.getByLabel("Math expression")).toHaveValue("2+3");
    });

    test("reveals steps one at a time in tutor mode", async ({ page }) => {
        await page.goto("/solve");
        await page.getByLabel("Math expression").fill("2+3*4");
        await page.getByRole("switch", { name: "Tutor mode" }).click();
        await page.getByRole("button", { name: "Solve" }).click();
        await expect(page.getByText("1 of 2 steps")).toBeVisible(SOLVED);
        await page.getByRole("button", { name: "Next step" }).click();
        await expect(page.getByText("2 of 2 steps")).toBeVisible(SOLVED);
        await expect(page.getByText("All steps shown.")).toBeVisible(SOLVED);
    });

    test("solves an expression typed into the visual equation editor", async ({ page }) => {
        await page.goto("/solve");
        await page.getByRole("tab", { name: "Editor" }).click();
        const field = page.locator("math-field");
        await expect(field).toBeVisible(SOLVED);
        await page.waitForFunction(() => Boolean(customElements.get("math-field")));
        await field.click();
        await field.pressSequentially("2^3");
        await page.getByRole("button", { name: "Solve" }).first().click();
        await expect(page.locator(".result-card").first()).toContainText("8", SOLVED);
    });
});
