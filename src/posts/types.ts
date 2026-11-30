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
  // Search-result summary (meta description and Recipe data), about 150 characters.
  description: string;
  // Search keywords and category for the Recipe data.
  keywords?: readonly string[];
  category?: string;
  // Photo path under public/, such as "images/cranberry-sauce.jpg". Google
  // shows recipe results with a photo only.
  image?: string;
  // The post's main recipe, whose total time and servings show in the index.
  recipe?: Recipe;
  body: ReactNode;
}
