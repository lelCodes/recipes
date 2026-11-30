// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.
//
// Build-time renderer. scripts/prerender.mjs calls render() once per page and
// writes the HTML into dist/, so each recipe ships as a complete page.

import { renderToString } from "react-dom/server";
import App from "./App";
import { findPost, POSTS } from "./posts";
import { ABOUT_PATH, ABOUT_SLUG, absoluteUrl, BASE, postHref, slugFromPath } from "./route";
import { headTags, pageMeta } from "./seo";

export function routes() {
  return [BASE, ABOUT_PATH, ...POSTS.map((p) => postHref(p.slug))];
}

export function render(path: string) {
  const slug = slugFromPath(path);
  const isAbout = slug === ABOUT_SLUG;
  const meta = pageMeta(slug && !isAbout ? findPost(slug) : undefined, isAbout);
  return { html: renderToString(<App path={path} />), title: meta.title, head: headTags(meta) };
}

export function sitemap() {
  const urls = [
    { loc: absoluteUrl(BASE), lastmod: POSTS[0]?.date },
    { loc: absoluteUrl(ABOUT_PATH), lastmod: undefined },
    ...POSTS.map((p) => ({ loc: absoluteUrl(postHref(p.slug)), lastmod: p.date })),
  ];
  const entries = urls
    .map(
      (u) =>
        `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}
