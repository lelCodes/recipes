// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { useSyncExternalStore } from "react";

// Hash routing keeps every post reachable on GitHub Pages without a 404
// fallback: "#/cranberry-sauce" gives "cranberry-sauce", and "" or "#/" gives "".
export function slugFromHash(hash: string) {
  return hash.replace(/^#\/?/, "").replace(/\/+$/, "");
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function useHashRoute() {
  return useSyncExternalStore(subscribe, () => slugFromHash(window.location.hash));
}
