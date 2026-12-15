import { test, expect } from "@playwright/test";

test.describe("app shell", () => {
    test("persists the theme across reloads", async ({ page }) => {
        await page.goto("/solve");
        await page.getByRole("button", { name: "Toggle theme" }).click();
        await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
        await page.reload();
        await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    });

    test("opens the scan panel", async ({ page }) => {
        await page.goto("/solve");
        await page.getByRole("tab", { name: "Scan" }).click();
        await expect(
            page.getByRole("button", { name: "Take photo or choose image" }),
        ).toBeVisible();
    });

    test("draws and clears handwriting", async ({ page }) => {
        await page.goto("/solve");
        await page.getByRole("tab", { name: "Handwrite" }).click();
        const canvas = page.locator(".ink-canvas__canvas");
        await expect(canvas).toBeVisible();
        const box = (await canvas.boundingBox())!;
        await page.mouse.move(box.x + 40, box.y + 40);
        await page.mouse.down();
        await page.mouse.move(box.x + 140, box.y + 120, { steps: 6 });
        await page.mouse.up();
        await expect(page.locator(".ink-canvas__svg path")).toHaveCount(1);
        await page.locator(".ink-panel").getByRole("button", { name: "Clear" }).click();
        await expect(page.locator(".ink-canvas__svg path")).toHaveCount(0);
    });

    test("sets a title and description per page", async ({ page }) => {
        await page.goto("/solve");
        await expect(page).toHaveTitle(/Math Solver with Steps/);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
            "href",
            /\/math-solving\/solve$/,
        );
        await page.goto("/tools");
        await expect(page).toHaveTitle(/Math Tools/);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
            "content",
            /matrices/,
        );
    });

    test("keeps the bottom tabs usable on a narrow phone", async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        await page.goto("/solve");
        const tabs = page.locator(".bottom-tabs").getByRole("link");
        await expect(tabs.first()).toBeVisible();
        const count = await tabs.count();
        expect(count).toBeGreaterThan(1);
        // Every tab must be reachable, not clipped by the bar.
        for (let index = 0; index < count; index++) {
            await tabs.nth(index).scrollIntoViewIfNeeded();
            await expect(tabs.nth(index)).toBeVisible();
        }
        await page.locator(".bottom-tabs").getByRole("link", { name: "Tools" }).click();
        await expect(page.getByRole("heading", { name: "Tools" })).toBeVisible();
    });

    test("resets the content scroll when navigating", async ({ page }) => {
        await page.goto("/formulas");
        await expect(page.getByRole("heading", { name: "Formulas", exact: true })).toBeVisible();
        const main = page.locator(".app-main");
        await main.evaluate((element) => element.scrollTo(0, 600));
        expect(await main.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
        await page.locator(".sidebar").getByRole("link", { name: "Tools" }).click();
        await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBe(0);
    });

    test("jumps to a page from the command palette", async ({ page }) => {
        await page.goto("/solve");
        await page.getByLabel("Math expression").waitFor();
        await page.keyboard.press("Control+k");
        await page.getByPlaceholder("Jump to a page").fill("Formulas");
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(/\/formulas$/);
        await expect(page.getByRole("heading", { name: "Formulas", exact: true })).toBeVisible();
    });

    test("evaluates arithmetic and unit conversions in the command palette", async ({ page }) => {
        await page.goto("/solve");
        await page.getByLabel("Math expression").waitFor();
        await page.keyboard.press("Control+k");
        const input = page.getByPlaceholder("Jump to a page");

        await input.fill("2 + 3 * 4");
        await expect(page.getByRole("option", { name: /2 \+ 3 \* 4 = 14/ })).toBeVisible();

        await input.fill("1 km in m");
        await expect(page.getByRole("option", { name: /1 km in m = 1,?000 m/ })).toBeVisible();
    });

    test("changes the text size", async ({ page }) => {
        await page.goto("/solve");
        await page.getByLabel("Math expression").fill("x^2");
        const block = page.locator(".math-block").first();
        const before = parseFloat(await block.evaluate((el) => getComputedStyle(el).fontSize));
        await page.getByRole("button", { name: "Text size" }).click();
        await page.getByText("Large", { exact: true }).click();
        await expect
            .poll(async () =>
                parseFloat(await block.evaluate((el) => getComputedStyle(el).fontSize)),
            )
            .toBeGreaterThan(before);
    });

    test("reads a scanned image", async ({ page }) => {
        test.setTimeout(120_000);
        await page.goto("/solve");
        await page.getByRole("tab", { name: "Scan" }).click();
        await page.getByRole("button", { name: "Take photo or choose image" }).click();

        const dataUrl = await page.evaluate(() => {
            const canvas = document.createElement("canvas");
            canvas.width = 400;
            canvas.height = 160;
            const ctx = canvas.getContext("2d")!;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, 400, 160);
            ctx.fillStyle = "#000000";
            ctx.font = "bold 96px Arial";
            ctx.textBaseline = "middle";
            ctx.fillText("2+3", 90, 84);
            return canvas.toDataURL("image/png");
        });

        await page.locator("input[type=file]").setInputFiles({
            name: "problem.png",
            mimeType: "image/png",
            buffer: Buffer.from(dataUrl.split(",")[1]!, "base64"),
        });

        const recognized = page.getByRole("textbox", { name: "Recognized text" });
        await expect(recognized).not.toHaveValue("", { timeout: 90_000 });
        await page.getByRole("button", { name: "Insert", exact: true }).click();
        await expect
            .poll(() => page.getByLabel("Math expression").inputValue(), { timeout: 30_000 })
            .not.toBe("");
    });
});
