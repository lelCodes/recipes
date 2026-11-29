// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.
//
// Pure layout helpers for RecipeTimeline, kept apart so the component file
// exports only components.

export interface ScheduleItem {
  // Where the work happens ("Prep", "Pot"). Lanes show in first-use order.
  lane: string;
  label: string;
  // Minutes from the start. Equal start and end marks a quick action.
  start: number;
  end: number;
  // The matching numbered step, shown on the bar.
  step?: string;
  // Waiting time (simmering, cooling) rather than hands-on work.
  passive?: boolean;
  // A caution shown as a separate chip after the label ("Watch for overflow").
  note?: string;
}

export interface Placed {
  item: ScheduleItem;
  text: string;
  // Bar midpoint as a share of the chart, where the leader line lands.
  anchor: number;
  // Callout row, 0 nearest the chart.
  row: number;
  // Label width as a share of the chart.
  width: number;
  // Which side of the leader line the text sits on.
  facing: "left" | "right";
}

// Lane colours come from the theme's categorical ramp, so they follow the
// active palette. The ramp has 11 slots.
export function laneColor(index: number) {
  return `var(--item-${index % 11})`;
}

export function lanesOf(schedule: readonly ScheduleItem[]) {
  const lanes: string[] = [];
  for (const item of schedule) if (!lanes.includes(item.lane)) lanes.push(item.lane);
  return lanes;
}

export function ticksUpTo(total: number, every: number) {
  const ticks: number[] = [];
  for (let t = 0; t <= total; t += every) ticks.push(t);
  // The chart always closes with a tick at its end time.
  if (ticks[ticks.length - 1] < total) ticks.push(total);
  return ticks;
}

export function durationOf(item: ScheduleItem) {
  return `${Math.max(item.end - item.start, 0)} min`;
}

// Bars narrower than this share of the chart cannot hold their duration, so
// the duration moves into the callout label.
export const MIN_DURATION_PCT = 6;

// A quick action (start equals end) is a point in time, drawn as a dot with
// no duration.
export function isInstant(item: ScheduleItem) {
  return item.end <= item.start;
}

export function durationFits(item: ScheduleItem, total: number) {
  return (
    !isInstant(item) && total > 0 && ((item.end - item.start) / total) * 100 >= MIN_DURATION_PCT
  );
}

export function labelOf(item: ScheduleItem) {
  return item.step ? `${item.step}. ${item.label}` : item.label;
}

// The callout text: the label, plus the duration when the bar is too short to show it.
export function calloutText(item: ScheduleItem, total: number) {
  return isInstant(item) || durationFits(item, total)
    ? labelOf(item)
    : `${labelOf(item)}, ${durationOf(item)}`;
}

// Approximate label width in rem at the callout font size (0.875rem), plus
// the elbow and a gap, so neighbouring labels never touch.
export function labelWidthRem(text: string, note?: string) {
  // A note chip adds its own text, the warning sign, padding, and a gap.
  return text.length * 0.5 + 1.25 + (note ? note.length * 0.45 + 2.25 : 0);
}

// Packs callouts row by row, starting nearest the chart. Each label sits at
// its bar's midpoint with its text to the right of its leader line, or to
// the left when the right side is taken. A row accepts every label whose
// text overlaps nothing else in the row and covers no label still waiting
// for a farther row, since that label's line would cross the text. A label
// with no room yet waits for a farther row, where the labels it would cover
// are already placed nearer the chart. `trackRem` is the chart width in rem, used to turn label widths
// into chart percentages. `overhangPct` and `underhangPct` are how far text
// may run past the right edge and into the lane-name column on the left.
export function placeCallouts(
  items: readonly ScheduleItem[],
  total: number,
  trackRem = 40,
  overhangPct = 0,
  underhangPct = 10,
): Placed[] {
  const pct = (m: number) => (total ? (m / total) * 100 : 0);
  const spanOf = (p: Pick<Placed, "anchor" | "width" | "facing">) =>
    p.facing === "right" ? [p.anchor, p.anchor + p.width] : [p.anchor - p.width, p.anchor];
  const inside = (x: number, [lo, hi]: number[]) => lo < x && x < hi;
  let waiting = items
    .map((item) => {
      const text = calloutText(item, total);
      return {
        item,
        text,
        anchor: pct((item.start + item.end) / 2),
        width: (labelWidthRem(text, item.note) / trackRem) * 100,
      };
    })
    .sort((a, b) => a.anchor - b.anchor);
  const placed: Placed[] = [];
  for (let row = 0; waiting.length > 0; row++) {
    const inRow: Placed[] = [];
    for (const c of waiting) {
      for (const facing of ["right", "left"] as const) {
        const mine = spanOf({ ...c, facing });
        const inBounds = mine[0] >= -underhangPct && mine[1] <= 100 + overhangPct;
        const coversWaiting = waiting.some((o) => o !== c && inside(o.anchor, mine));
        const overlapsRow = inRow.some((p) => {
          const theirs = spanOf(p);
          return mine[0] < theirs[1] && theirs[0] < mine[1];
        });
        if (inBounds && !coversWaiting && !overlapsRow) {
          inRow.push({ ...c, row, facing });
          break;
        }
      }
    }
    // When nothing fits (labels too wide for the chart), the rightmost label
    // takes the row anyway, facing whichever way stays on the chart.
    if (inRow.length === 0) {
      const last = waiting[waiting.length - 1];
      const leftFits = last.anchor - last.width >= -underhangPct;
      inRow.push({ ...last, row, facing: leftFits ? "left" : "right" });
    }
    placed.push(...inRow);
    waiting = waiting.filter((c) => !inRow.some((p) => p.item === c.item));
  }
  return placed;
}
