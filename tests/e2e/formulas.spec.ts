import { test, expect } from "@playwright/test";

test.describe("formulas page", () => {
    test("shows the reference and searches it", async ({ page }) => {
        await page.goto("/formulas");
        await expect(page.getByRole("heading", { name: "Formulas", exact: true })).toBeVisible();
        const search = page.getByPlaceholder("Search formulas");
        await search.fill("Pythagorean");
        await expect(page.getByText(/Pythagorean/).first()).toBeVisible();
    });

    test("cards offer a target variable and hand off to Solve and Graph", async ({ page }) => {
        await page.goto("/formulas");
        const card = page.locator(".formula-card").first();
        await expect(card.getByRole("combobox", { name: "Solve for" })).toBeVisible();
        await expect(card.getByRole("link", { name: /Open in Solve/ })).toHaveAttribute(
            "href",
            /\/solve\?q=/,
        );
        await expect(card.getByRole("link", { name: /Plot in Graph/ })).toHaveAttribute(
            "href",
            /\/graph$/,
        );
    });
});
