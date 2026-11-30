// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import aboutText from "../../../recipe-md/about.md?raw";

// recipe-md/about.md is the source; each blank-line-separated block is a paragraph.
export const ABOUT_PARAGRAPHS = aboutText
  .split(/\n\s*\n/)
  .map((p) => p.trim())
  .filter(Boolean);
