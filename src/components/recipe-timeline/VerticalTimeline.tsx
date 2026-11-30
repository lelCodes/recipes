// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { useLabelWidth, useTrackRem } from "./measure";
import { isInstant, laneColor, type Lane, type ScheduleItem } from "./schedule-layout";
import { V, verticalLayout } from "./vertical-layout";

// Must match the print line-height in recipe-timeline.css.
const PRINT_LINE = 1;
const PRINT_WIDTH = 25;

// The timeline for phones, tablets, and print: time runs down, each lane is a
// narrow column, and labels stack in step order on the right with leader
// lines back to their bars. Hidden from screen readers, since the horizontal
// chart and the steps table carry the same content.
export function VerticalTimeline({
  schedule,
  lanes,
}: {
  schedule: readonly ScheduleItem[];
  lanes: readonly Lane[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const widthRem = useTrackRem(ref);
  const measure = useLabelWidth(ref);
  const lanesRight = V.axis + lanes.length * V.lane;
  // Label heights as drawn, so wrapped labels stack without overlapping.
  const [heights, setHeights] = useState<Map<string, number>>();
  // Screens get 1rem per minute so bars and labels line up; print packs
  // tighter so the chart fits one page.
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    const before = () => flushSync(() => setPrinting(true));
    const after = () => setPrinting(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  const layout = verticalLayout(schedule, lanes, {
    minMinute: printing ? V.minMinute : 1,
    // Print uses one-line labels at a tighter line height (see the CSS), so
    // screen measurements do not apply.
    ...(printing && { line: PRINT_LINE }),
    // Print lays out before it can be measured, so it assumes the chart's
    // column on a Letter page beside the ingredients.
    labelsWidth: (printing ? PRINT_WIDTH : widthRem) - lanesRight - 1.75,
    widthRem: measure,
    heights: printing ? undefined : heights,
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const read = () => {
      const next = new Map<string, number>();
      el.querySelectorAll<HTMLElement>(".vt-label").forEach((label) => {
        if (label.offsetHeight > 0) next.set(label.dataset.text ?? "", label.offsetHeight / root);
      });
      if (next.size === 0) return;
      setHeights((prev) =>
        prev?.size === next.size &&
        [...next].every(([k, v]) => Math.abs((prev.get(k) ?? 0) - v) < 0.05)
          ? prev
          : next,
      );
    };
    const observer = new ResizeObserver(read);
    el.querySelectorAll(".vt-label").forEach((label) => observer.observe(label));
    return () => observer.disconnect();
  }, [schedule]);
  const colourOf = (name: string) => laneColor(lanes.find((l) => l.name === name)?.colour ?? 0);

  return (
    <div className="recipe-timeline-vertical" aria-hidden="true">
      {/* Each column is named above itself, read bottom to top. */}
      <div
        className="vt-heads"
        style={{
          height: `${Math.max(...lanes.map((l) => l.name.length)) * 0.45 + 0.25}rem`,
          width: `${layout.lanesRight}rem`,
        }}
      >
        {lanes.map((l, i) => (
          <span
            key={l.name}
            className="vt-head"
            style={
              {
                left: `${V.axis + i * V.lane + V.lane / 2}rem`,
                "--lane": colourOf(l.name),
              } as CSSProperties
            }
          >
            {l.name}
          </span>
        ))}
      </div>
      <div className="vt-chart" ref={ref} style={{ height: `${layout.height}rem` }}>
        {lanes.map((l, i) => (
          <span
            key={l.name}
            className="vt-lane-dot"
            style={
              {
                left: `${V.axis + i * V.lane + V.lane / 2}rem`,
                "--lane": colourOf(l.name),
              } as CSSProperties
            }
          />
        ))}
        {layout.ticks.map((t) => (
          <span key={t.minutes} className="vt-tick" style={{ top: `${t.y}rem` }}>
            <span className="vt-tick-label">{t.minutes} min</span>
            <span className="vt-grid" style={{ width: `${lanes.length * V.lane}rem` }} />
          </span>
        ))}
        {layout.breakY != null &&
          lanes.map((l, i) =>
            schedule.some((s) => s.lane === l.name && s.afterBreak) ? (
              <span
                key={l.name}
                className="vt-break"
                style={{
                  top: `${layout.breakY}rem`,
                  left: `${V.axis + i * V.lane + V.lane / 2}rem`,
                }}
              >
                //
              </span>
            ) : null,
          )}
        {/* Drawn at 1 unit = 1rem with no stretching, so every leader ends
            exactly where its label starts. */}
        <svg
          className="vt-leaders"
          width={`${layout.labelsLeft}rem`}
          height={`${layout.height}rem`}
          viewBox={`0 0 ${layout.labelsLeft} ${layout.height}`}
        >
          {layout.labels.map((l) => {
            const bend = layout.lanesRight + 0.375;
            const y1 = l.top + (printing ? PRINT_LINE : V.line) / 2;
            return (
              <path
                key={`${l.item.lane}-${l.item.start}-${l.item.label}`}
                d={`M ${l.fromX} ${l.fromY} H ${bend} L ${layout.labelsLeft - 0.5} ${y1} H ${layout.labelsLeft - 0.125}`}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>
        {layout.bars.map((b) => (
          <span
            key={`${b.item.lane}-${b.item.start}-${b.item.label}`}
            className={[
              "vt-bar",
              b.item.passive && "vt-bar-passive",
              isInstant(b.item) && "vt-bar-instant",
            ]
              .filter(Boolean)
              .join(" ")}
            style={
              {
                left: `${b.left}rem`,
                top: `${b.top}rem`,
                height: `${b.height}rem`,
                "--lane": colourOf(b.item.lane),
              } as CSSProperties
            }
          />
        ))}
        {layout.labels.map((l) => (
          <span
            key={`${l.item.lane}-${l.item.start}-${l.item.label}`}
            className="vt-label"
            data-text={l.text}
            style={{ top: `${l.top}rem`, left: `${layout.labelsLeft}rem` }}
          >
            {l.text}
            {l.item.note && <span className="recipe-timeline-note">⚠ {l.item.note}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
