// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import type { ReactNode } from "react";
import type { Recipe } from "../components/recipe-card";

export interface Post {
  // URL fragment: the post lives at #/<slug>.
  slug: string;
  title: string;
  // ISO date, YYYY-MM-DD.
  date: string;
  lede?: string;
  // The post's main recipe, whose total time and servings show in the index.
  recipe?: Recipe;
  body: ReactNode;
}
