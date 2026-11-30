// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { isSingleWhere, ruleBody, selectorsOf } from "../../test-support/css-rules";
import { RecipeTimeline } from "./RecipeTimeline";
import {
  calloutText,
  durationFits,
  isInstant,
  labelOf,
  laneColor,
  lanesOf,
  placeCallouts,
  calloutOverhang,
  tickInterval,
  ticksUpTo,
  timeScale,
  orderAnchors,
  orderAnchorsRight,
  type ScheduleItem,
} from "./schedule-layout";

const css = readFileSync(resolve(__dirname, "recipe-timeline.css"), "utf8");

afterEach(cleanup);

const schedule: ScheduleItem[] = [
  { lane: "Prep", step: "1", label: "Slice", start: 0, end: 5 },
  { lane: "Pot", label: "Heat", start: 5, end: 10, passive: true },
  { lane: "Prep", step: "2", label: "Zest", start: 5, end: 10 },
];

describe("labelOf", () => {
  it("prefixes the step number when there is one", () => {
    expect(labelOf(schedule[0])).toBe("1. Slice");
    expect(labelOf(schedule[1])).toBe("Heat");
  });
});

describe("durations", () => {
  it("fits the duration in a bar at least 6% of the chart wide", () => {
    const oneMin = { lane: "Pot", step: "4", label: "Cinnamon", start: 9, end: 10 };
    expect(durationFits(oneMin, 30)).toBe(false);
    expect(durationFits(oneMin, 10)).toBe(true);
    expect(durationFits(oneMin, 0)).toBe(false);
  });

  it("moves a short bar's duration into its callout", () => {
    const oneMin = { lane: "Pot", step: "4", label: "Cinnamon", start: 9, end: 10 };
    expect(calloutText(oneMin, 30)).toBe("4. Cinnamon, 1 min");
    expect(calloutText(oneMin, 10)).toBe("4. Cinnamon");
  });
});

describe("ticksUpTo", () => {
  it("closes the axis with a tick at the end time", () => {
    expect(ticksUpTo(29, 5)).toEqual([0, 5, 10, 15, 20, 25, 29]);
    expect(ticksUpTo(28, 5)).toEqual([0, 5, 10, 15, 20, 28]);
    expect(ticksUpTo(30, 5)).toEqual([0, 5, 10, 15, 20, 25, 30]);
    expect(ticksUpTo(56, 5)).toEqual([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 56]);
    expect(ticksUpTo(56, 10)).toEqual([0, 10, 20, 30, 40, 56]);
    // 4 minutes before the end is too close when 4rem of track covers 5 minutes.
    expect(ticksUpTo(54, 5, 5)).toEqual([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 54]);
  });
});

describe("lanesOf", () => {
  const item = (lane: string, group?: string): ScheduleItem => ({
    lane,
    ...(group && { group }),
    label: lane,
    start: 0,
    end: 1,
  });

  it("puts Prep first, then lanes by first use", () => {
    expect(lanesOf([item("Oven"), item("Prep"), item("Assemble")]).map((l) => l.name)).toEqual([
      "Prep",
      "Oven",
      "Assemble",
    ]);
  });

  it("keeps a group's lanes together, sharing one colour, named once", () => {
    const lanes = lanesOf([
      item("Large pot", "Stove"),
      item("Oven"),
      item("Prep"),
      item("Small pot", "Stove"),
    ]);
    expect(lanes.map((l) => l.name)).toEqual(["Prep", "Large pot", "Small pot", "Oven"]);
    const [, large, small, oven] = lanes;
    expect(large.colour).toBe(small.colour);
    expect(oven.colour).not.toBe(large.colour);
    expect([large.groupStart, small.groupStart]).toEqual([true, false]);
  });
});

describe("orderAnchors", () => {
  it("spaces points in order inside their ranges", () => {
    expect(
      orderAnchors(
        [
          { lo: 0, hi: 50 },
          { lo: 0, hi: 50 },
        ],
        2,
      ),
    ).toEqual([0, 2]);
  });

  it("pulls earlier points left when a short range forces it", () => {
    const a = orderAnchors(
      [
        { lo: 1, hi: 40 },
        { lo: 1, hi: 40 },
        { lo: 1, hi: 5 },
      ],
      2,
    );
    expect(a).toEqual([1, 3, 5]);
  });
});

describe("orderAnchorsRight", () => {
  it("places points as far right as the order allows", () => {
    expect(
      orderAnchorsRight(
        [
          { lo: 0, hi: 50 },
          { lo: 0, hi: 50 },
        ],
        2,
      ),
    ).toEqual([48, 50]);
  });
});

describe("timeScale", () => {
  it("is a plain scale without a break", () => {
    const scale = timeScale([{ lane: "Pot", label: "A", start: 0, end: 10 }], 10);
    expect(scale.pct(5)).toBe(50);
    expect(scale.breakAt).toBeUndefined();
  });

  it("shifts steps after a break past a gap and stops the axis at the break", () => {
    const scale = timeScale(
      [
        { lane: "Oven", label: "Bake", start: 0, end: 20 },
        { lane: "Oven", label: "Toast", start: 20, end: 30, afterBreak: true },
      ],
      30,
    );
    expect(scale.breakAt).toBe(20);
    expect(scale.pct(20)).toBeLessThan(scale.pct(20, true));
    expect(scale.pct(30, true)).toBeCloseTo(100);
    expect(scale.breakWidthPct).toBeGreaterThan(0);
  });
});

describe("tickInterval", () => {
  it("widens the interval until minute labels are at least 4rem apart", () => {
    expect(tickInterval(56, 60, 5)).toBe(5);
    expect(tickInterval(56, 30, 5)).toBe(10);
    expect(tickInterval(56, 10, 5)).toBe(30);
    expect(tickInterval(0, 10, 5)).toBe(5);
  });
});

describe("isInstant", () => {
  it("treats equal start and end as a quick action", () => {
    expect(isInstant({ lane: "Pot", label: "Cover", start: 10, end: 10 })).toBe(true);
    expect(isInstant({ lane: "Pot", label: "Simmer", start: 10, end: 20 })).toBe(false);
    expect(calloutText({ lane: "Pot", label: "Cover", start: 10, end: 10 }, 30)).toBe("Cover");
  });
});

describe("laneColor", () => {
  it("maps lanes onto the theme ramp and wraps after 11", () => {
    expect(laneColor(0)).toBe("var(--item-0)");
    expect(laneColor(11)).toBe("var(--item-0)");
  });
});

describe("placeCallouts", () => {
  const rowsOf = (items: ScheduleItem[], total: number, trackRem = 40) =>
    Object.fromEntries(placeCallouts(items, total, trackRem).map((p) => [p.item.label, p.row]));

  it("anchors each callout at its bar's midpoint", () => {
    const placed = placeCallouts(schedule, 10);
    expect(Object.fromEntries(placed.map((p) => [p.text, p.anchor]))).toEqual({
      "1. Slice": 25,
      Heat: 75,
      "2. Zest": 75,
    });
  });

  it("shares a row when labels are far apart", () => {
    const far: ScheduleItem[] = [
      { lane: "Pot", label: "A", start: 0, end: 2 },
      { lane: "Pot", label: "B", start: 50, end: 52 },
    ];
    expect(rowsOf(far, 100)).toEqual({ A: 0, B: 0 });
  });

  it("moves a label up a row when its text would overlap", () => {
    const close: ScheduleItem[] = [
      { lane: "Pot", label: "Left label", start: 0, end: 2 },
      { lane: "Pot", label: "Right label", start: 4, end: 6 },
    ];
    // Left starts at the chart edge, so it cannot face left. Facing right,
    // its text would reach into Right's, so it goes a row higher.
    expect(rowsOf(close, 100)).toEqual({ "Right label": 0, "Left label": 1 });
  });

  it("never lets a line cross label text and never overlaps labels in a row", () => {
    const items: ScheduleItem[] = [
      { lane: "Pot", label: "Long label one", start: 0, end: 1 },
      { lane: "Pot", label: "Two", start: 2, end: 3 },
      { lane: "Pot", label: "Three", start: 15, end: 16 },
      { lane: "Pot", label: "Same middle", start: 20, end: 22 },
      { lane: "Pot", label: "Same middle too", start: 20, end: 22 },
      { lane: "Pot", label: "Last", start: 28, end: 30 },
    ];
    const placed = placeCallouts(items, 30);
    const span = (p: (typeof placed)[number]) =>
      p.facing === "right" ? [p.anchor, p.anchor + p.width] : [p.anchor - p.width, p.anchor];
    for (const a of placed)
      for (const b of placed) {
        if (a === b) continue;
        const [lo, hi] = span(b);
        if (a.row === b.row) expect(span(a)[1] <= lo || hi <= span(a)[0]).toBe(true);
        if (a.row > b.row) expect(lo < a.anchor && a.anchor < hi).toBe(false);
      }
  });

  it("keeps a crowded cluster at the right edge free of crossings", () => {
    const items: ScheduleItem[] = [26, 27, 28, 29].map((m, i) => ({
      lane: "Pot",
      label: `Long label number ${i + 1}`,
      start: m,
      end: m + 1,
    }));
    const placed = placeCallouts(items, 30, 30);
    const span = (p: (typeof placed)[number]) =>
      p.facing === "right" ? [p.anchor, p.anchor + p.width] : [p.anchor - p.width, p.anchor];
    for (const a of placed)
      for (const b of placed) {
        if (a === b) continue;
        const [lo, hi] = span(b);
        if (a.row > b.row) expect(lo < a.anchor && a.anchor < hi).toBe(false);
      }
  });

  it("stairs a blocked right-edge cluster leftward with no overhang", () => {
    const items: ScheduleItem[] = [24, 26, 28].map((m, i) => ({
      lane: "Pot",
      label: `A very long label for step ${i + 1}`,
      start: m,
      end: m + 1,
    }));
    const placed = placeCallouts(items, 30, 30);
    expect(placed.every((p) => p.facing === "left")).toBe(true);
    expect(placed.map((p) => p.row)).toEqual([0, 1, 2]);
    expect(calloutOverhang(placed)).toBe(0);
  });

  it("reports no overhang when every label fits", () => {
    const placed = placeCallouts([{ lane: "Pot", label: "A", start: 0, end: 2 }], 30, 40);
    expect(calloutOverhang(placed)).toBe(0);
  });

  it("faces a label left when that keeps it nearer the chart", () => {
    const placed = placeCallouts(
      [
        { lane: "Pot", label: "Left side", start: 10, end: 12 },
        { lane: "Pot", label: "Right side", start: 13, end: 15 },
      ],
      30,
    );
    const byText = Object.fromEntries(placed.map((p) => [p.text, p]));
    expect(byText["Right side"]).toMatchObject({ row: 0, facing: "right" });
    expect(byText["Left side"]).toMatchObject({ row: 0, facing: "left" });
  });

  it("packs more labels per row on a wider track", () => {
    const items: ScheduleItem[] = [
      { lane: "Pot", label: "Alpha step", start: 0, end: 1 },
      { lane: "Pot", label: "Beta step", start: 4, end: 5 },
    ];
    expect(rowsOf(items, 30, 20)).toEqual({ "Beta step": 0, "Alpha step": 1 });
    expect(rowsOf(items, 30, 80)).toEqual({ "Beta step": 0, "Alpha step": 0 });
  });

  it("uses the measured width when one is given", () => {
    const items: ScheduleItem[] = [
      { lane: "Pot", label: "Alpha step", start: 0, end: 1 },
      { lane: "Pot", label: "Beta step", start: 4, end: 5 },
    ];
    const narrow = () => 2;
    const rows = placeCallouts(items, 30, 20, 0, 10, narrow).map((p) => p.row);
    expect(rows).toEqual([0, 0]);
  });

  it("places nothing on an empty chart", () => {
    expect(placeCallouts([], 0)).toEqual([]);
  });
});

describe("RecipeTimeline", () => {
  it("imports its own skin", () => {
    const source = readFileSync(resolve(__dirname, "RecipeTimeline.tsx"), "utf8");
    expect(source).toContain('import "./recipe-timeline.css"');
  });

  it("renders one named, coloured lane per place of work, in first-use order", () => {
    const { container } = render(<RecipeTimeline schedule={schedule} />);
    const lanes = screen.getAllByRole("list", { name: /Prep|Pot/ });
    expect(lanes.map((l) => l.getAttribute("aria-label"))).toEqual(["Prep", "Pot"]);
    const rows = [...container.querySelectorAll<HTMLElement>(".recipe-timeline-lane")];
    expect(rows.map((r) => r.style.getPropertyValue("--lane"))).toEqual([
      "var(--item-0)",
      "var(--item-1)",
    ]);
  });

  it("places bars by minute and shows the duration inside", () => {
    render(<RecipeTimeline schedule={schedule} />);
    const zest = screen.getByTitle("2. Zest: 5 min, minute 5 to 10");
    expect(zest.style.left).toBe("50%");
    expect(zest.style.width).toBe("50%");
    expect(zest.querySelector(".recipe-timeline-bar-text")!.textContent).toBe("5 min");
    expect(zest.querySelector(".recipe-timeline-sr")!.textContent).toBe(
      "2. Zest, 5 min, minute 5 to 10",
    );
  });

  it("marks waiting bars for screen readers", () => {
    render(<RecipeTimeline schedule={schedule} />);
    const heat = screen.getByTitle("Heat: 5 min, minute 5 to 10");
    expect(heat.className).toBe("recipe-timeline-bar recipe-timeline-bar-passive");
    expect(heat.querySelector(".recipe-timeline-sr")!.textContent).toBe(
      "Heat, 5 min, minute 5 to 10, waiting",
    );
  });

  it("labels the first lane above the chart and the others below", () => {
    const { container } = render(<RecipeTimeline schedule={schedule} />);
    const above = container.querySelector(".recipe-timeline-callouts-above")!;
    const below = container.querySelector(".recipe-timeline-callouts-below")!;
    const texts = (el: Element) =>
      [...el.querySelectorAll(".recipe-timeline-callout-text")].map((t) => t.textContent);
    expect(texts(above).sort()).toEqual(["1. Slice", "2. Zest"]);
    expect(texts(below)).toEqual(["Heat"]);
    expect(above.getAttribute("aria-hidden")).toBe("true");
  });

  it("leaves the duration out of a bar too short to hold it", () => {
    render(
      <RecipeTimeline
        schedule={[
          { lane: "Pot", step: "4", label: "Cinnamon", start: 9, end: 10 },
          { lane: "Pot", label: "Simmer", start: 10, end: 30 },
        ]}
      />,
    );
    const short = screen.getByTitle("4. Cinnamon: 1 min, minute 9 to 10");
    expect(short.querySelector(".recipe-timeline-bar-text")).toBeNull();
  });

  it("draws a quick action as a dot at its minute, with no duration", () => {
    const { container } = render(
      <RecipeTimeline
        schedule={[
          { lane: "Pot", label: "Simmer", start: 0, end: 20, passive: true },
          { lane: "Pot", step: "5", label: "Cover with lid", start: 10, end: 10 },
        ]}
      />,
    );
    const dot = screen.getByTitle("5. Cover with lid: minute 10");
    expect(dot.className).toBe("recipe-timeline-bar recipe-timeline-bar-instant");
    expect(dot.style.left).toBe("50%");
    expect(dot.style.width).toBe("");
    expect(dot.querySelector(".recipe-timeline-bar-text")).toBeNull();
    expect(dot.querySelector(".recipe-timeline-sr")!.textContent).toBe(
      "5. Cover with lid, minute 10",
    );
    const callouts = [...container.querySelectorAll(".recipe-timeline-callout-text")];
    expect(callouts.map((c) => c.textContent)).toContain("5. Cover with lid");
  });

  it("shows a note as a separate caution chip after the label", () => {
    const { container } = render(
      <RecipeTimeline
        schedule={[
          {
            lane: "Pot",
            step: "9",
            label: "Simmer",
            start: 0,
            end: 10,
            note: "Watch for overflow",
          },
        ]}
      />,
    );
    const text = container.querySelector(".recipe-timeline-callout-text")!;
    expect(text.querySelector(".recipe-timeline-note")!.textContent).toBe("⚠ Watch for overflow");
    const bar = screen.getByTitle("9. Simmer: 10 min, minute 0 to 10");
    expect(bar.querySelector(".recipe-timeline-sr")!.textContent).toBe(
      "9. Simmer, 10 min, minute 0 to 10. Caution: Watch for overflow",
    );
  });

  it("omits the lower callouts when there is a single lane", () => {
    const { container } = render(<RecipeTimeline schedule={[schedule[0]]} />);
    expect(container.querySelector(".recipe-timeline-callouts-below")).toBeNull();
  });

  it("draws a dashed gridline and an axis label at each tick", () => {
    const { container } = render(<RecipeTimeline schedule={schedule} tickEvery={5} />);
    const ticks = [...container.querySelectorAll<HTMLElement>(".recipe-timeline-tick")];
    expect(ticks.map((t) => t.textContent)).toEqual(["0 min", "5 min", "10 min"]);
    expect(ticks[2].style.left).toBe("100%");
    const firstLane = container.querySelector(".recipe-timeline-lane")!;
    expect(firstLane.querySelectorAll(".recipe-timeline-gridline")).toHaveLength(3);
  });

  it("explains solid and dashed borders and dots in a legend", () => {
    const { container } = render(<RecipeTimeline schedule={schedule} />);
    const legend = [...container.querySelectorAll(".recipe-timeline-legend li")].map(
      (li) => li.textContent,
    );
    expect(legend).toEqual([
      "Solid border: active, hands-on",
      "Dashed border: inactive, waiting",
      "Dot: quick action",
    ]);
  });

  it("sizes the lane-name column to the longest lane name", () => {
    const { container } = render(
      <RecipeTimeline
        schedule={[
          { lane: "Pot", label: "A", start: 0, end: 5 },
          { lane: "Small pan", label: "B", start: 0, end: 5 },
        ]}
      />,
    );
    const chart = container.querySelector<HTMLElement>(".recipe-timeline-chart")!;
    expect(chart.style.getPropertyValue("--lane-chars")).toBe("9");
    expect(ruleBody(css, ":where(.recipe-timeline-lane-name)")).toContain("white-space: nowrap");
  });

  it("keeps a caller's class", () => {
    const { container } = render(<RecipeTimeline schedule={schedule} className="wide" />);
    expect(container.querySelector("figure")!.className).toBe("recipe-timeline wide");
  });
});

describe("recipe-timeline.css", () => {
  it("keeps every selector at zero specificity", () => {
    for (const s of selectorsOf(css)) expect(isSingleWhere(s), s).toBe(true);
  });

  it("draws active bars solid and waiting bars dashed, in the lane colour", () => {
    expect(ruleBody(css, ":where(.recipe-timeline-bar)")).toContain(
      "border: 2px solid var(--lane)",
    );
    expect(ruleBody(css, ":where(.recipe-timeline-bar-passive)")).toContain("border-style: dashed");
    expect(ruleBody(css, ":where(.recipe-timeline-swatch-passive)")).toContain(
      "border-style: dashed",
    );
  });

  it("draws gridlines dashed", () => {
    expect(ruleBody(css, ":where(.recipe-timeline-gridline)")).toContain(
      "border-left: 1px dashed var(--border)",
    );
  });

  it("keeps callout labels whole on one line", () => {
    expect(ruleBody(css, ":where(.recipe-timeline-callout-text)")).toContain("white-space: nowrap");
  });

  it("switches to the vertical timeline below 1024px and in print", () => {
    expect(ruleBody(css, ":where(.recipe-timeline-vertical)")).toContain("display: none");
    for (const query of ["@media (max-width: 63.99rem)", "@media print"]) {
      const block = css.slice(css.indexOf(query));
      expect(ruleBody(block, ":where(.recipe-timeline-scroll)"), query).toContain("display: none");
      expect(ruleBody(block, ":where(.recipe-timeline-vertical)"), query).toContain(
        "display: block",
      );
    }
  });
});
