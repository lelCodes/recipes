// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import type { ReactNode } from "react";

export interface Post {
  // URL fragment: the post lives at #/<slug>.
  slug: string;
  title: string;
  // ISO date, YYYY-MM-DD.
  date: string;
  lede?: string;
  body: ReactNode;
}
