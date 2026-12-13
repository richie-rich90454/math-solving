import { test, expect } from "@playwright/test";

test.describe("tools page", () => {
    test("shows all six tools", async ({ page }) => {
        await page.goto("/#/tools");
        for (const name of [
            "Unit converter",
            "Triangle solver",
            "System solver",
            "Statistics calculator",
            "Matrix calculator",
            "Equation rearranger",
        ]) {
            await expect(page.getByRole("heading", { name })).toBeVisible();
        }
    });

    test("converts units live", async ({ page }) => {
        await page.goto("/#/tools");
        await page.getByLabel("Value").first().fill("2");
        await expect(page.locator(".tool-result").first()).toContainText("2 m = 0.002 km");
    });

    test("solves a triangle", async ({ page }) => {
        await page.goto("/#/tools");
        const triangle = page.locator("section[aria-labelledby='tool-triangle']");
        await triangle.getByLabel("Side a").fill("3");
        await triangle.getByLabel("Side b").fill("4");
        await triangle.getByLabel("Side c").fill("5");
        await triangle.getByRole("button", { name: "Solve" }).click();
        await expect(triangle.locator(".tool-result")).toContainText("a = 3");
    });

    test("rearranges an equation", async ({ page }) => {
        await page.goto("/#/tools");
        const rearranger = page.locator("section[aria-labelledby='tool-rearrange']");
        await rearranger.getByLabel("Equation").fill("2x + 3y = 6");
        await rearranger.getByLabel("Variable").fill("y");
        await rearranger.getByRole("button", { name: "Solve" }).click();
        await expect(rearranger.locator(".tool-result")).toContainText("y =");
    });

    test("solves a linear system", async ({ page }) => {
        await page.goto("/#/tools");
        const system = page.locator("section[aria-labelledby='tool-system']");
        await system.getByRole("button", { name: "Solve" }).click();
        await expect(system.locator(".tool-result").first()).toContainText("x = 1");
    });
});
