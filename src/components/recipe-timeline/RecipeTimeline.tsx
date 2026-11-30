// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { useRef, type ComponentProps, type CSSProperties } from "react";
import {
  durationFits,
  durationOf,
  isInstant,
  labelOf,
  laneColor,
  lanesOf,
  placeInStepOrder,
  calloutOverhang,
  tickInterval,
  orderAnchors,
  orderAnchorsRight,
  stepNumber,
  ticksUpTo,
  timeScale,
  type Placed,
  type ScheduleItem,
} from "./schedule-layout";
import { useLabelWidth, useTrackRem } from "./measure";
import { labelSides } from "./label-sides";

import { VerticalTimeline } from "./VerticalTimeline";
import "./recipe-timeline.css";

export interface RecipeTimelineProps extends Omit<ComponentProps<"figure">, "children"> {
  schedule: readonly ScheduleItem[];
  // Axis tick spacing in minutes.
  tickEvery?: number;
}

function whenOf(s: ScheduleItem) {
  return isInstant(s) ? `minute ${s.start}` : `${durationOf(s)}, minute ${s.start} to ${s.end}`;
}

// Height of one lane, and the gap between a lane's edge and its bar (a dot is
// smaller, so its gap is larger). Must match recipe-timeline.css.
const LANE_REM = 2.5;
const barInset = (item: ScheduleItem) => (isInstant(item) ? 0.75 : 0.375);

// Height of one callout row in rem.
const ROW_REM = 1.5;

// Height of the minute axis in rem. Lower labels start below it, and their
// lines run up behind it to reach the bars.
const AXIS_REM = 1.25;

function Callouts({
  placed,
  side,
  offset = 0,
  reach = () => 0,
}: {
  placed: Placed[];
  side: "above" | "below";
  offset?: number;
  // Extra rem from the zone's edge to the item's bar, so the line touches it.
  reach?: (item: ScheduleItem) => number;
}) {
  if (placed.length === 0) return null;
  return (
    <div className={`recipe-timeline-row recipe-timeline-callouts-${side}`} aria-hidden="true">
      <span />
      <div
        className="recipe-timeline-zone"
        style={{
          marginTop: offset ? `-${offset}rem` : undefined,
          // Below, a chip under the outermost label needs one more row.
          height: `${(Math.max(...placed.map((p) => p.row + (side === "below" && p.item.note ? 1 : 0))) + 1) * ROW_REM + 0.25 + offset}rem`,
        }}
      >
        {placed.map((p) => (
          <div
            key={`${p.item.lane}-${p.item.start}-${p.item.label}`}
            className={[
              "recipe-timeline-callout",
              p.facing === "left" && "recipe-timeline-callout-left",
            ]
              .filter(Boolean)
              .join(" ")}
            style={{
              ...(p.facing === "left" ? { right: `${100 - p.anchor}%` } : { left: `${p.anchor}%` }),
              [side === "above" ? "bottom" : "top"]: `-${reach(p.item)}rem`,
              // The line runs from its bar to the middle of its label row, where
              // the elbow meets the text.
              height: `${p.row * ROW_REM + ROW_REM / 2 + 0.25 + offset + reach(p.item)}rem`,
            }}
          >
            <span className="recipe-timeline-callout-text">
              {p.text}
              {p.item.note && <span className="recipe-timeline-note">⚠ {p.item.note}</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RecipeTimeline({
  schedule,
  tickEvery = 5,
  className,
  ...props
}: RecipeTimelineProps) {
  const total = Math.max(0, ...schedule.map((s) => s.end));
  const trackRef = useRef<HTMLDivElement>(null);
  const trackRem = useTrackRem(trackRef);
  // A narrow break: about 1.5rem wide, so the bars beside it stay close.
  const scale = timeScale(schedule, total, 1.5 / Math.max(trackRem, 1));
  const pct = scale.pct;
  // The axis runs to the break when there is one.
  const axisEnd = scale.breakAt ?? total;
  const lanes = lanesOf(schedule);
  // The top half of the lanes label upward and the rest downward, so labels
  // split between the two sides instead of crowding one.
  const laneIndex = (name: string) => lanes.findIndex((l) => l.name === name);
  const lanesAbove = new Set(lanes.slice(0, Math.ceil(lanes.length / 2)).map((l) => l.name));
  // When one side has more than twice the other's labels, the earliest
  // steps below move up (or the latest above move down) to cut empty rows.
  const isAbove = labelSides(schedule, (s) => lanesAbove.has(s.lane), "lopsided");
  const widthRem = useLabelWidth(trackRef);
  // Labels attach near the start of their bar, at points that rise in step
  // order, at least 0.5rem apart where the bars allow; a dot attaches at its
  // centre.
  const remPct = (rem: number) => (trackRem > 0 ? (rem / trackRem) * 100 : 0);
  const rangeOf = (s: ScheduleItem) => {
    const left = pct(s.start, s.afterBreak);
    if (isInstant(s)) return { lo: left, hi: left };
    const right = pct(s.end, s.afterBreak);
    const inset = Math.min(remPct(0.25), (right - left) / 2);
    return { lo: left + inset, hi: right - inset };
  };
  // Each side orders its own points: near bar starts above (text faces
  // right), near bar ends below (text faces left).
  const attachOf = new Map<ScheduleItem, number>();
  for (const above of [true, false]) {
    const side = schedule
      .filter((s) => isAbove.has(s) === above)
      .sort((x, y) => stepNumber(x) - stepNumber(y) || x.start - y.start);
    const points = (above ? orderAnchors : orderAnchorsRight)(side.map(rangeOf), remPct(0.5));
    side.forEach((s, i) => attachOf.set(s, points[i]));
  }
  const anchorPct = (s: ScheduleItem) => attachOf.get(s) ?? pct(s.start, s.afterBreak);
  const above = placeInStepOrder(
    schedule.filter((s) => isAbove.has(s)),
    total,
    "above",
    trackRem,
    widthRem,
    anchorPct,
  );
  const below = placeInStepOrder(
    schedule.filter((s) => !isAbove.has(s)),
    total,
    "below",
    trackRem,
    widthRem,
    anchorPct,
    // Below the lanes, the lane-name column is empty, so text facing left may
    // run into it. A conservative estimate of its width, as a share of the track.
    ((Math.max(...lanes.map((l) => l.name.length), 1) * 0.5 +
      1.5 +
      (lanes.some((l) => l.group) ? 1.5 : 0)) /
      Math.max(trackRem, 1)) *
      100,
  );
  const ticks = ticksUpTo(
    axisEnd,
    tickInterval(total, trackRem, tickEvery),
    trackRem > 0 ? (4 / trackRem) * total : undefined,
  );
  // Cut-axis mark, drawn on the axis and on each lane with a step after the
  // break.
  const breakMark = scale.breakAt != null && (
    <span
      className="recipe-timeline-break-mark"
      aria-hidden="true"
      style={{ left: `${pct(scale.breakAt) + scale.breakWidthPct / 2}%` }}
    >
      //
    </span>
  );
  // Room on the right for labels that could not fit on the chart, rounded so
  // the measured track width settles instead of jittering.
  const overhangRem =
    Math.ceil((Math.max(calloutOverhang(above), calloutOverhang(below)) / 100) * trackRem * 4) / 4;

  return (
    <figure {...props} className={className ? `recipe-timeline ${className}` : "recipe-timeline"}>
      <div className="recipe-timeline-scroll">
        <div
          className="recipe-timeline-chart"
          style={
            {
              "--group-gutter": lanes.some((l) => l.group) ? "1.5rem" : "0rem",
              "--lane-chars": Math.max(...lanes.map((l) => l.name.length), 1),
              ...(overhangRem > 0 && { paddingRight: `${0.5 + overhangRem}rem` }),
            } as CSSProperties
          }
        >
          <Callouts
            placed={above}
            side="above"
            reach={(item) => laneIndex(item.lane) * LANE_REM + barInset(item)}
          />
          {lanes.map((lane, i) => (
            <div
              key={lane.name}
              className={[
                "recipe-timeline-row",
                "recipe-timeline-lane",
                lane.group && "recipe-timeline-lane-grouped",
                lane.groupStart && "recipe-timeline-lane-group-start",
              ]
                .filter(Boolean)
                .join(" ")}
              style={{ "--lane": laneColor(lane.colour) } as CSSProperties}
            >
              <span className="recipe-timeline-lane-name">
                {lane.groupStart && (
                  <span
                    className="recipe-timeline-group-name"
                    style={{
                      height: `${lanes.filter((l) => l.group === lane.group).length * LANE_REM}rem`,
                    }}
                  >
                    {lane.group}
                  </span>
                )}
                {lane.name}
              </span>
              <div className="recipe-timeline-track" ref={i === 0 ? trackRef : undefined}>
                {ticks.map((t) => (
                  <span
                    key={t}
                    className="recipe-timeline-gridline"
                    aria-hidden="true"
                    style={{ left: `${pct(t)}%` }}
                  />
                ))}
                {schedule.some((s) => s.lane === lane.name && s.afterBreak) && breakMark}
                <ul
                  className="recipe-timeline-bars"
                  aria-label={lane.group ? `${lane.group}, ${lane.name}` : lane.name}
                >
                  {schedule
                    .filter((s) => s.lane === lane.name)
                    .map((s) => (
                      <li
                        key={`${s.start}-${s.label}`}
                        className={[
                          "recipe-timeline-bar",
                          s.passive && "recipe-timeline-bar-passive",
                          isInstant(s) && "recipe-timeline-bar-instant",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        style={
                          isInstant(s)
                            ? { left: `${pct(s.start, s.afterBreak)}%` }
                            : {
                                left: `${pct(s.start, s.afterBreak)}%`,
                                width: `${pct(s.end, s.afterBreak) - pct(s.start, s.afterBreak)}%`,
                              }
                        }
                        title={`${labelOf(s)}: ${whenOf(s)}`}
                      >
                        {durationFits(s, total) && (
                          <span className="recipe-timeline-bar-text" aria-hidden="true">
                            {durationOf(s)}
                          </span>
                        )}
                        <span className="recipe-timeline-sr">
                          {`${labelOf(s)}, ${whenOf(s)}${s.passive ? ", waiting" : ""}${s.note ? `. Caution: ${s.note}` : ""}`}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          ))}
          <div className="recipe-timeline-row recipe-timeline-axis" aria-hidden="true">
            <span />
            <div className="recipe-timeline-ticks">
              {breakMark}
              {ticks.map((t) => (
                <span key={t} className="recipe-timeline-tick" style={{ left: `${pct(t)}%` }}>
                  {t} min
                </span>
              ))}
            </div>
          </div>
          <Callouts
            placed={below}
            side="below"
            offset={AXIS_REM}
            reach={(item) => (lanes.length - 1 - laneIndex(item.lane)) * LANE_REM + barInset(item)}
          />
        </div>
      </div>
      <VerticalTimeline schedule={schedule} lanes={lanes} />
      <figcaption className="recipe-timeline-caption">
        <ul className="recipe-timeline-legend">
          <li>
            <span className="recipe-timeline-swatch" aria-hidden="true" />
            Solid border: active, hands-on
          </li>
          <li>
            <span
              className="recipe-timeline-swatch recipe-timeline-swatch-passive"
              aria-hidden="true"
            />
            Dashed border: inactive, waiting
          </li>
          <li>
            <span
              className="recipe-timeline-swatch recipe-timeline-swatch-instant"
              aria-hidden="true"
            />
            Dot: quick action
          </li>
          {scale.breakAt != null && (
            <li>
              <span className="recipe-timeline-legend-break" aria-hidden="true">
                //
              </span>
              Make-ahead point: stop here and finish later
            </li>
          )}
        </ul>
      </figcaption>
    </figure>
  );
}
