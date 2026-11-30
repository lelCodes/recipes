/// <reference lib="dom" />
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
    expect(await page.title()).toBe("Cranberry Sauce | Cooking Crumbles");
    await context.close();
  });
});

test.describe("recipe timeline width", () => {
  for (const width of [1024, 1280, 1600]) {
    test(`fits the card without sideways scrolling at ${width}px`, async ({ browser }) => {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      for (const slug of ["cranberry-sauce", "japanese-sweet-potato-casserole"]) {
        await page.goto(`/recipes/${slug}/`);
        const box = page.locator(".recipe-timeline-scroll");
        await expect(box).toBeVisible();
        const overflow = await box.evaluate((el) => el.scrollWidth - el.clientWidth);
        expect(overflow, slug).toBe(0);
      }
      await page.close();
    });
  }
});

test.describe("recipe timeline labels", () => {
  for (const width of [1024, 1280, 1600]) {
    test(`no leader line crosses another label at ${width}px`, async ({ browser }) => {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      for (const slug of ["cranberry-sauce", "japanese-sweet-potato-casserole"]) {
        await page.goto(`/recipes/${slug}/`);
        await page.waitForLoadState("networkidle");
        const crossings = await page.evaluate(() => {
          const callouts = [...document.querySelectorAll(".recipe-timeline-callout")];
          const out: string[] = [];
          for (const line of callouts) {
            const box = line.getBoundingClientRect();
            const x = line.classList.contains("recipe-timeline-callout-left")
              ? box.right
              : box.left;
            for (const other of callouts) {
              if (other === line) continue;
              const text = other
                .querySelector(".recipe-timeline-callout-text")!
                .getBoundingClientRect();
              const inX = text.left + 1 < x && x < text.right - 1;
              const inY = text.top < box.bottom - 1 && box.top + 1 < text.bottom;
              if (inX && inY) out.push(`${line.textContent} crosses ${other.textContent}`);
            }
          }
          return out;
        });
        expect(crossings, slug).toEqual([]);
      }
      await page.close();
    });
  }
});

test.describe("vertical timeline", () => {
  for (const width of [375, 800]) {
    test(`stacks labels without overlap and fits the page at ${width}px`, async ({ browser }) => {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      for (const slug of ["cranberry-sauce", "japanese-sweet-potato-casserole"]) {
        await page.goto(`/recipes/${slug}/`);
        await page.waitForLoadState("networkidle");
        // The Gantt chart starts collapsed below 1024px.
        await expect(page.locator(".recipe-card-gantt")).not.toHaveAttribute("open");
        await page.locator(".recipe-card-gantt > summary").click();
        await expect(page.locator(".recipe-timeline-vertical")).toBeVisible();
        // Labels are re-laid out once their drawn heights are measured.
        await expect
          .poll(
            () =>
              page.evaluate(() => {
                const boxes = [...document.querySelectorAll(".vt-label")].map((l) =>
                  l.getBoundingClientRect(),
                );
                let n = 0;
                for (let i = 1; i < boxes.length; i++)
                  if (boxes[i].top < boxes[i - 1].bottom - 1) n++;
                return n;
              }),
            { message: slug },
          )
          .toBe(0);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, slug).toBe(0);
      }
      await page.close();
    });
  }
});
