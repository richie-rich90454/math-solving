import { test, expect } from "@playwright/test";

test.describe("practice page", () => {
    test("runs a full session and shows the summary", async ({ page }) => {
        await page.goto("/practice");

        await page.getByLabel("Problems").click();
        await page.getByRole("option", { name: "5 problems", exact: true }).click();
        await page.getByRole("button", { name: "Start" }).click();
        await expect(page.getByText(/Problem 1 of 5/)).toBeVisible();

        await page.getByRole("button", { name: "Hint" }).click();
        await expect(page.locator(".practice-hints__list li")).toHaveCount(1);

        for (let i = 0; i < 5; i++) {
            await expect(page.getByLabel("Your answer")).toBeEnabled({ timeout: 15_000 });
            await page.getByLabel("Your answer").fill("0");
            await page.getByRole("button", { name: "Check" }).click();
            await expect(page.locator("#practice-feedback")).not.toHaveText("");
        }

        await expect(page.getByRole("button", { name: "Start new session" })).toBeVisible();
        await expect(page.locator(".practice-chart canvas")).toBeVisible();
        await expect(page.getByText("Recent sessions")).toBeVisible();
    });

    test("saves custom sets and reviews mistakes", async ({ page }) => {
        await page.goto("/practice");

        await page.getByLabel("Set name").fill("Quick drills");
        await page.getByRole("button", { name: "Save set" }).click();
        await expect(page.getByText("Quick drills")).toBeVisible();

        await page.reload();
        await expect(page.getByText("Quick drills")).toBeVisible();

        await page.getByLabel("Problems").click();
        await page.getByRole("option", { name: "5 problems", exact: true }).click();
        await page.getByRole("button", { name: "Start" }).click();

        for (let i = 0; i < 5; i++) {
            await expect(page.getByLabel("Your answer")).toBeEnabled({ timeout: 15_000 });
            await page.getByLabel("Your answer").fill("zzz");
            await page.getByRole("button", { name: "Check" }).click();
            await expect(page.locator("#practice-feedback")).not.toHaveText("");
        }

        await expect(page.getByText("Mistake review")).toBeVisible();
        await expect(page.getByText(/due for review/)).toBeVisible();
        await expect(page.getByText("1-day streak")).toBeVisible();
    });
});
