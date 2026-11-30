// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { stepNumber, type ScheduleItem } from "./schedule-layout";

// "none": each label sits on its lane's side. "even": move labels until the
// two sides differ by at most one. "lopsided": move only while one side has
// more than twice the other.
export type Balance = "none" | "even" | "lopsided";

// Which items label above the chart. Labels move from the crowded side in
// step order: the earliest steps below move up, the latest steps above move
// down, so each side still reads in step order.
export function labelSides(
  schedule: readonly ScheduleItem[],
  startsAbove: (item: ScheduleItem) => boolean,
  balance: Balance = "none",
): Set<ScheduleItem> {
  const above = new Set(schedule.filter(startsAbove));
  if (balance === "none") return above;
  const byStep = [...schedule].sort((a, b) => stepNumber(a) - stepNumber(b) || a.start - b.start);
  const tooMany = (more: number, fewer: number) =>
    // A gap of one or less never moves a label: with one label, moving it
    // would just flip the sides forever.
    more - fewer > 1 && (balance === "even" || more > 2 * fewer);
  for (;;) {
    const up = above.size;
    const down = schedule.length - up;
    if (tooMany(down, up)) {
      const first = byStep.find((s) => !above.has(s));
      if (!first) break;
      above.add(first);
    } else if (tooMany(up, down)) {
      const last = [...byStep].reverse().find((s) => above.has(s));
      if (!last) break;
      above.delete(last);
    } else break;
  }
  return above;
}
