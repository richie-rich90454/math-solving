import { test, expect } from "@playwright/test";

test.describe("graph page", () => {
    test("plots the default function", async ({ page }) => {
        await page.goto("/graph");
        await expect(page.locator(".graph-plot__canvas svg").first()).toBeVisible();
    });

    test("plots multiple functions", async ({ page }) => {
        await page.goto("/graph");
        await page.getByLabel("Functions").fill("x^2, sin(x)");
        await page.getByRole("button", { name: "Plot" }).click();
        await expect(page.locator(".graph-plot__canvas svg").first()).toBeVisible();
    });

    test("rejects invalid ranges", async ({ page }) => {
        await page.goto("/graph");
        await page.getByLabel("X min").fill("10");
        await page.getByLabel("X max").fill("-10");
        await expect(page.getByText("Check the ranges")).toBeVisible();
    });

    test("draws its own axis labels", async ({ page }) => {
        await page.goto("/graph");
        await expect(page.locator(".graph-plot__axis--x")).toHaveText("x");
        await expect(page.locator(".graph-plot__axis--y")).toHaveText("y");
        await expect(page.locator(".graph-plot__canvas svg .axis .label")).toHaveCount(0);
    });

    test("adds a second expression", async ({ page }) => {
        await page.goto("/graph");
        await page.getByRole("button", { name: "Add expression" }).click();
        await expect(page.getByLabel("Expression 2", { exact: true })).toBeVisible();
    });

    test("removes an expression", async ({ page }) => {
        await page.goto("/graph");
        await page.getByRole("button", { name: "Add expression" }).click();
        await page.getByLabel("Remove expression 1").click();
        await expect(page.getByLabel("Expression 2", { exact: true })).toHaveCount(0);
        await expect(page.getByLabel("Functions")).toBeVisible();
    });

    test("toggles an expression", async ({ page }) => {
        await page.goto("/graph");
        const toggle = page.getByRole("checkbox", { name: "Show expression 1" });
        await expect(toggle).toBeChecked();
        await toggle.click();
        await expect(toggle).not.toBeChecked();
    });

    test("shows parameter sliders for a, b and c", async ({ page }) => {
        await page.goto("/graph");
        await page.getByLabel("Functions").fill("a*sin(b*x)");
        await page.getByRole("button", { name: "Plot" }).click();
        await expect(page.getByRole("slider", { name: "Parameter a" })).toBeVisible();
        await expect(page.getByRole("slider", { name: "Parameter b" })).toBeVisible();
    });

    test("plots an implicit equation", async ({ page }) => {
        await page.goto("/graph");
        await page.getByLabel("Functions").fill("x^2+y^2=25");
        await page.getByRole("button", { name: "Plot" }).click();
        await expect(page.locator(".graph-plot__canvas svg").first()).toBeVisible();
    });

    test("plots a polar curve", async ({ page }) => {
        await page.goto("/graph");
        await page.getByLabel("Functions").fill("r=1+cos(theta)");
        await page.getByRole("button", { name: "Plot" }).click();
        await expect(page.locator(".graph-plot__canvas svg").first()).toBeVisible();
    });

    test("detects numeric features", async ({ page }) => {
        await page.goto("/graph");
        await page.getByLabel("Functions").fill("x^2-4");
        await page.getByRole("button", { name: "Plot" }).click();
        await expect(page.locator(".graph-features__list li").first()).toBeVisible({
            timeout: 15000,
        });
    });

    test("fits a regression to csv data", async ({ page }) => {
        await page.goto("/graph");
        await page.getByLabel("CSV data").fill("1,2\n2,4\n3,6");
        await page.getByRole("button", { name: "Add data" }).click();
        await expect(page.getByText(/R²/)).toBeVisible();
    });

    test("zooms with the toolbar", async ({ page }) => {
        await page.goto("/graph");
        const xMin = page.getByLabel("X min");
        await expect(xMin).toHaveValue("-10");
        await page.getByRole("button", { name: "Zoom in" }).click();
        await expect(xMin).not.toHaveValue("-10");
    });

    test("keeps the range fields in sync with wheel zoom", async ({ page }) => {
        await page.goto("/graph");
        const canvas = page.locator(".graph-plot__canvas");
        await expect(canvas.locator("svg").first()).toBeVisible();
        const box = await canvas.boundingBox();
        expect(box).not.toBeNull();
        if (!box) return;
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.wheel(0, -240);
        await expect(page.getByLabel("X min")).not.toHaveValue("-10");
    });

    test("shades the correct half-plane for inequalities", async ({ page }) => {
        await page.goto("/graph");
        await page.getByLabel("Functions").fill("y < x");
        await page.getByRole("button", { name: "Plot" }).click();

        const below = page.locator('.graph-inequality-layer path[data-orientation="below"]');
        await expect(below).toBeVisible();
        const belowPath = await below.getAttribute("d");

        await page.getByLabel("Functions").fill("y > x");
        await page.getByRole("button", { name: "Plot" }).click();

        const above = page.locator('.graph-inequality-layer path[data-orientation="above"]');
        await expect(above).toBeVisible();
        const abovePath = await above.getAttribute("d");

        expect(belowPath).toBeTruthy();
        expect(abovePath).toBeTruthy();
        expect(abovePath).not.toBe(belowPath);
    });

    test("shades non-y inequalities as regions", async ({ page }) => {
        await page.goto("/graph");
        await page.getByLabel("Functions").fill("x^2 < 4");
        await page.getByRole("button", { name: "Plot" }).click();

        const region = page.locator('.graph-inequality-layer path[data-orientation="region"]');
        await expect(region).toBeVisible();
        expect(await region.getAttribute("d")).toContain("M ");
    });

    test("loads expressions handed off through the workspace", async ({ page }) => {
        await page.addInitScript(() => {
            sessionStorage.setItem(
                "kalveriel-workspace",
                JSON.stringify({
                    graph: { expressions: ["x^3"], revision: 1 },
                    practice: null,
                    split: "none",
                }),
            );
        });
        await page.goto("/graph");
        await expect(page.getByLabel("Functions")).toHaveValue("x^3");
    });

    test("opens an expression in Solve", async ({ page }) => {
        await page.goto("/graph");
        await page.getByLabel("Functions").fill("x^2-4");
        await page.getByRole("link", { name: "Open in Solve" }).click();
        await expect(page).toHaveURL(/\/solve\?q=x%5E2-4/);
        await expect(page.getByLabel("Math expression")).toHaveValue("x^2-4");
    });

    test("enters present mode and leaves it with Escape", async ({ page }) => {
        await page.goto("/graph");
        await page.getByRole("button", { name: "Present" }).click();
        const dialog = page.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(dialog).toHaveCount(0);
    });

    test("shades the area between x bounds and shows its value", async ({ page }) => {
        await page.goto("/graph");
        await page.getByRole("checkbox", { name: "Shade area" }).check();
        await expect(page.locator(".graph-area-layer path")).toBeVisible();
        await expect(page.getByText(/Area:/)).toBeVisible();
    });

    test("locks the trace readout", async ({ page }) => {
        await page.goto("/graph");
        await page.getByRole("button", { name: "Lock trace" }).click();
        await expect(page.getByRole("button", { name: "Unlock trace" })).toBeVisible();
    });

    test("sends geometry measurements to Solve", async ({ page }) => {
        await page.goto("/graph");
        const link = page.getByRole("link", { name: "Send to Solve" });
        await expect(link).toHaveAttribute("href", /\/solve\?q=/);
        await expect(page.getByText("Sides")).toBeVisible();
        await expect(page.getByText("Perimeter")).toBeVisible();
    });
});
