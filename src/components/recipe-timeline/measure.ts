// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.
//
// Browser measurements shared by the horizontal and vertical timelines.

import { useEffect, useState, type RefObject } from "react";

// The track's live width in rem, so label packing matches the real layout.
// Falls back to 40rem where layout cannot be measured.
export function useTrackRem(ref: RefObject<HTMLDivElement | null>) {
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

// Measures label widths with the page's real font, so packing matches what
// the browser draws. Until fonts load, and where there is no canvas (tests,
// prerendering), the estimate in placeCallouts applies.
export function useLabelWidth(ref: RefObject<HTMLDivElement | null>) {
  const [measure, setMeasure] = useState<((text: string, note?: string) => number) | undefined>();
  useEffect(() => {
    const el = ref.current;
    const ctx =
      typeof document !== "undefined" && document.createElement("canvas").getContext?.("2d");
    if (!el || !ctx) return;
    let live = true;
    const build = () => {
      if (!live) return;
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const family = getComputedStyle(el).fontFamily;
      setMeasure(() => (text: string, note?: string) => {
        ctx.font = `${0.875 * root}px ${family}`;
        // Text, its 0.75rem elbow padding, and a 0.5rem gap to the next label.
        let px = ctx.measureText(text).width + 1.25 * root;
        if (note) {
          ctx.font = `${0.75 * root}px ${family}`;
          // Chip text, its padding and border, and its left margin.
          px += ctx.measureText(`⚠ ${note}`).width + 1.25 * root + 2;
        }
        return px / root;
      });
    };
    build();
    document.fonts?.ready.then(build);
    return () => {
      live = false;
    };
  }, [ref]);
  return measure;
}
