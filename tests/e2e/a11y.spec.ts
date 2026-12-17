import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const path of [
    "/solve",
    "/graph",
    "/practice",
    "/formulas",
    "/tools",
    "/guide",
    "/about",
    "/notebook",
    "/quadratic-solver",
    "/de/solve",
]) {
    test(`${path} has no accessibility violations`, async ({ page }) => {
        // The formulas catalog is large and axe can take a while under load.
        test.setTimeout(90_000);
        await page.goto(path);
        await page.locator("h1").first().waitFor();
        const results = await new AxeBuilder({ page })
            // Fluent's Tabster focus sentinels are aria-hidden by design.
            .exclude("[data-tabster-dummy]")
            .analyze();
        expect(
            results.violations.map((violation) => ({
                id: violation.id,
                impact: violation.impact,
                nodes: violation.nodes.map((node) => ({
                    target: node.target.join(" "),
                    html: node.html,
                    why: node.failureSummary,
                })),
            })),
        ).toEqual([]);
    });
}
