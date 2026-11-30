// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.
//
// Layout for the vertical timeline (phones and print). Time runs down, each
// lane is a narrow column, and labels stack in one column to the right with
// leader lines back to their bars. All measurements are in rem.

import {
  durationOf,
  isInstant,
  labelOf,
  labelWidthRem,
  stepNumber,
  ticksUpTo,
  timeScale,
  type Lane,
  type ScheduleItem,
} from "./schedule-layout";

export interface VerticalOptions {
  // Width of the column of labels, in rem.
  labelsWidth: number;
  // Measured label heights in rem, keyed by label text, once rendered.
  heights?: ReadonlyMap<string, number>;
  widthRem?: (text: string, note?: string) => number;
  tickEvery?: number;
  // Least height of one minute in rem: roomier on screens, tighter in print.
  minMinute?: number;
  // Height of one label line in rem.
  line?: number;
}

export const V = {
  top: 0.5,
  axis: 2.75,
  lane: 1.25,
  bar: 0.875,
  gap: 1,
  line: 1.125,
  labelGap: 0.125,
  minMinute: 0.5,
};

export interface VerticalBar {
  item: ScheduleItem;
  left: number;
  top: number;
  height: number;
  instant: boolean;
}

export interface VerticalLabel {
  item: ScheduleItem;
  text: string;
  top: number;
  height: number;
  // Where the leader starts: the bar's right edge, at its middle.
  fromX: number;
  fromY: number;
}

export interface VerticalLayout {
  bars: VerticalBar[];
  labels: VerticalLabel[];
  ticks: { minutes: number; y: number }[];
  height: number;
  // Lanes' right edge, where the label column begins after a gutter.
  lanesRight: number;
  labelsLeft: number;
  breakY?: number;
}

// A label always names its duration here, since vertical bars are too narrow
// to print it inside.
export function verticalText(item: ScheduleItem) {
  return isInstant(item) ? labelOf(item) : `${labelOf(item)}, ${durationOf(item)}`;
}

export function verticalLayout(
  schedule: readonly ScheduleItem[],
  lanes: readonly Lane[],
  {
    labelsWidth,
    heights,
    widthRem = labelWidthRem,
    tickEvery = 5,
    minMinute = V.minMinute,
    line = V.line,
  }: VerticalOptions,
): VerticalLayout {
  const total = Math.max(0, ...schedule.map((s) => s.end));
  const scale = timeScale(schedule, total);
  const lanesRight = V.axis + lanes.length * V.lane;
  // A wide gutter between the lanes and the labels, where leaders bend.
  const labelsLeft = lanesRight + 1.75;
  const width = Math.max(labelsWidth, 6);

  const sized = schedule.map((item) => {
    const text = verticalText(item);
    // A warning chip wraps as a whole, so give it its own line.
    const lines = Math.max(1, Math.ceil(widthRem(text) / width)) + (item.note ? 1 : 0);
    return { item, text, height: heights?.get(text) ?? lines * line };
  });
  // Stretch time so the labels mostly sit level with their bars.
  const needed = sized.reduce((n, s) => n + s.height + V.labelGap, 0);
  const minute = total ? Math.max(minMinute, needed / total) : minMinute;
  const y = (m: number, after = false) =>
    V.top + m * minute + (after && scale.breakAt != null ? V.gap : 0);

  const laneIndex = (name: string) => lanes.findIndex((l) => l.name === name);
  const bars: VerticalBar[] = schedule.map((item) => {
    const left = V.axis + laneIndex(item.lane) * V.lane + (V.lane - V.bar) / 2;
    const instant = isInstant(item);
    const start = y(item.start, item.afterBreak);
    const end = y(item.end, item.afterBreak);
    return instant
      ? { item, left, top: start - V.bar / 2, height: V.bar, instant }
      : { item, left, top: start, height: Math.max(end - start, V.bar), instant };
  });

  // Labels stack in step order. Each leader attaches near the top of its bar
  // (a dot at its centre), staggered when bars start together, so leaders
  // run in order and never cross.
  const withBars = sized
    .map((s, i) => ({ ...s, bar: bars[i] }))
    .sort((a, b) => stepNumber(a.item) - stepNumber(b.item) || a.item.start - b.item.start);
  let floor = 0;
  let prevFrom = -Infinity;
  const labels = withBars.map((s) => {
    const natural = s.bar.instant
      ? s.bar.top + s.bar.height / 2
      : s.bar.top + Math.min(0.375, s.bar.height / 2);
    const fromY = Math.min(
      Math.max(natural, prevFrom + 0.25),
      s.bar.top + s.bar.height - (s.bar.instant ? s.bar.height / 2 : 0.125),
    );
    prevFrom = fromY;
    const top = Math.max(fromY - line / 2, floor);
    floor = top + s.height + V.labelGap;
    return {
      item: s.item,
      text: s.text,
      top,
      height: s.height,
      fromX: s.bar.left + V.bar,
      fromY,
    };
  });

  const axisEnd = scale.breakAt ?? total;
  const ticks = ticksUpTo(axisEnd, tickEvery, tickEvery * 0.75).map((t) => ({
    minutes: t,
    y: y(t),
  }));
  const bottom = Math.max(
    ...bars.map((b) => b.top + b.height),
    ...labels.map((l) => l.top + l.height),
    0,
  );
  return {
    bars,
    labels,
    ticks,
    height: bottom + V.top,
    lanesRight,
    labelsLeft,
    ...(scale.breakAt != null && { breakY: y(scale.breakAt) + V.gap / 2 }),
  };
}
