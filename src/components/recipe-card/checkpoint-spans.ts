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

// Steps sharing one "When" are one numbered step whose parts are lettered a,
// b, c, so the table reads 8 with parts a to e (8a to 8e in the Gantt chart).
export function stepLabels(steps: readonly unknown[]) {
  const spans = checkpointSpans(steps);
  const isSection = (s: unknown) => typeof s === "object" && s !== null && "section" in s;
  const labelOf = (s: unknown) => (s as { label?: string }).label;
  let n = 0;
  let part = 0;
  let left = 0;
  return steps.map((s, i) => {
    if (isSection(s)) return { number: "", part: "", label: "" };
    if (left > 0) {
      left--;
      const p = String.fromCharCode(97 + ++part);
      return { number: String(n), part: p, label: `${n}${p}` };
    }
    if (spans[i] > 1) {
      left = spans[i] - 1;
      part = 0;
      const number = labelOf(s) ?? String(++n);
      return { number, part: "a", label: `${number}a` };
    }
    const number = labelOf(s) ?? String(++n);
    return { number, part: "", label: number };
  });
}
