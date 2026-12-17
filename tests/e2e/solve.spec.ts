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
        await page.locator(".sidebar").getByRole("link", { name: "Tools" }).click();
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

    test("routes a natural-language percentage phrase", async ({ page }) => {
        await page.goto("/solve");
        await page.getByLabel("Math expression").fill("15% of 200");
        await page.getByRole("button", { name: "Solve" }).click();
        await expect(page.locator(".result-card").first()).toContainText("30", SOLVED);
    });

    test("converts a mixed-unit sum", async ({ page }) => {
        await page.goto("/solve");
        await page.getByLabel("Math expression").fill("5 km + 300 m in miles");
        await page.getByRole("button", { name: "Solve" }).click();
        await expect(page.locator(".result-card").first()).toContainText("mi", SOLVED);
    });

    test("sends a graph request to the graph page", async ({ page }) => {
        await page.goto("/solve");
        await page.getByLabel("Math expression").fill("graph y=x^2");
        await page.getByRole("button", { name: "Solve" }).click();
        await expect(page.getByRole("heading", { name: "Graph" })).toBeVisible(SOLVED);
    });

    test("inserts a template from the math keyboard", async ({ page }) => {
        await page.goto("/solve");
        await page.getByRole("tab", { name: "Keyboard" }).click();
        await page.getByRole("button", { name: "Math keyboard" }).click();
        await page.getByRole("button", { name: "Fraction" }).click();
        await page.getByLabel("Slot 1").fill("1");
        await page.getByLabel("Slot 2").fill("2");
        await page.getByRole("button", { name: "Insert" }).click();
        await expect(page.getByLabel("Math expression")).toHaveValue("(1)/(2)");
    });
});
