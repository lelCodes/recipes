// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { POSTS } from "./posts";
import { cranberrySauceRecipe } from "./posts/cranberry-sauce";
import { planMinutes, planToSchedule } from "./components/recipe-timeline";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { BASE, pathFromLegacyHash, slugFromPath } from "./route";
import {
  BACK_LINK_DEFAULT_HREF,
  BACK_LINK_DEFAULT_LABEL,
  DEFAULT_THEME,
  THEMES,
} from "@lelcodes/ui";

const LICENSE_HREF = "https://github.com/lelCodes/recipes/blob/main/LICENSE";

const POST_PATH = "/recipes/cranberry-sauce/";

// RTL's automatic cleanup only runs under vitest `globals: true`; unmount
// explicitly so renders don't stack across tests.
afterEach(cleanup);

describe("routes", () => {
  it("uses the same base path as the build", () => {
    const config = readFileSync(resolve(__dirname, "../vite.config.ts"), "utf8");
    expect(config).toContain(`base: "${BASE}"`);
  });

  it("reads the slug from a post path under the base", () => {
    expect(slugFromPath("/recipes/cranberry-sauce/", "/recipes/")).toBe("cranberry-sauce");
    expect(slugFromPath("/recipes/cranberry-sauce", "/recipes/")).toBe("cranberry-sauce");
    expect(slugFromPath("/recipes/cranberry-sauce/index.html", "/recipes/")).toBe(
      "cranberry-sauce",
    );
    expect(slugFromPath("/recipes/", "/recipes/")).toBe("");
    expect(slugFromPath("/elsewhere/", "/recipes/")).toBe("");
  });

  it("maps old hash links to the post's own path", () => {
    expect(pathFromLegacyHash("#/cranberry-sauce", "/recipes/")).toBe("/recipes/cranberry-sauce/");
    expect(pathFromLegacyHash("#/", "/recipes/")).toBeNull();
    expect(pathFromLegacyHash("#top", "/recipes/")).toBeNull();
    expect(pathFromLegacyHash("", "/recipes/")).toBeNull();
  });
});

describe("POSTS", () => {
  it("lists posts newest first with unique slugs", () => {
    const dates = POSTS.map((p) => p.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    expect(new Set(POSTS.map((p) => p.slug)).size).toBe(POSTS.length);
  });
});

describe("cranberry sauce plan", () => {
  const plan = cranberrySauceRecipe.plan!;
  const schedule = planToSchedule(plan);

  it("numbers every chart item with a step from the steps table", () => {
    const stepCount = cranberrySauceRecipe.steps.filter((s) => !("section" in s)).length;
    expect(plan.map((s) => s.step)).toEqual(
      Array.from({ length: stepCount }, (_, i) => String(i + 1)),
    );
  });

  it("runs some prep during the pot's waiting time", () => {
    const waits = schedule.filter((i) => i.lane === "Pot" && i.passive);
    const prep = schedule.filter((i) => i.lane === "Prep");
    expect(prep.some((p) => waits.some((w) => p.start < w.end && w.start < p.end))).toBe(true);
  });

  it("states times that match the computed plan", () => {
    const total = planMinutes(plan);
    expect(cranberrySauceRecipe.totalTime).toBe(`${total} min`);
    const facts = Object.fromEntries(cranberrySauceRecipe.times!.map((t) => [t.label, t.value]));
    const minutes = (label: string) => Number(facts[label].replace(" min", ""));
    expect(minutes("Prep") + minutes("Cook") + minutes("Cool")).toBe(total);
  });
});

describe("App", () => {
  it("renders the back link with the package's default href and label", () => {
    render(<App />);
    const back = screen.getByRole("link", { name: BACK_LINK_DEFAULT_LABEL });
    expect(back.getAttribute("href")).toBe(BACK_LINK_DEFAULT_HREF);
  });

  it("applies the theme picked from the switcher to the document element", async () => {
    render(<App />);
    const picked = THEMES.find((t) => t.id !== DEFAULT_THEME)!;
    await userEvent.click(screen.getByRole("button", { name: picked.label }));
    expect(document.documentElement.dataset.theme).toBe(picked.id);
  });

  it("links this repo's own licence from the footer", () => {
    const { container } = render(<App />);
    const footer = container.querySelector("footer.credits")!;
    const hrefs = [...footer.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toContain(LICENSE_HREF);
  });

  it("lists every post on the index, linked to its own page", () => {
    render(<App path="/recipes/" />);
    expect(screen.getByRole("heading", { level: 1, name: "Recipes" })).toBeTruthy();
    for (const p of POSTS) {
      expect(screen.getByRole("link", { name: p.title }).getAttribute("href")).toBe(
        `/recipes/${p.slug}/`,
      );
    }
    expect(document.title).toBe("Recipes");
  });

  it("shows each post's total time and servings on the index", () => {
    const { container } = render(<App />);
    const facts = container.querySelector(".post-list-facts")!;
    expect([...facts.querySelectorAll("div")].map((d) => d.textContent)).toEqual([
      "Total27 min",
      "Serves8 to 10",
    ]);
    expect(container.querySelector(".post-list-lede")).toBeNull();
  });

  it("opens the Cranberry Sauce post with its recipe card", () => {
    render(<App path={POST_PATH} />);
    const article = screen.getByRole("article");
    expect(screen.getByRole("heading", { level: 1, name: "Cranberry Sauce" })).toBeTruthy();
    expect(article.querySelector("time")!.textContent).toBe("November 28, 2026");
    expect(article.querySelector(".blog-post-byline")!.textContent).toBe("Lauren Vu");
    const card = screen.getByRole("region", { name: "Cranberry Sauce" });
    expect(card.querySelectorAll(".recipe-card-ingredients li")).toHaveLength(8);
    expect(card.querySelectorAll("tbody tr:not(.recipe-card-section)")).toHaveLength(14);
    expect(card.querySelectorAll("tbody tr.recipe-card-section")).toHaveLength(0);
    expect(document.title).toBe("Cranberry Sauce | Recipes");
  });

  it("links a post back to the index", () => {
    render(<App path={POST_PATH} />);
    expect(screen.getByRole("link", { name: "← All recipes" }).getAttribute("href")).toBe(
      "/recipes/",
    );
  });

  it("shows the index for an unknown slug", () => {
    render(<App path="/recipes/no-such-post/" />);
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Recipes" })).toBeTruthy();
  });
});
