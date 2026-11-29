// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { POSTS } from "./posts";
import { cranberrySauceRecipe } from "./posts/cranberry-sauce";
import { slugFromHash } from "./use-hash-route";
import {
  BACK_LINK_DEFAULT_HREF,
  BACK_LINK_DEFAULT_LABEL,
  DEFAULT_THEME,
  THEMES,
} from "@lelcodes/ui";

const LICENSE_HREF = "https://github.com/lelCodes/recipes/blob/main/LICENSE";

function goTo(hash: string) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}

// RTL's automatic cleanup only runs under vitest `globals: true`; unmount
// explicitly so renders don't stack across tests.
afterEach(() => {
  cleanup();
  window.location.hash = "";
});

describe("slugFromHash", () => {
  it("reads the slug from a hash route", () => {
    expect(slugFromHash("#/cranberry-sauce")).toBe("cranberry-sauce");
    expect(slugFromHash("#cranberry-sauce/")).toBe("cranberry-sauce");
    expect(slugFromHash("#/")).toBe("");
    expect(slugFromHash("")).toBe("");
  });
});

describe("POSTS", () => {
  it("lists posts newest first with unique slugs", () => {
    const dates = POSTS.map((p) => p.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    expect(new Set(POSTS.map((p) => p.slug)).size).toBe(POSTS.length);
  });
});

describe("cranberry sauce schedule", () => {
  it("numbers every chart item with a step from the steps table", () => {
    const schedule = cranberrySauceRecipe.schedule!;
    const stepCount = cranberrySauceRecipe.steps.filter((s) => !("section" in s)).length;
    for (const item of schedule) {
      expect(item.step, item.label).toBeDefined();
      expect(Number(item.step)).toBeGreaterThanOrEqual(1);
      expect(Number(item.step)).toBeLessThanOrEqual(stepCount);
    }
    expect(new Set(schedule.map((i) => i.step)).size).toBe(stepCount);
  });
});

describe("cranberry sauce parallel work", () => {
  it("runs some prep during the pot's waiting time", () => {
    const schedule = cranberrySauceRecipe.schedule!;
    const waits = schedule.filter((i) => i.lane === "Pot" && i.passive);
    const prep = schedule.filter((i) => i.lane === "Prep");
    const overlaps = prep.some((p) => waits.some((w) => p.start < w.end && w.start < p.end));
    expect(overlaps).toBe(true);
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

  it("lists every post on the index, linked by hash", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1, name: "Recipes" })).toBeTruthy();
    for (const p of POSTS) {
      expect(screen.getByRole("link", { name: p.title }).getAttribute("href")).toBe(`#/${p.slug}`);
    }
    expect(document.title).toBe("Recipes");
  });

  it("shows each post's total time and servings on the index", () => {
    const { container } = render(<App />);
    const facts = container.querySelector(".post-list-facts")!;
    expect([...facts.querySelectorAll("div")].map((d) => d.textContent)).toEqual([
      "Total28 min",
      "Serves8 to 10",
    ]);
    expect(container.querySelector(".post-list-lede")).toBeNull();
  });

  it("opens the Cranberry Sauce post with its recipe card", () => {
    render(<App />);
    goTo("#/cranberry-sauce");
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

  it("returns to the index from a post", async () => {
    render(<App />);
    goTo("#/cranberry-sauce");
    expect(screen.getByRole("link", { name: "← All recipes" }).getAttribute("href")).toBe("#/");
    goTo("#/");
    expect(screen.queryByRole("article")).toBeNull();
  });

  it("shows the index for an unknown slug", () => {
    render(<App />);
    goTo("#/no-such-post");
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Recipes" })).toBeTruthy();
  });
});
