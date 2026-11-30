// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.
//
// Pure layout helpers for RecipeTimeline, kept apart so the component file
// exports only components.

export interface ScheduleItem {
  // Where the work happens ("Prep", "Large pot"). Prep shows first, then
  // lanes in first-use order, with lanes of one group kept together.
  lane: string;
  // Appliance a lane belongs to ("Stove" for "Large pot" and "Small pot").
  group?: string;
  // Can wait well after the steps before it (even a day). The chart draws a
  // break before the first such item.
  afterBreak?: boolean;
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

// Maps minutes to a share of the chart. With a break, items after it shift
// right past a fixed gap, and the axis stops at the break.
export interface TimeScale {
  pct: (minutes: number, afterBreak?: boolean) => number;
  // Minute where the break starts, and the gap's share of the chart.
  breakAt?: number;
  breakWidthPct: number;
}

export const BREAK_SHARE = 0.08;

// `gapShare` is the break's width as a share of the chart; the chart passes
// a narrow fixed width so the bars on either side sit close to the mark.
export function timeScale(
  schedule: readonly ScheduleItem[],
  total: number,
  gapShare = BREAK_SHARE,
): TimeScale {
  const after = schedule.filter((s) => s.afterBreak);
  if (after.length === 0 || total === 0)
    return { pct: (m) => (total ? (m / total) * 100 : 0), breakWidthPct: 0 };
  const breakAt = Math.min(...after.map((s) => s.start));
  // Solve for the gap in minutes so it takes `gapShare` of the whole span.
  const share = Math.min(Math.max(gapShare, 0.005), 0.5);
  const gap = (total * share) / (1 - share);
  const span = total + gap;
  return {
    pct: (m, afterBreak = false) => ((afterBreak ? m + gap : m) / span) * 100,
    breakAt,
    breakWidthPct: (gap / span) * 100,
  };
}

// The lane that always sits on top.
export const PREP_LANE = "Prep";

export interface Lane {
  name: string;
  group?: string;
  // Colour index: lanes in one group share a colour.
  colour: number;
  // True on the first lane of a group, which shows the group's name.
  groupStart: boolean;
}

export function lanesOf(schedule: readonly ScheduleItem[]): Lane[] {
  const order: { name: string; group?: string }[] = [];
  for (const item of schedule)
    if (!order.some((l) => l.name === item.lane))
      order.push({ name: item.lane, group: item.group });
  // Prep first, then each lane in first-use order, pulling a group's later
  // lanes up beside its first one.
  const sorted = [
    ...order.filter((l) => l.name === PREP_LANE),
    ...order.filter((l) => l.name !== PREP_LANE),
  ];
  const grouped: typeof sorted = [];
  for (const l of sorted) {
    if (grouped.includes(l)) continue;
    grouped.push(l);
    if (l.group) grouped.push(...sorted.filter((m) => m !== l && m.group === l.group));
  }
  const colourOf = new Map<string, number>();
  return grouped.map((l, i) => {
    const key = l.group ?? `lane:${l.name}`;
    if (!colourOf.has(key)) colourOf.set(key, colourOf.size);
    const prev = grouped[i - 1];
    return {
      name: l.name,
      group: l.group,
      colour: colourOf.get(key)!,
      groupStart: Boolean(l.group) && prev?.group !== l.group,
    };
  });
}

// The smallest of the given intervals that keeps minute labels at least
// `gapRem` apart on a track `trackRem` wide.
// Attach points in step order: each at least `gap` right of the one before,
// within its own range [lo, hi]. A point pushed past its range pulls the
// earlier points left, inside their own ranges, so they stay in order.
export function orderAnchors(ranges: readonly { lo: number; hi: number }[], gap: number) {
  const a = ranges.map((r) => r.lo);
  for (let i = 1; i < a.length; i++) a[i] = Math.max(ranges[i].lo, a[i - 1] + gap);
  for (let i = a.length - 1; i >= 0; i--) {
    if (a[i] > ranges[i].hi) a[i] = ranges[i].hi;
    if (i > 0 && a[i - 1] > a[i] - gap) a[i - 1] = Math.max(ranges[i - 1].lo, a[i] - gap);
  }
  return a;
}

// The mirror of orderAnchors: points sit as far right as their ranges and
// the order allow. Labels below the chart face left, so this leaves them room.
export function orderAnchorsRight(ranges: readonly { lo: number; hi: number }[], gap: number) {
  const flipped = orderAnchors(
    [...ranges].reverse().map((r) => ({ lo: -r.hi, hi: -r.lo })),
    gap,
  );
  return flipped.reverse().map((x) => -x);
}

// First step number of a label ("4-5" gives 4), for ordering.
// Sort key for a step label: "8" is 8, a lettered part "8b" is 8.02.
export function stepNumber(item: ScheduleItem) {
  const m = /^(\d+)([a-z])?/.exec(item.step ?? "");
  if (!m) return Number.POSITIVE_INFINITY;
  return Number(m[1]) + (m[2] ? (m[2].charCodeAt(0) - 96) / 100 : 0);
}

// One label per row in step order, so the labels read top to bottom as 1, 2,
// 3 on both sides. Above the chart the first step sits farthest out and text
// faces right; below it the first step sits nearest and text faces left.
// With attach points rising in step order, no line then crosses a label.
// Above, a label too long for the space on its right keeps facing right and
// RecipeTimeline reserves room; below, a label that cannot fit facing left
// faces right.
export function placeInStepOrder(
  items: readonly ScheduleItem[],
  total: number,
  side: "above" | "below",
  trackRem = 40,
  widthRem: (text: string, note?: string) => number = labelWidthRem,
  anchorPct?: (item: ScheduleItem) => number,
  underhangPct = 10,
): Placed[] {
  const pct = (m: number) => (total ? (m / total) * 100 : 0);
  const anchorOf = anchorPct ?? ((item: ScheduleItem) => pct((item.start + item.end) / 2));
  const ordered = [...items].sort((a, b) => stepNumber(a) - stepNumber(b) || a.start - b.start);
  const n = ordered.length;
  // A warning chip takes its own row under its label, so the step numbers
  // stay in one readable column. Below, later labels move down one row.
  // Above (rows count up from the chart), the noted label and every earlier
  // one move up one row.
  const noted = ordered.map((item) => (item.note ? 1 : 0));
  const notedBefore = (i: number) => noted.slice(0, i).reduce<number>((a, b) => a + b, 0);
  const notedFrom = (i: number) => noted.slice(i).reduce<number>((a, b) => a + b, 0);
  return ordered.map((item, i) => {
    const text = calloutText(item, total);
    const anchor = anchorOf(item);
    const chipRem = item.note ? widthRem(item.note) + 1.75 : 0;
    const width = (Math.max(widthRem(text), chipRem) / trackRem) * 100;
    // Above, text always faces right, and RecipeTimeline reserves room for a
    // label too long for the space left (see calloutOverhang). Below, text
    // faces left unless it would run off the chart's left side.
    const facing: "left" | "right" =
      side === "above" || anchor - width < -underhangPct ? "right" : "left";
    const row = side === "above" ? n - 1 - i + notedFrom(i) : i + notedBefore(i);
    return { item, text, anchor, width, row, facing };
  });
}

// How far, as a share of the chart, the placed labels run past its right edge.
export function calloutOverhang(placed: readonly Placed[]) {
  return Math.max(
    0,
    ...placed.filter((p) => p.facing === "right").map((p) => p.anchor + p.width - 100),
  );
}

export function tickInterval(
  total: number,
  trackRem: number,
  preferred: number,
  gapRem = 4,
  options: readonly number[] = [5, 10, 15, 20, 30, 60],
) {
  const fits = (every: number) => total === 0 || (trackRem * every) / total >= gapRem;
  return (
    [preferred, ...options.filter((o) => o > preferred)].find(fits) ?? options[options.length - 1]
  );
}

// `minEndGap` (minutes) is the closest an interval tick may sit to the end
// tick; the chart passes the minutes that 4rem of track covers.
export function ticksUpTo(total: number, every: number, minEndGap = every * 0.75) {
  const ticks: number[] = [];
  for (let t = 0; t <= total; t += every) ticks.push(t);
  // The chart always closes with a tick at its end time. An interval tick
  // closer than three quarters of an interval to the end would crowd it, so
  // the end tick replaces it.
  const last = ticks[ticks.length - 1];
  if (last < total) {
    if (ticks.length > 1 && total - last < Math.max(every * 0.75, minEndGap)) ticks.pop();
    ticks.push(total);
  }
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
  // Label width in rem. The browser passes a measured width; the default is
  // an estimate for prerendering and tests.
  widthRem: (text: string, note?: string) => number = labelWidthRem,
  // Where a label's line lands, as a share of the chart. Defaults to the bar's
  // midpoint on a plain scale.
  anchorPct?: (item: ScheduleItem) => number,
): Placed[] {
  const pct = (m: number) => (total ? (m / total) * 100 : 0);
  const anchorOf = anchorPct ?? ((item: ScheduleItem) => pct((item.start + item.end) / 2));
  const spanOf = (p: Pick<Placed, "anchor" | "width" | "facing">) =>
    p.facing === "right" ? [p.anchor, p.anchor + p.width] : [p.anchor - p.width, p.anchor];
  const inside = (x: number, [lo, hi]: number[]) => lo < x && x < hi;
  let waiting = items
    .map((item) => {
      const text = calloutText(item, total);
      return {
        item,
        text,
        anchor: anchorOf(item),
        width: (widthRem(text, item.note) / trackRem) * 100,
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
    // Nothing fits: the remaining labels block each other, typically a cluster
    // at the right edge. When every one of them can face left, they form a
    // staircase, one per row, left to right, so each label's text covers only
    // lines that end before its row. Otherwise the rightmost label takes the
    // row facing right, and RecipeTimeline reserves room for its overhang
    // (see calloutOverhang).
    if (inRow.length === 0) {
      const allFitLeft = waiting.every((c) => spanOf({ ...c, facing: "left" })[0] >= -underhangPct);
      if (allFitLeft) {
        for (const c of waiting) placed.push({ ...c, row: row++, facing: "left" });
        break;
      }
      inRow.push({ ...waiting[waiting.length - 1], row, facing: "right" });
    }
    placed.push(...inRow);
    waiting = waiting.filter((c) => !inRow.some((p) => p.item === c.item));
  }
  return placed;
}
