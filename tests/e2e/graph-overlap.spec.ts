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

    // The tip clamp is applied on the animation frame after function-plot
    // mounts the readout, so poll until it settles instead of one instant read.
    await expect
        .poll(
            async () => {
                const box = await tip.boundingBox();
                const svg = await page.locator(".graph-plot__canvas svg").boundingBox();
                if (!box || !svg) return false;
                return (
                    box.x >= svg.x - 1 &&
                    box.x + box.width <= svg.x + svg.width + 1 &&
                    box.y >= svg.y - 1 &&
                    box.y + box.height <= svg.y + svg.height + 1
                );
            },
            { timeout: 15000 },
        )
        .toBe(true);
});
