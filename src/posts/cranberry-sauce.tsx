// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { RecipeCard, type Recipe } from "@lelcodes/ui";
import type { Post } from "./types";

export const cranberrySauceRecipe: Recipe = {
  title: "Cranberry Sauce",
  totalTime: "30 min",
  times: [
    { label: "Prep", value: "5 min" },
    { label: "Cook", value: "20 min" },
    { label: "Cool", value: "5 min" },
  ],
  ingredients: [
    "1 bag cranberries",
    "1+ cup orange juice",
    "1 cup sugar",
    "1 tsp cinnamon",
    "Zest of 1 lemon",
  ],
  steps: [
    { action: "Combine sugar, orange juice, and cranberries in a pot over low heat" },
    { checkpoint: "When simmering", action: "Add cinnamon" },
    { checkpoint: "When bubbling", action: "Cover with lid" },
    { checkpoint: "Intermittently", action: "Check whether the cranberries have burst" },
    {
      checkpoint: "After cranberries burst",
      action: "Taste and adjust: add orange juice or water as needed",
    },
    { action: "Add lemon zest" },
    { action: "Remove from heat" },
    { action: "Serve, or cool first" },
  ],
};

export const cranberrySauce: Post = {
  slug: "cranberry-sauce",
  title: "Cranberry Sauce",
  date: "2026-11-28",
  lede: "Orange, cinnamon, and lemon, ready in 30 minutes.",
  body: (
    <>
      {/* TODO(Lauren): replace this placeholder with the real intro. */}
      <p className="placeholder">Intro coming soon.</p>
      <RecipeCard recipe={cranberrySauceRecipe} />
    </>
  ),
};
