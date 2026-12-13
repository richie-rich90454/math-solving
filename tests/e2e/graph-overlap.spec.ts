import { test, expect } from "@playwright/test";

test("keeps the coordinate tip inside the plot", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/graph");
    await page.locator(".graph-plot__canvas svg").first().waitFor();
    const canvas = await page.locator(".graph-plot__canvas").boundingBox();
    expect(canvas).not.toBeNull();
    if (!canvas) return;

    await page.mouse.move(canvas.x + canvas.width - 20, canvas.y + 30);
    const tip = page.locator(".tip .inner-tip text");
    await expect(tip).toBeVisible();

    const tipBox = await tip.boundingBox();
    const svgBox = await page.locator(".graph-plot__canvas svg").boundingBox();
    expect(tipBox).not.toBeNull();
    expect(svgBox).not.toBeNull();
    if (!tipBox || !svgBox) return;

    expect(tipBox.x).toBeGreaterThanOrEqual(svgBox.x - 1);
    expect(tipBox.x + tipBox.width).toBeLessThanOrEqual(svgBox.x + svgBox.width + 1);
    expect(tipBox.y).toBeGreaterThanOrEqual(svgBox.y - 1);
    expect(tipBox.y + tipBox.height).toBeLessThanOrEqual(svgBox.y + svgBox.height + 1);
});
