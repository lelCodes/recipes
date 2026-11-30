import { describe, expect, it } from "vitest";
import { labelSides } from "./label-sides";
import type { ScheduleItem } from "./schedule-layout";

const item = (step: number, lane: string): ScheduleItem => ({
  step: String(step),
  lane,
  label: `Step ${step}`,
  start: step,
  end: step + 1,
});
const onTop = (s: ScheduleItem) => s.lane === "Top";
const steps = (set: Set<ScheduleItem>) => [...set].map((s) => Number(s.step)).sort((a, b) => a - b);

describe("labelSides", () => {
  // 2 labels on top, 10 below.
  const schedule = [
    item(1, "Top"),
    item(2, "Top"),
    ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => item(n, "Low")),
  ];

  it("keeps each label on its lane's side with no balancing", () => {
    expect(steps(labelSides(schedule, onTop, "none"))).toEqual([1, 2]);
  });

  it("moves the earliest bottom steps up until neither side has twice the other", () => {
    expect(steps(labelSides(schedule, onTop, "lopsided"))).toEqual([1, 2, 3, 4]);
  });

  it("evens the sides to within one", () => {
    expect(steps(labelSides(schedule, onTop, "even"))).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("moves the latest top steps down when the top is crowded", () => {
    const top = schedule.map((s) => ({ ...s, lane: s.lane === "Top" ? "Low" : "Top" }));
    expect(steps(labelSides(top, onTop, "lopsided"))).toEqual([3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("leaves a single label where it is", () => {
    for (const mode of ["even", "lopsided"] as const) {
      expect(steps(labelSides([item(1, "Low")], onTop, mode))).toEqual([]);
    }
  });
});
