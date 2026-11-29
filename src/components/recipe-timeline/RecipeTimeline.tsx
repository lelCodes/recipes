// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type RefObject,
} from "react";
import {
  durationFits,
  durationOf,
  isInstant,
  labelOf,
  laneColor,
  lanesOf,
  placeCallouts,
  ticksUpTo,
  type Placed,
  type ScheduleItem,
} from "./schedule-layout";
import "./recipe-timeline.css";

export interface RecipeTimelineProps extends Omit<ComponentProps<"figure">, "children"> {
  schedule: readonly ScheduleItem[];
  // Axis tick spacing in minutes.
  tickEvery?: number;
}

// The track's live width in rem, so label packing matches the real layout.
// Falls back to 40rem where layout cannot be measured.
function useTrackRem(ref: RefObject<HTMLDivElement | null>) {
  const [rem, setRem] = useState(40);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const observer = new ResizeObserver(() => {
      if (el.clientWidth > 0) setRem(el.clientWidth / root);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return rem;
}

function whenOf(s: ScheduleItem) {
  return isInstant(s) ? `minute ${s.start}` : `${durationOf(s)}, minute ${s.start} to ${s.end}`;
}

// Height of one callout row in rem.
const ROW_REM = 1.5;

// Height of the minute axis in rem. Lower labels start below it, and their
// lines run up behind it to reach the bars.
const AXIS_REM = 1.25;

function Callouts({
  placed,
  side,
  offset = 0,
}: {
  placed: Placed[];
  side: "above" | "below";
  offset?: number;
}) {
  if (placed.length === 0) return null;
  return (
    <div className={`recipe-timeline-row recipe-timeline-callouts-${side}`} aria-hidden="true">
      <span />
      <div
        className="recipe-timeline-zone"
        style={{
          marginTop: offset ? `-${offset}rem` : undefined,
          height: `${(Math.max(...placed.map((p) => p.row)) + 1) * ROW_REM + 0.25 + offset}rem`,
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
              [side === "above" ? "bottom" : "top"]: 0,
              // The line ends at the middle of its label row, where the elbow meets the text.
              height: `${p.row * ROW_REM + ROW_REM / 2 + 0.25 + offset}rem`,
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
  const pct = (minutes: number) => (total ? (minutes / total) * 100 : 0);
  const lanes = lanesOf(schedule);
  const trackRef = useRef<HTMLDivElement>(null);
  const trackRem = useTrackRem(trackRef);
  // The first lane labels upward and the rest downward, so labels sit
  // outside the bars on the side nearest their lane.
  const above = placeCallouts(
    schedule.filter((s) => s.lane === lanes[0]),
    total,
    trackRem,
  );
  const below = placeCallouts(
    schedule.filter((s) => s.lane !== lanes[0]),
    total,
    trackRem,
  );
  const ticks = ticksUpTo(total, tickEvery);

  return (
    <figure {...props} className={className ? `recipe-timeline ${className}` : "recipe-timeline"}>
      <div className="recipe-timeline-scroll">
        <div className="recipe-timeline-chart">
          <Callouts placed={above} side="above" />
          {lanes.map((lane, i) => (
            <div
              key={lane}
              className="recipe-timeline-row recipe-timeline-lane"
              style={{ "--lane": laneColor(i) } as CSSProperties}
            >
              <span className="recipe-timeline-lane-name">{lane}</span>
              <div className="recipe-timeline-track" ref={i === 0 ? trackRef : undefined}>
                {ticks.map((t) => (
                  <span
                    key={t}
                    className="recipe-timeline-gridline"
                    aria-hidden="true"
                    style={{ left: `${pct(t)}%` }}
                  />
                ))}
                <ul className="recipe-timeline-bars" aria-label={lane}>
                  {schedule
                    .filter((s) => s.lane === lane)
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
                            ? { left: `${pct(s.start)}%` }
                            : { left: `${pct(s.start)}%`, width: `${pct(s.end - s.start)}%` }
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
              {ticks.map((t) => (
                <span key={t} className="recipe-timeline-tick" style={{ left: `${pct(t)}%` }}>
                  {t} min
                </span>
              ))}
            </div>
          </div>
          <Callouts placed={below} side="below" offset={AXIS_REM} />
        </div>
      </div>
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
        </ul>
      </figcaption>
    </figure>
  );
}
