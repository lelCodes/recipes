// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

// Every post has its own path (/recipes/<slug>/) and its own prerendered HTML
// file, so search engines index each recipe as a separate page.
// Must match `base` in vite.config.ts (a test checks this).
export const BASE = "/recipes/";
export const SITE_ORIGIN = "https://lelcodes.github.io";

export const ABOUT_SLUG = "about";
export const ABOUT_PATH = `${BASE}${ABOUT_SLUG}/`;

export function postHref(slug: string) {
  return `${BASE}${slug}/`;
}

export function absoluteUrl(path: string) {
  return `${SITE_ORIGIN}${path}`;
}

// "/recipes/cranberry-sauce/" gives "cranberry-sauce"; the index gives "".
export function slugFromPath(pathname: string, base = BASE) {
  const rest = pathname.startsWith(base) ? pathname.slice(base.length) : "";
  return rest.replace(/\/?(index\.html)?$/, "").replace(/^\/+/, "");
}

// Old links used hash routes ("#/cranberry-sauce"). Returns the path that
// replaces one, or null when the hash is not an old route.
export function pathFromLegacyHash(hash: string, base = BASE) {
  const slug = hash.replace(/^#\/?/, "").replace(/\/+$/, "");
  return hash.startsWith("#/") && slug ? `${base}${slug}/` : null;
}

export const REPO_URL = "https://github.com/lelCodes/recipes";

// The unedited photo behind an AI-cleaned one, kept in the repo (not the site).
export function originalPhotoHref(slug: string) {
  return `${REPO_URL}/blob/main/photo-originals/${slug}_original.jpg`;
}
