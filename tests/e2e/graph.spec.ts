import { test, expect } from "@playwright/test";

test.describe("graph page", () => {
    test("plots the default function", async ({ page }) => {
        await page.goto("/#/graph");
        await expect(page.locator(".graph-plot__canvas svg").first()).toBeVisible();
    });

    test("plots multiple functions", async ({ page }) => {
        await page.goto("/#/graph");
        await page.getByLabel("Functions").fill("x^2, sin(x)");
        await page.getByRole("button", { name: "Plot" }).click();
        await expect(page.locator(".graph-plot__canvas svg").first()).toBeVisible();
    });

    test("rejects invalid ranges", async ({ page }) => {
        await page.goto("/#/graph");
        await page.getByLabel("X min").fill("10");
        await page.getByLabel("X max").fill("-10");
        await expect(page.getByText("Check the ranges")).toBeVisible();
    });
});
