import { describe, expect, it } from "vitest";
import { checkpointSpans, stepLabels } from "./checkpoint-spans";

describe("checkpointSpans", () => {
  it("merges consecutive identical text into one cell", () => {
    const w = "While the potatoes boil";
    expect(
      checkpointSpans([
        { checkpoint: "When hot" },
        { checkpoint: w },
        { checkpoint: w },
        { checkpoint: w },
        {},
      ]),
    ).toEqual([1, 3, 0, 0, 1]);
  });

  it("keeps empty cells separate and lets a section end a run", () => {
    expect(
      checkpointSpans([{}, {}, { checkpoint: "A" }, { section: "Day of" }, { checkpoint: "A" }]),
    ).toEqual([1, 1, 1, 1, 1]);
  });
});

describe("stepLabels", () => {
  it("numbers a shared-When run once and letters its parts", () => {
    const w = "While it boils";
    const labels = stepLabels([{}, { checkpoint: w }, { checkpoint: w }, { checkpoint: w }, {}]);
    expect(labels.map((l) => l.label)).toEqual(["1", "2a", "2b", "2c", "3"]);
    expect(labels.map((l) => l.part)).toEqual(["", "a", "b", "c", ""]);
  });
});
