// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { Children, useEffect, useRef, type ReactNode } from "react";

// Phones and tablets narrower than this start with the chart collapsed.
export const COLLAPSE_QUERY = "(max-width: 63.99rem)";

// The Gantt chart section: a disclosure whose first child (the heading) is
// the toggle. Open by default, collapsed on narrow screens, and always open
// while printing.
export function GanttChart({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia?.(COLLAPSE_QUERY).matches) el.open = false;
    let wasOpen = el.open;
    const before = () => {
      wasOpen = el.open;
      el.open = true;
    };
    const after = () => {
      el.open = wasOpen;
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  const [heading, ...rest] = Children.toArray(children);
  return (
    <details ref={ref} className="recipe-card-gantt" open>
      <summary>{heading}</summary>
      {rest}
    </details>
  );
}
