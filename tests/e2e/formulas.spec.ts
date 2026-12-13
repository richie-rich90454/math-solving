import { test, expect } from "@playwright/test";

test.describe("formulas page", () => {
    test("shows the reference and searches it", async ({ page }) => {
        await page.goto("/formulas");
        await expect(page.getByRole("heading", { name: "Formulas", exact: true })).toBeVisible();
        const search = page.getByPlaceholder("Name, description, symbol or LaTeX");
        await search.fill("Pythagorean");
        await expect(page.getByText(/Pythagorean/).first()).toBeVisible();
    });
});
