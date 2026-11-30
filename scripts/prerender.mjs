// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.
//
// Runs after the client and server builds. Writes one complete HTML page per
// route into dist/ (index plus each post), a 404 page, and sitemap.xml, so
// search engines can index every recipe without running JavaScript.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const server = await import(pathToFileURL(join(root, "dist-ssr", "entry-server.js")).href);
const template = readFileSync(join(dist, "index.html"), "utf8");

if (!template.includes('<div id="root"></div>') || !template.includes("</head>"))
  throw new Error("prerender: dist/index.html lacks the root element or </head>");

export function fill(page) {
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${page.title}</title>`)
    .replace("</head>", `    ${page.head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${page.html}</div>`);
}

const base = server.routes()[0];
let written = 0;
for (const route of server.routes()) {
  const file = join(dist, route.slice(base.length), "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, fill(server.render(route)));
  written++;
}
writeFileSync(join(dist, "404.html"), fill(server.render(base)));
writeFileSync(join(dist, "sitemap.xml"), server.sitemap());
console.log(`prerender: wrote ${written} pages, 404.html, and sitemap.xml`);
