// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

// Consecutive steps with the same text "When" share one cell, so the table
// says it once. Returns, per step, how many rows its cell spans: 1 or more
// for the first step of a run, 0 for the steps it covers. Only plain-text
// "When" values merge; a section row ends a run.
export function checkpointSpans(steps: readonly unknown[]): number[] {
  const textOf = (s: unknown) => {
    if (typeof s !== "object" || s === null || "section" in s) return undefined;
    const c = (s as { checkpoint?: unknown }).checkpoint;
    return typeof c === "string" ? c : undefined;
  };
  const spans = steps.map(() => 1);
  for (let i = 0; i < steps.length;) {
    const text = textOf(steps[i]);
    let j = i + 1;
    while (text !== undefined && j < steps.length && textOf(steps[j]) === text) {
      spans[j] = 0;
      j++;
    }
    spans[i] = j - i;
    i = j;
  }
  return spans;
}
