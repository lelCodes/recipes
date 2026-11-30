import { describe, expect, it } from "vitest";
import { checkpointSpans } from "./checkpoint-spans";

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
