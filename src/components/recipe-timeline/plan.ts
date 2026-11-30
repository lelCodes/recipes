// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.
//
// Planner-ready recipe steps. A recipe describes what each step needs, not
// when it happens; schedulePlan() computes the minutes. The same data is meant
// to feed a later multi-dish planner that shares the cook's hands, burners,
// and oven across several recipes.

import type { ScheduleItem } from "./schedule-layout";

export interface PlanStep {
  // Stable id that other steps name in `after`.
  id: string;
  // Number shown on the chart, matching the steps table.
  step: string;
  label: string;
  // Display lane ("Prep", "Large pot").
  lane: string;
  // Appliance the lane belongs to ("Stove").
  group?: string;
  // Can wait well after the step before it (even a day). Drawn after a break.
  afterBreak?: boolean;
  // Typical minutes. For a quick action, the minutes of hands-on time it
  // takes; it still draws as a dot.
  minutes: number;
  // Upper end when the time varies ("8 to 12 min").
  maxMinutes?: number;
  // A moment rather than a span (add, cover, remove). Drawn as a dot, and it
  // holds no equipment.
  quick?: boolean;
  // Waiting time: the cook's hands are free. Drawn with a dashed border.
  passive?: boolean;
  // Steps that must finish before this one starts.
  after?: readonly string[];
  // Equipment held for the whole step ("burner", "oven 350°F"). Two steps
  // holding the same equipment cannot overlap.
  uses?: readonly string[];
  note?: string;
}

export interface PlanHold {
  // How long the finished dish stays good after its final step.
  minutes: number;
  note?: string;
}

export interface Scheduled {
  id: string;
  start: number;
  end: number;
}

// The cook is one resource: active steps (including quick actions) never
// overlap. Steps are placed in listed order at the earliest minute their
// dependencies, the cook's hands, and their equipment allow, so prep listed
// after a waiting step fills that waiting time.
export function schedulePlan(plan: readonly PlanStep[]): Map<string, Scheduled> {
  const done = new Map<string, Scheduled>();
  let handsFree = 0;
  const equipmentFree = new Map<string, number>();
  for (const s of plan) {
    if (done.has(s.id)) throw new Error(`plan: duplicate step id "${s.id}"`);
    let start = 0;
    for (const dep of s.after ?? []) {
      const d = done.get(dep);
      if (!d)
        throw new Error(`plan: step "${s.id}" depends on "${dep}", which is not listed before it`);
      start = Math.max(start, d.end);
    }
    if (!s.passive) start = Math.max(start, handsFree);
    if (!s.quick) for (const e of s.uses ?? []) start = Math.max(start, equipmentFree.get(e) ?? 0);
    const end = s.quick ? start : start + s.minutes;
    if (!s.passive) handsFree = start + s.minutes;
    if (!s.quick) for (const e of s.uses ?? []) equipmentFree.set(e, end);
    done.set(s.id, { id: s.id, start, end });
  }
  return done;
}

// Minutes from the first step to the last one finishing.
export function planMinutes(plan: readonly PlanStep[]) {
  return Math.max(0, ...[...schedulePlan(plan).values()].map((s) => s.end));
}

// The computed plan in the form RecipeTimeline draws.
export function planToSchedule(plan: readonly PlanStep[]): ScheduleItem[] {
  const times = schedulePlan(plan);
  return plan.map((s) => {
    const t = times.get(s.id)!;
    return {
      lane: s.lane,
      ...(s.group && { group: s.group }),
      ...(s.afterBreak && { afterBreak: true }),
      step: s.step,
      label: s.label,
      start: t.start,
      end: t.end,
      ...(s.passive && { passive: true }),
      ...(s.note && { note: s.note }),
    };
  });
}
