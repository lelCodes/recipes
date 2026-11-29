// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { isSingleWhere, ruleBody, selectorsOf } from "../../test-support/css-rules";
import { RecipeCard } from "../recipe-card";
import { BlogPost } from "./BlogPost";
import { formatPostDate } from "./format-post-date";

const css = readFileSync(resolve(__dirname, "blog-post.css"), "utf8");

afterEach(cleanup);

describe("formatPostDate", () => {
  it("formats an ISO date as a long calendar date with no timezone shift", () => {
    expect(formatPostDate("2026-11-28", "en-US")).toBe("November 28, 2026");
    expect(formatPostDate("2026-01-01", "en-US")).toBe("January 1, 2026");
  });

  it("returns a non-ISO string unchanged", () => {
    expect(formatPostDate("Thanksgiving 2025")).toBe("Thanksgiving 2025");
  });
});

describe("BlogPost", () => {
  it("imports its own skin, since a barrel side-effect import gets tree-shaken", () => {
    const source = readFileSync(resolve(__dirname, "BlogPost.tsx"), "utf8");
    expect(source).toContain('import "./blog-post.css"');
  });

  it("renders an article with the title as its h1 and the body after the header", () => {
    render(
      <BlogPost title="Cranberry Sauce">
        <p>Body</p>
      </BlogPost>,
    );
    const article = screen.getByRole("article");
    expect(article.className).toBe("blog-post");
    expect(screen.getByRole("heading", { level: 1, name: "Cranberry Sauce" })).toBeTruthy();
    expect(article.querySelector(".blog-post-body")!.textContent).toBe("Body");
  });

  it("shows date and byline joined by a hidden separator", () => {
    const { container } = render(
      <BlogPost title="T" date="2026-11-28" byline="Lauren Vu" locale="en-US" />,
    );
    const time = container.querySelector("time")!;
    expect(time.getAttribute("datetime")).toBe("2026-11-28");
    expect(time.textContent).toBe("November 28, 2026");
    expect(container.querySelector(".blog-post-byline")!.textContent).toBe("Lauren Vu");
    expect(container.querySelector(".blog-post-separator")!.getAttribute("aria-hidden")).toBe(
      "true",
    );
  });

  it("shows only the date when there is no byline", () => {
    const { container } = render(<BlogPost title="T" date="2026-11-28" />);
    expect(container.querySelector("time")).toBeTruthy();
    expect(container.querySelector(".blog-post-separator")).toBeNull();
    expect(container.querySelector(".blog-post-byline")).toBeNull();
  });

  it("shows only the byline when there is no date", () => {
    const { container } = render(<BlogPost title="T" byline="Lauren Vu" />);
    expect(container.querySelector("time")).toBeNull();
    expect(container.querySelector(".blog-post-separator")).toBeNull();
    expect(container.querySelector(".blog-post-meta")!.textContent).toBe("Lauren Vu");
  });

  it("omits meta and lede when none are given or they are empty", () => {
    const { container } = render(<BlogPost title="T" byline="" lede="" />);
    expect(container.querySelector(".blog-post-meta")).toBeNull();
    expect(container.querySelector(".blog-post-lede")).toBeNull();
  });

  it("renders a lede under the title", () => {
    const { container } = render(<BlogPost title="T" lede="A short summary" />);
    expect(container.querySelector(".blog-post-lede")!.textContent).toBe("A short summary");
  });

  it("hosts a RecipeCard as a named region inside the body", () => {
    render(
      <BlogPost title="Post">
        <RecipeCard recipe={{ title: "Sauce", ingredients: ["a"], steps: [{ action: "x" }] }} />
      </BlogPost>,
    );
    const region = screen.getByRole("region", { name: "Sauce" });
    expect(region.parentElement!.className).toBe("blog-post-body");
  });

  it("keeps a caller's class and attributes", () => {
    render(<BlogPost title="T" className="wide" id="p1" lang="en" />);
    const article = screen.getByRole("article");
    expect(article.className).toBe("blog-post wide");
    expect(article.id).toBe("p1");
    expect(article.getAttribute("lang")).toBe("en");
  });
});

describe("blog-post.css", () => {
  it("keeps every selector at zero specificity so caller classes win", () => {
    const selectors = selectorsOf(css);
    expect(selectors.length).toBeGreaterThan(0);
    for (const s of selectors) expect(isSingleWhere(s), s).toBe(true);
  });

  it("justifies body prose with hyphenation", () => {
    const prose = ruleBody(
      css,
      ":where(.blog-post-body > p, .blog-post-body > ul > li, .blog-post-body > ol > li)",
    );
    expect(prose).toContain("text-align: justify");
    expect(prose).toContain("hyphens: auto");
  });

  it("keeps images inside the column", () => {
    const media = ruleBody(css, ":where(.blog-post-body img, .blog-post-body video)");
    expect(media).toContain("max-width: 100%");
    expect(media).toContain("height: auto");
  });

  it("spaces an embedded card like prose", () => {
    expect(ruleBody(css, ":where(.blog-post-body > .card)")).toContain("margin: 1.5rem 0");
  });
});
