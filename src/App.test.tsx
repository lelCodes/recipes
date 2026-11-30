// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { POSTS } from "./posts";
import { ABOUT_PARAGRAPHS } from "./pages/about/about-text";
import { textOf } from "./seo";
import { stepLabels } from "./components/recipe-card/checkpoint-spans";
import { planMinutes, planToSchedule } from "./components/recipe-timeline";
import { existsSync, readFileSync } from "node:fs";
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

describe.each(POSTS.filter((p) => p.recipe?.plan).map((p) => [p.slug, p.recipe!] as const))(
  "%s plan",
  (_slug, recipe) => {
    const plan = recipe.plan!;
    const schedule = planToSchedule(plan);

    it("covers every table step exactly once, by number or range", () => {
      // Table labels in order: "1", "2", ... with lettered parts like "8a".
      const labels = stepLabels(recipe.steps)
        .map((l) => l.label)
        .filter(Boolean);
      const covered = plan.flatMap((s) => {
        const [from, to = from] = s.step.split("-");
        return labels.slice(labels.indexOf(from), labels.indexOf(to) + 1);
      });
      expect(covered).toEqual(labels);
    });

    it("runs some hands-on work during waiting time", () => {
      const waits = schedule.filter((i) => i.passive);
      const active = schedule.filter((i) => !i.passive && i.end > i.start);
      expect(active.some((p) => waits.some((w) => p.start < w.end && w.start < p.end))).toBe(true);
    });

    it("writes every step as one sentence with no period", () => {
      for (const step of recipe.steps) {
        if ("section" in step) continue;
        expect(textOf(step.action), textOf(step.action)).not.toMatch(/\./);
      }
    });

    it("never overlaps two bars in one lane", () => {
      const bars = schedule.filter((i) => i.end > i.start);
      for (const a of bars)
        for (const b of bars)
          if (a !== b && a.lane === b.lane)
            expect(a.start >= b.end || b.start >= a.end, `${a.label} / ${b.label}`).toBe(true);
    });

    it("states times that add up to the computed plan", () => {
      const total = planMinutes(plan);
      expect(recipe.totalTime).toBe(`${total} min`);
      const sum = recipe.times!.reduce((n, t) => n + Number(t.value.replace(" min", "")), 0);
      expect(sum).toBe(total);
    });
  },
);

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
    expect(screen.getByRole("heading", { level: 1, name: "Cooking Crumbles" })).toBeTruthy();
    for (const p of POSTS) {
      expect(screen.getByRole("link", { name: p.title }).getAttribute("href")).toBe(
        `/recipes/${p.slug}/`,
      );
    }
    expect(document.title).toBe("Cooking Crumbles");
  });

  it("shows each post's total time and servings on the index", () => {
    const { container } = render(<App />);
    const factsOf = (title: string) => {
      const item = screen.getByRole("link", { name: title }).closest("li")!;
      return [...item.querySelectorAll(".post-list-facts div")].map((d) => d.textContent);
    };
    expect(factsOf("Cranberry Sauce")).toEqual(["Total28 min", "Serves8 to 10"]);
    expect(factsOf("Japanese Sweet Potato Casserole")).toEqual(["Total60 min", "Serves6 to 8"]);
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
    expect(card.querySelectorAll("tbody tr:not(.recipe-card-section)")).toHaveLength(17);
    expect(card.querySelectorAll("tbody tr.recipe-card-section")).toHaveLength(0);
    expect(document.title).toBe("Cranberry Sauce | Cooking Crumbles");
  });

  it("shows the casserole photo with its NoteGPT note", () => {
    render(<App path="/recipes/japanese-sweet-potato-casserole/" />);
    const photo = screen.getByRole("img", { name: /Japanese sweet potato casserole/ });
    expect(photo.getAttribute("src")).toBe("/recipes/images/japanese-sweet-potato-casserole.jpg");
    const caption = photo.closest("figure")!.querySelector("figcaption")!;
    expect(caption.textContent).toBe("Photo cleaned up with NoteGPT. See the original.");
    expect(caption.querySelector("a")!.getAttribute("href")).toBe(
      "https://github.com/lelCodes/recipes/blob/main/photo-originals/japanese-sweet-potato-casserole_original.jpg",
    );
  });

  it("links each AI-cleaned photo to an original kept in the repo", () => {
    for (const post of POSTS) {
      if (!post.recipe?.photo) continue;
      expect(
        existsSync(resolve(__dirname, `../photo-originals/${post.slug}_original.jpg`)),
        post.slug,
      ).toBe(true);
    }
  });

  it("shows the site description under the title on the index", () => {
    const { container } = render(<App path="/recipes/" />);
    expect(container.querySelector(".site-tagline")!.textContent).toBe(
      "Simple recipes with minimal ingredients and Gantt charts for timing.",
    );
  });

  it("links to the About page from the index", () => {
    render(<App path="/recipes/" />);
    expect(screen.getByRole("link", { name: "About" }).getAttribute("href")).toBe(
      "/recipes/about/",
    );
  });

  it("shows the About page from recipe-md/about.md", () => {
    render(<App path="/recipes/about/" />);
    expect(screen.getByRole("heading", { level: 1, name: "About" })).toBeTruthy();
    const paragraphs = document.querySelectorAll(".about p");
    expect(paragraphs.length).toBe(ABOUT_PARAGRAPHS.length);
    expect(paragraphs[0].textContent).toMatch(/^My name is Ellie/);
    expect(screen.getByRole("link", { name: "← All recipes" }).getAttribute("href")).toBe(
      "/recipes/",
    );
    expect(document.title).toBe("About | Cooking Crumbles");
  });

  it("shows Celsius when hovering a temperature", () => {
    render(<App path="/recipes/japanese-sweet-potato-casserole/" />);
    const temps = [...document.querySelectorAll(".recipe-card-action data[value='350F']")];
    expect(temps.length).toBe(4);
    for (const t of temps) expect(t.getAttribute("title")).toBe("177°C");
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
    expect(screen.getByRole("heading", { level: 1, name: "Cooking Crumbles" })).toBeTruthy();
  });
});
