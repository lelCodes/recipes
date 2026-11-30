import { test, expect } from "@playwright/test";
import { defineSeSmoke } from "@lelcodes/ui/se-smoke";

defineSeSmoke({ path: "/recipes/" });

test.describe("prerendered post page", () => {
  test("serves the recipe and its Recipe data without running scripts", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/recipes/cranberry-sauce/");
    await expect(page.getByRole("heading", { level: 1, name: "Cranberry Sauce" })).toBeVisible();
    const data = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
    expect(data["@type"]).toBe("Recipe");
    expect(await page.title()).toBe("Cranberry Sauce | Recipes");
    await context.close();
  });
});
