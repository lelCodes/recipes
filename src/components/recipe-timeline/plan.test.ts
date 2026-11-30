import { describe, expect, it } from "vitest";
import { planMinutes, planToSchedule, schedulePlan, type PlanStep } from "./plan";
import { cranberrySauceRecipe } from "../../posts/cranberry-sauce";

const times = (plan: PlanStep[]) =>
  Object.fromEntries([...schedulePlan(plan).values()].map((t) => [t.id, [t.start, t.end]]));

describe("schedulePlan", () => {
  it("starts a step once everything it waits for has finished", () => {
    expect(
      times([
        { id: "a", step: "1", label: "A", lane: "Pot", minutes: 3, passive: true },
        { id: "b", step: "2", label: "B", lane: "Pot", minutes: 2, passive: true, after: ["a"] },
      ]),
    ).toEqual({ a: [0, 3], b: [3, 5] });
  });

  it("fills waiting time with hands-on work listed after it", () => {
    expect(
      times([
        { id: "heat", step: "1", label: "Heat", lane: "Pot", minutes: 5, passive: true },
        { id: "chop", step: "2", label: "Chop", lane: "Prep", minutes: 2 },
      ]),
    ).toEqual({ heat: [0, 5], chop: [0, 2] });
  });

  it("never gives the cook two hands-on steps at once", () => {
    expect(
      times([
        { id: "a", step: "1", label: "A", lane: "Prep", minutes: 2 },
        { id: "b", step: "2", label: "B", lane: "Prep", minutes: 2 },
        { id: "c", step: "3", label: "C", lane: "Pot", minutes: 1, quick: true },
      ]),
    ).toEqual({ a: [0, 2], b: [2, 4], c: [4, 4] });
  });

  it("never lets two steps hold the same equipment at once", () => {
    expect(
      times([
        {
          id: "roast",
          step: "1",
          label: "Roast",
          lane: "Oven",
          minutes: 30,
          passive: true,
          uses: ["oven"],
        },
        {
          id: "bake",
          step: "2",
          label: "Bake",
          lane: "Oven",
          minutes: 20,
          passive: true,
          uses: ["oven"],
        },
      ]),
    ).toEqual({ roast: [0, 30], bake: [30, 50] });
  });

  it("lets quick actions happen during a step that holds the equipment", () => {
    expect(
      times([
        {
          id: "simmer",
          step: "1",
          label: "Simmer",
          lane: "Pot",
          minutes: 10,
          passive: true,
          uses: ["burner"],
        },
        {
          id: "stir",
          step: "2",
          label: "Stir",
          lane: "Pot",
          minutes: 1,
          quick: true,
          uses: ["burner"],
        },
      ]),
    ).toEqual({ simmer: [0, 10], stir: [0, 0] });
  });

  it("rejects a dependency that is missing or listed later", () => {
    expect(() =>
      schedulePlan([{ id: "a", step: "1", label: "A", lane: "Pot", minutes: 1, after: ["b"] }]),
    ).toThrow('step "a" depends on "b"');
  });

  it("rejects duplicate ids", () => {
    const step: PlanStep = { id: "a", step: "1", label: "A", lane: "Pot", minutes: 1 };
    expect(() => schedulePlan([step, step])).toThrow('duplicate step id "a"');
  });
});

describe("planToSchedule", () => {
  it("draws quick actions as dots and keeps waiting flags and notes", () => {
    const schedule = planToSchedule([
      {
        id: "s",
        step: "1",
        label: "Simmer",
        lane: "Pot",
        minutes: 10,
        passive: true,
        note: "Watch",
      },
      { id: "c", step: "2", label: "Cover", lane: "Pot", minutes: 1, quick: true },
    ]);
    expect(schedule).toEqual([
      { lane: "Pot", step: "1", label: "Simmer", start: 0, end: 10, passive: true, note: "Watch" },
      { lane: "Pot", step: "2", label: "Cover", start: 0, end: 0 },
    ]);
  });
});

describe("cranberry sauce plan", () => {
  const plan = cranberrySauceRecipe.plan!;
  const t = times([...plan]);

  it("computes the timeline the chart shows", () => {
    expect(t).toMatchObject({
      rinse: [0, 2],
      combine: [4, 4],
      heat: [4, 8],
      zest: [5, 7],
      cinnamon: [8, 8],
      cover: [9, 9],
      simmer: [8, 19],
      taste: [19, 21],
      stir: [21, 22],
      off: [22, 22],
      ginger: [23, 23],
      cool: [22, 27],
    });
    expect(planMinutes(plan)).toBe(27);
  });

  it("keeps a hold time for multi-dish planning", () => {
    expect(cranberrySauceRecipe.hold?.minutes).toBe(120);
  });
});
