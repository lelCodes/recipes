import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { cranberrySauce } from "./posts/cranberry-sauce";
import { japaneseSweetPotatoCasserole } from "./posts/japanese-sweet-potato-casserole";
import { render, routes, sitemap } from "./entry-server";
import { headTags, isoDuration, pageMeta, recipeJsonLd, textOf } from "./seo";

describe("textOf", () => {
  it("flattens markup to plain text", () => {
    expect(
      textOf(
        <>
          1 cup <strong>sugar</strong>, {2} {null} {false}
        </>,
      ),
    ).toBe("1 cup sugar, 2  ");
  });
});

describe("isoDuration", () => {
  it("converts minutes to the Recipe data duration format", () => {
    expect(isoDuration("28 min")).toBe("PT28M");
    expect(isoDuration("about an hour")).toBeUndefined();
    expect(isoDuration(undefined)).toBeUndefined();
  });
});

describe("recipeJsonLd", () => {
  const data = recipeJsonLd(cranberrySauce, cranberrySauce.recipe!);

  it("describes the recipe in schema.org Recipe form", () => {
    expect(data["@type"]).toBe("Recipe");
    expect(data.name).toBe("Cranberry Sauce");
    expect(data.author).toEqual({ "@type": "Person", name: "Lauren Vu" });
    expect(data.url).toBe("https://lelcodes.github.io/recipes/cranberry-sauce/");
    expect([data.prepTime, data.cookTime, data.totalTime]).toEqual(["PT4M", "PT19M", "PT28M"]);
    expect(data.recipeYield).toBe("8 to 10 servings");
  });

  it("lists ingredients and steps as plain text", () => {
    expect(data.recipeIngredient).toContain("1+ cup orange juice with pulp");
    expect(data.recipeInstructions).toHaveLength(17);
    expect(data.recipeInstructions[0]).toEqual({
      "@type": "HowToStep",
      text: "Rinse the cranberries",
    });
    expect(data.recipeInstructions[10].text).toContain(
      "Lower the heat if it starts to bubble over",
    );
  });
});

describe("photo in Recipe data", () => {
  it("points Recipe data and the share preview at the photo", () => {
    const data = recipeJsonLd(japaneseSweetPotatoCasserole, japaneseSweetPotatoCasserole.recipe!);
    const url = "https://lelcodes.github.io/recipes/images/japanese-sweet-potato-casserole.jpg";
    expect(data.image).toEqual([url]);
    expect(headTags(pageMeta(japaneseSweetPotatoCasserole))).toContain(
      `<meta property="og:image" content="${url}" />`,
    );
    expect(recipeJsonLd(cranberrySauce, cranberrySauce.recipe!).image).toEqual([
      "https://lelcodes.github.io/recipes/images/cranberry-sauce.jpg",
    ]);
  });
});

describe("pageMeta and headTags", () => {
  it("gives each post its own title, summary, and canonical address", () => {
    const meta = pageMeta(cranberrySauce);
    expect(meta.title).toBe("Cranberry Sauce | Cooking Crumbles");
    expect(meta.canonical).toBe("https://lelcodes.github.io/recipes/cranberry-sauce/");
    expect(meta.description.length).toBeLessThanOrEqual(160);
  });

  it("escapes values so they cannot break out of their tags", () => {
    const tags = headTags({
      title: "t",
      description: 'a "quote" <b>',
      canonical: "https://x/",
      jsonLd: { name: "</script><script>alert(1)" },
    });
    expect(tags).toContain('content="a &quot;quote&quot; &lt;b&gt;"');
    expect(tags).not.toContain("</script><script>");
    expect(tags).toContain("\\u003c/script>");
  });
});

describe("prerender", () => {
  it("renders every route, with the post page complete", () => {
    expect(routes()).toEqual([
      "/recipes/",
      "/recipes/about/",
      "/recipes/japanese-sweet-potato-casserole/",
      "/recipes/cranberry-sauce/",
    ]);
    const page = render("/recipes/cranberry-sauce/");
    expect(page.title).toBe("Cranberry Sauce | Cooking Crumbles");
    expect(page.html).toContain("recipe-timeline");
    expect(page.html).toContain("Rinse");
    expect(page.head).toContain('<script type="application/ld+json">');
  });

  it("leaves the description to each page, so none is duplicated", () => {
    const template = readFileSync(resolve(__dirname, "../index.html"), "utf8");
    expect(template).not.toContain('name="description"');
  });

  it("renders the index without Recipe data", () => {
    const page = render("/recipes/");
    expect(page.title).toBe("Cooking Crumbles");
    expect(page.head).not.toContain("ld+json");
  });

  it("lists every page in the sitemap", () => {
    const xml = sitemap();
    expect(xml).toContain("<loc>https://lelcodes.github.io/recipes/</loc>");
    expect(xml).toContain(
      "<loc>https://lelcodes.github.io/recipes/cranberry-sauce/</loc><lastmod>2026-11-28</lastmod>",
    );
  });
});
