// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { isSingleWhere, ruleBody, selectorsOf } from "../../test-support/css-rules";
import { RecipeCard, type Recipe } from "./RecipeCard";

const css = readFileSync(resolve(__dirname, "recipe-card.css"), "utf8");

afterEach(cleanup);

const cranberry: Recipe = {
  title: "Cranberry Sauce",
  totalTime: "30 min",
  times: [
    { label: "Prep", value: "5 min" },
    { label: "Cook", value: "20 min" },
  ],
  servings: "6",
  ingredients: ["1 bag cranberries", "1 cup sugar"],
  steps: [{ action: "Combine in pot" }, { checkpoint: "When simmering", action: "Add cinnamon" }],
  notes: ["Keeps a week"],
};

function bodyRows() {
  return within(screen.getByRole("table")).getAllByRole("row").slice(1);
}

describe("RecipeCard", () => {
  it("imports its own skin, since a barrel side-effect import gets tree-shaken", () => {
    const source = readFileSync(resolve(__dirname, "RecipeCard.tsx"), "utf8");
    expect(source).toContain('import "./recipe-card.css"');
  });

  it("renders a Card region named by the recipe title", () => {
    render(<RecipeCard recipe={cranberry} />);
    const region = screen.getByRole("region", { name: "Cranberry Sauce" });
    expect(region.className).toBe("card recipe-card");
    expect(screen.getByRole("heading", { name: "Cranberry Sauce", level: 2 })).toBeTruthy();
  });

  it("puts subheadings one level under the title", () => {
    render(<RecipeCard recipe={cranberry} headingLevel={3} />);
    for (const name of ["Ingredients", "Steps", "Notes"]) {
      expect(screen.getByRole("heading", { name, level: 4 })).toBeTruthy();
    }
  });

  it("caps subheadings at h6", () => {
    render(<RecipeCard recipe={cranberry} headingLevel={6} />);
    expect(screen.getByRole("heading", { name: "Steps", level: 6 })).toBeTruthy();
  });

  it("shows total, each time, and servings as labelled facts", () => {
    const { container } = render(<RecipeCard recipe={cranberry} />);
    const facts = [...container.querySelectorAll(".recipe-card-fact")].map((f) => f.textContent);
    expect(facts).toEqual(["Total30 min", "Prep5 min", "Cook20 min", "Serves6"]);
  });

  it("omits the facts list when the recipe has none", () => {
    const { container } = render(
      <RecipeCard recipe={{ title: "T", ingredients: ["a"], steps: [{ action: "x" }] }} />,
    );
    expect(container.querySelector(".recipe-card-facts")).toBeNull();
    expect(container.querySelector(".recipe-card-notes")).toBeNull();
  });

  it("lists ingredients in order", () => {
    const { container } = render(<RecipeCard recipe={cranberry} />);
    const items = [...container.querySelectorAll(".recipe-card-ingredients li")];
    expect(items.map((li) => li.textContent)).toEqual(["1 bag cranberries", "1 cup sugar"]);
  });

  it("renders ingredient groups under their names", () => {
    const { container } = render(
      <RecipeCard
        recipe={{
          title: "T",
          ingredients: [{ group: "Topping", items: ["pecans", "marshmallows"] }],
          steps: [{ action: "x" }],
        }}
      />,
    );
    const group = container.querySelector(".recipe-card-group")!;
    expect(group.querySelector(".recipe-card-group-name")!.textContent).toBe("Topping");
    expect(group.querySelectorAll("li")).toHaveLength(2);
    expect(container.querySelectorAll(".recipe-card-ingredients")).toHaveLength(1);
  });

  it("numbers steps and adds a When column when any step has a checkpoint", () => {
    render(<RecipeCard recipe={cranberry} />);
    const headers = within(screen.getByRole("table")).getAllByRole("columnheader");
    expect(headers.map((h) => h.textContent)).toEqual(["Step", "When", "Action"]);
    expect(bodyRows().map((r) => r.textContent)).toEqual([
      "1Combine in pot",
      "2When simmeringAdd cinnamon",
    ]);
  });

  it("drops the When column when no step has a checkpoint", () => {
    render(<RecipeCard recipe={{ ...cranberry, steps: [{ action: "Stir" }] }} />);
    const headers = within(screen.getByRole("table")).getAllByRole("columnheader");
    expect(headers.map((h) => h.textContent)).toEqual(["Step", "Action"]);
  });

  it("keeps section rows and labelled steps out of the count", () => {
    render(
      <RecipeCard
        recipe={{
          title: "Stuffing",
          ingredients: ["bread"],
          steps: [
            { section: "Bread prep" },
            { label: "1a", checkpoint: "Day before", action: "Cube and dry" },
            { label: "OR 1b", checkpoint: "Same day", action: "Toast" },
            { section: "Day of cooking" },
            { action: "Preheat" },
          ],
        }}
      />,
    );
    const rows = bodyRows();
    expect(rows.map((r) => r.textContent)).toEqual([
      "Bread prep",
      "1aDay beforeCube and dry",
      "OR 1bSame dayToast",
      "Day of cooking",
      "1Preheat",
    ]);
    const section = within(rows[0]).getByRole("columnheader");
    expect(section.getAttribute("colspan")).toBe("3");
    expect(section.getAttribute("scope")).toBe("colgroup");
  });

  it("spans section rows over two columns without checkpoints", () => {
    render(
      <RecipeCard
        recipe={{ title: "T", ingredients: ["a"], steps: [{ section: "S" }, { action: "x" }] }}
      />,
    );
    expect(within(bodyRows()[0]).getByRole("columnheader").getAttribute("colspan")).toBe("2");
  });

  it("keeps inline markup for bold ingredients and highlighted actions", () => {
    render(
      <RecipeCard
        recipe={{
          title: "T",
          ingredients: ["a"],
          steps: [
            {
              action: (
                <>
                  <mark>Add</mark> <strong>cinnamon</strong>
                </>
              ),
            },
          ],
        }}
      />,
    );
    const action = document.querySelector(".recipe-card-action")!;
    expect(action.querySelector("mark")!.textContent).toBe("Add");
    expect(action.querySelector("strong")!.textContent).toBe("cinnamon");
  });

  it("draws the plan's timeline in a Gantt chart section above the steps", () => {
    const { container } = render(
      <RecipeCard
        recipe={{
          ...cranberry,
          plan: [{ id: "combine", lane: "Pot", step: "1", label: "Combine", minutes: 5 }],
        }}
      />,
    );
    const gantt = container.querySelector("details.recipe-card-gantt")!;
    expect(gantt.querySelector("summary")!.textContent).toBe("Gantt chart");
    expect(gantt.querySelector(".recipe-timeline")).not.toBeNull();
    expect(gantt.hasAttribute("open")).toBe(true);
    expect(gantt.closest(".recipe-card-overview")!.nextElementSibling!.textContent).toBe("Steps");
  });

  it("omits the timeline when there is no plan", () => {
    const { container } = render(<RecipeCard recipe={cranberry} />);
    expect(container.querySelector(".recipe-timeline")).toBeNull();
  });

  it("shows a step's note on its own line under the action", () => {
    render(
      <RecipeCard
        recipe={{
          title: "T",
          ingredients: ["a"],
          steps: [{ action: "Simmer", note: "Watch for overflow" }, { action: "Serve" }],
        }}
      />,
    );
    const notes = document.querySelectorAll(".recipe-card-note");
    expect(notes).toHaveLength(1);
    expect(notes[0].textContent).toBe("⚠ Watch for overflow");
    expect(notes[0].parentElement!.className).toBe("recipe-card-action");
  });

  it("hides its title inside a page that already shows it, keeping the card named", () => {
    render(<RecipeCard recipe={cranberry} showTitle={false} />);
    expect(screen.queryByRole("heading", { name: "Cranberry Sauce" })).toBeNull();
    expect(screen.getByRole("region", { name: "Cranberry Sauce" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Ingredients", level: 2 })).toBeTruthy();
  });

  describe("top section", () => {
    const photo = { src: "/p.jpg", alt: "Dish", credit: "Photo cleaned up with NoteGPT." };

    it("puts the ingredients beside the photo when there is no paragraph", () => {
      const { container } = render(<RecipeCard recipe={{ ...cranberry, photo }} />);
      const top = container.querySelector(".recipe-card-top")!;
      expect(top.className).toBe("recipe-card-top recipe-card-top-photo recipe-card-top-no-intro");
      expect(top.querySelector(".recipe-card-lead .recipe-card-ingredients")).toBeTruthy();
      expect(top.lastElementChild!.className).toBe("recipe-card-photo");
      expect(screen.getAllByRole("heading", { name: "Ingredients" })).toHaveLength(1);
    });

    it("stacks the paragraph and ingredients on the left, beside the photo", () => {
      const { container } = render(
        <RecipeCard recipe={{ ...cranberry, photo, intro: <p>My favourite side.</p> }} />,
      );
      const top = container.querySelector(".recipe-card-top")!;
      expect(top.className).toBe("recipe-card-top recipe-card-top-photo");
      expect([...top.children].map((c) => c.className)).toEqual([
        "recipe-card-intro",
        "recipe-card-rest",
        "recipe-card-photo",
      ]);
      expect(top.querySelector(".recipe-card-rest .recipe-card-ingredients")).toBeTruthy();
      expect(screen.getAllByRole("heading", { name: "Ingredients" })).toHaveLength(1);
    });

    it("shows a paragraph without a photo in one column", () => {
      const { container } = render(
        <RecipeCard recipe={{ ...cranberry, intro: <p>Short story.</p> }} />,
      );
      expect(container.querySelector(".recipe-card-top")!.className).toBe("recipe-card-top");
      expect(container.querySelector(".recipe-card-photo")).toBeNull();
    });

    it("skips the top section when there is neither", () => {
      const { container } = render(<RecipeCard recipe={cranberry} />);
      expect(container.querySelector(".recipe-card-top")).toBeNull();
      expect(container.querySelectorAll(".recipe-card-ingredients")).toHaveLength(1);
    });
  });

  it("keeps a caller's class and attributes", () => {
    render(<RecipeCard recipe={cranberry} className="wide" id="r1" />);
    const region = screen.getByRole("region");
    expect(region.className).toBe("card recipe-card wide");
    expect(region.id).toBe("r1");
  });
});

describe("recipe-card.css top layout", () => {
  it("keeps the photo square beside the text, stacking on phones", () => {
    expect(ruleBody(css, ":where(.recipe-card-photo img)")).toContain("aspect-ratio: 1 / 1");
    const wide = ruleBody(css, ":where(.recipe-card-top-photo)");
    expect(wide).toContain("grid-template-columns: minmax(0, 1fr) min(22rem, 40%)");
    expect(wide).toMatch(/"intro photo"\s*"rest photo"/);
    const phone = css.slice(css.indexOf("@media (max-width: 48rem)"));
    expect(ruleBody(phone, ":where(.recipe-card-top-photo)")).toMatch(/"intro"\s*"photo"\s*"rest"/);
    expect(ruleBody(phone, ":where(.recipe-card-top-no-intro)")).toMatch(/"photo"\s*"rest"/);
  });
});

describe("recipe-card.css", () => {
  it("keeps every selector at zero specificity so caller classes win", () => {
    const selectors = selectorsOf(css);
    expect(selectors.length).toBeGreaterThan(0);
    for (const s of selectors) expect(isSingleWhere(s), s).toBe(true);
  });

  it("scrolls the steps table inside its own box", () => {
    expect(ruleBody(css, ":where(.recipe-card-scroll)")).toContain("overflow-x: auto");
  });

  it("lets the card span printed pages while keeping each step row whole", () => {
    expect(css).not.toContain("avoid-page");
    const print = css.slice(css.indexOf("@media print"));
    expect(ruleBody(print, ":where(.recipe-card-steps tr)")).toContain("break-inside: avoid");
  });

  it("bolds ingredients and highlights actions", () => {
    expect(ruleBody(css, ":where(.recipe-card-ingredients strong)")).toContain("font-weight: 700");
    expect(ruleBody(css, ":where(.recipe-card-action strong)")).toContain("font-weight: 700");
    const mark = ruleBody(css, ":where(.recipe-card-action mark)");
    expect(mark).toContain("color-mix(in srgb, var(--accent)");
    expect(mark).toContain("border-radius: 999px");
  });

  it("marks times and temperatures with colour and the monospace face, not an underline", () => {
    const rule = ruleBody(css, ":where(.recipe-card-action data)");
    expect(rule).toContain("color: var(--accent)");
    expect(rule).toContain("font-family: var(--mono");
    expect(rule).not.toContain("underline");
  });

  it("draws step numbers in the accent colour", () => {
    expect(ruleBody(css, ":where(.recipe-card-number)")).toContain("color: var(--accent)");
  });
});
