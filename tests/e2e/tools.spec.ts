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

    test("swaps converter units", async ({ page }) => {
        await page.goto("/#/tools");
        const units = page.locator("section[aria-labelledby='tool-units']");
        await units.getByRole("button", { name: "Swap units" }).click();
        await expect(units.locator(".tool-result")).toContainText("1 km = 1000 m");
    });

    test("lays out the converter controls without overlap", async ({ page }) => {
        await page.goto("/#/tools");
        const cells = page.locator("section[aria-labelledby='tool-units'] .tool-row > *");
        const from = (await cells.nth(0).boundingBox())!;
        const swap = (await cells.nth(1).boundingBox())!;
        const to = (await cells.nth(2).boundingBox())!;
        expect(from.x + from.width).toBeLessThanOrEqual(swap.x + 1);
        expect(swap.x + swap.width).toBeLessThanOrEqual(to.x + 1);
    });

    test("calculates statistics", async ({ page }) => {
        await page.goto("/#/tools");
        const stats = page.locator("section[aria-labelledby='tool-stats']");
        await stats.getByLabel("Numbers").fill("2, 4, 6");
        await stats.getByRole("button", { name: "Calculate" }).click();
        await expect(stats.locator(".tool-result")).toContainText("4");
    });

    test("keeps triangle inputs inside the card", async ({ page }) => {
        await page.goto("/#/tools");
        const section = page.locator("section[aria-labelledby='tool-triangle']");
        const card = (await section.boundingBox())!;
        const fields = section.locator(".tool-input-grid > *");
        const count = await fields.count();
        for (let i = 0; i < count; i++) {
            const box = (await fields.nth(i).boundingBox())!;
            expect(box.x + box.width).toBeLessThanOrEqual(card.x + card.width + 1);
        }
    });

    test("adds matrices", async ({ page }) => {
        await page.goto("/#/tools");
        const matrix = page.locator("section[aria-labelledby='tool-matrix']");
        await matrix.getByRole("button", { name: "Calculate" }).click();
        await expect(matrix.locator(".tool-result-matrix")).toBeVisible();
    });
});
