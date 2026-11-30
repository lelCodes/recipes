// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { RecipeCard, type Recipe } from "../components/recipe-card";
import type { Post } from "./types";

export const cranberrySauceRecipe: Recipe = {
  title: "Cranberry Sauce",
  totalTime: "27 min",
  servings: "8 to 10",
  times: [
    { label: "Prep", value: "4 min" },
    { label: "Cook", value: "18 min" },
    { label: "Cool", value: "5 min" },
  ],
  ingredients: [
    <>
      1 bag <strong>cranberries</strong>
    </>,
    <>
      1+ cup <strong>orange juice</strong> with pulp
    </>,
    <>
      1 cup <strong>sugar</strong>, with extra to taste
    </>,
    <>
      1 tsp <strong>cinnamon</strong>
    </>,
    <>
      2-3 slices <strong>ginger</strong>
    </>,
    <>
      Zest of 1 <strong>lemon</strong>
    </>,
    <>
      Juice of 1 <strong>lemon</strong> (optional)
    </>,
    <>
      <strong>Salt</strong>, to taste
    </>,
  ],
  steps: [
    {
      action: (
        <>
          <mark>Rinse</mark> the <strong>cranberries</strong> and <mark>pick out</mark> any soft
          ones
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Slice</mark> <strong>ginger</strong> into 2-3 coins
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Measure</mark> the <strong>sugar</strong> and <strong>orange juice</strong>
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Combine</mark> <strong>sugar</strong>, <strong>orange juice</strong>,{" "}
          <strong>cranberries</strong>, and <strong>ginger</strong> in a pot over low heat
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Heat</mark> until simmering
        </>
      ),
    },
    {
      checkpoint: "While the pot heats",
      action: (
        <>
          <mark>Zest</mark> the <strong>lemon</strong>, and <mark>juice</mark> it if using
        </>
      ),
    },
    {
      checkpoint: "When simmering",
      action: (
        <>
          <mark>Add</mark> <strong>cinnamon</strong>
        </>
      ),
    },
    {
      checkpoint: "When bubbling",
      action: (
        <>
          <mark>Cover</mark> with lid
        </>
      ),
    },
    {
      checkpoint: "Intermittently",
      note: "Watch for bubbling up and overflow. Lower the heat or crack the lid if it rises.",
      action: (
        <>
          <mark>Check</mark> whether the <strong>cranberries</strong> have burst
        </>
      ),
    },
    {
      checkpoint: "After cranberries burst",
      action: (
        <>
          <mark>Taste and adjust</mark>: add <strong>orange juice</strong> or <strong>water</strong>{" "}
          as needed, plus <strong>salt</strong> and extra <strong>sugar</strong> to taste
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Stir in</mark> <strong>lemon zest</strong>, and <strong>lemon juice</strong> if
          using
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Remove</mark> from heat
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Remove</mark> <strong>ginger</strong> slices
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Serve</mark>, or cool first
        </>
      ),
    },
  ],
  // Planner-ready steps: durations, dependencies, and equipment. Minutes are
  // computed by schedulePlan(); prep listed after a waiting step fills it.
  plan: [
    {
      id: "rinse",
      step: "1",
      label: "Rinse and sort cranberries",
      lane: "Prep",
      minutes: 2,
      maxMinutes: 3,
      uses: ["counter"],
    },
    { id: "slice", step: "2", label: "Slice ginger", lane: "Prep", minutes: 1, uses: ["counter"] },
    {
      id: "measure",
      step: "3",
      label: "Measure sugar and juice",
      lane: "Prep",
      minutes: 1,
      uses: ["counter"],
    },
    {
      id: "combine",
      step: "4",
      label: "Combine in pot",
      lane: "Pot",
      minutes: 1,
      quick: true,
      after: ["rinse", "slice", "measure"],
    },
    {
      id: "heat",
      step: "5",
      label: "Heat until simmering",
      lane: "Pot",
      minutes: 4,
      maxMinutes: 6,
      passive: true,
      after: ["combine"],
      uses: ["burner"],
    },
    {
      id: "zest",
      step: "6",
      label: "Zest and juice lemon",
      lane: "Prep",
      minutes: 2,
      uses: ["counter"],
    },
    {
      id: "cinnamon",
      step: "7",
      label: "Add cinnamon",
      lane: "Pot",
      minutes: 1,
      quick: true,
      after: ["heat"],
    },
    {
      id: "cover",
      step: "8",
      label: "Cover with lid",
      lane: "Pot",
      minutes: 1,
      quick: true,
      after: ["cinnamon"],
    },
    {
      id: "simmer",
      step: "9",
      label: "Simmer until berries burst",
      lane: "Pot",
      minutes: 11,
      maxMinutes: 15,
      passive: true,
      after: ["heat"],
      uses: ["burner"],
      note: "Watch for overflow",
    },
    {
      id: "taste",
      step: "10",
      label: "Taste and adjust",
      lane: "Pot",
      minutes: 2,
      after: ["simmer"],
      uses: ["burner"],
    },
    {
      id: "stir",
      step: "11",
      label: "Stir in zest and juice",
      lane: "Pot",
      minutes: 1,
      after: ["taste", "zest"],
      uses: ["burner"],
    },
    {
      id: "off",
      step: "12",
      label: "Remove from heat",
      lane: "Pot",
      minutes: 1,
      quick: true,
      after: ["stir"],
    },
    {
      id: "ginger",
      step: "13",
      label: "Remove ginger",
      lane: "Pot",
      minutes: 1,
      quick: true,
      after: ["off"],
    },
    {
      id: "cool",
      step: "14",
      label: "Serve, or cool",
      lane: "Pot",
      minutes: 5,
      passive: true,
      after: ["off"],
    },
  ],
  // Keeps at room temperature for up to 2 hours, so it can finish well before
  // the main dish.
  hold: {
    minutes: 120,
    note: "Serve warm, at room temperature, or chilled. Refrigerate for up to a week.",
  },
};

export const cranberrySauce: Post = {
  slug: "cranberry-sauce",
  title: "Cranberry Sauce",
  date: "2026-11-28",
  recipe: cranberrySauceRecipe,
  description:
    "Homemade cranberry sauce with orange juice, cinnamon, ginger, and lemon, with a timeline of what to prep while it simmers. Ready in 27 minutes.",
  keywords: ["cranberry sauce", "homemade cranberry sauce", "Thanksgiving", "orange", "ginger"],
  category: "Sauce",
  body: (
    <>
      <RecipeCard recipe={cranberrySauceRecipe} />
    </>
  ),
};
