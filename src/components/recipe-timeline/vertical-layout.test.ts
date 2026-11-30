import { describe, expect, it } from "vitest";
import { lanesOf, type ScheduleItem } from "./schedule-layout";
import { verticalLayout, verticalText } from "./vertical-layout";
import { planToSchedule } from "./plan";
import { japaneseSweetPotatoCasseroleRecipe } from "../../posts/japanese-sweet-potato-casserole";

const schedule = planToSchedule(japaneseSweetPotatoCasseroleRecipe.plan!);
const layout = verticalLayout(schedule, lanesOf(schedule), { labelsWidth: 12 });

describe("verticalLayout", () => {
  it("stacks labels in step order without overlapping", () => {
    const steps = layout.labels.map((l) => Number.parseInt(l.item.step!, 10));
    expect(steps).toEqual([...steps].sort((a, b) => a - b));
    for (let i = 1; i < layout.labels.length; i++) {
      const prev = layout.labels[i - 1];
      expect(layout.labels[i].top).toBeGreaterThanOrEqual(prev.top + prev.height);
    }
  });

  it("starts the leaders in step order too, so they never cross", () => {
    const from = layout.labels.map((l) => l.fromY);
    expect(from).toEqual([...from].sort((a, b) => a - b));
  });

  it("puts a label at or below its bar's leader point", () => {
    for (const l of layout.labels) expect(l.top + 0.625).toBeGreaterThanOrEqual(l.fromY - 0.01);
  });

  it("uses measured heights when given", () => {
    const text = verticalText(schedule[0]);
    const tall = verticalLayout(schedule, lanesOf(schedule), {
      labelsWidth: 12,
      heights: new Map([[text, 5]]),
    });
    expect(tall.labels.find((l) => l.text === text)!.height).toBe(5);
  });

  it("marks the break and names each duration", () => {
    expect(layout.breakY).toBeDefined();
    const item: ScheduleItem = { lane: "Pot", step: "2", label: "Simmer", start: 0, end: 10 };
    expect(verticalText(item)).toBe("2. Simmer, 10 min");
  });
});
