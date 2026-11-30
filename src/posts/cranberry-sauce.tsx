// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { RecipeCard, type Recipe } from "../components/recipe-card";
import type { Post } from "./types";

export const cranberrySauceRecipe: Recipe = {
  title: "Cranberry Sauce",
  totalTime: "28 min",
  servings: "8 to 10",
  times: [
    { label: "Prep", value: "4 min" },
    { label: "Cook", value: "19 min" },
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
  // Estimated minutes. Prep work that the pot does not need yet runs during
  // its waiting time. Dots are quick actions with no duration.
  schedule: [
    { lane: "Prep", step: "1", label: "Rinse and sort cranberries", start: 0, end: 2 },
    { lane: "Prep", step: "2", label: "Slice ginger", start: 2, end: 3 },
    { lane: "Prep", step: "3", label: "Measure sugar and juice", start: 3, end: 4 },
    { lane: "Pot", step: "4", label: "Combine in pot", start: 4, end: 4 },
    { lane: "Pot", step: "5", label: "Heat until simmering", start: 4, end: 9, passive: true },
    { lane: "Prep", step: "6", label: "Zest and juice lemon", start: 5, end: 7 },
    { lane: "Pot", step: "7", label: "Add cinnamon", start: 8, end: 8 },
    { lane: "Pot", step: "8", label: "Cover with lid", start: 9, end: 9 },
    {
      lane: "Pot",
      step: "9",
      label: "Simmer until berries burst",
      note: "Watch for overflow",
      start: 9,
      end: 20,
      passive: true,
    },
    { lane: "Pot", step: "10", label: "Taste and adjust", start: 20, end: 22 },
    { lane: "Pot", step: "11", label: "Stir in zest and juice", start: 22, end: 23 },
    { lane: "Pot", step: "12", label: "Remove from heat", start: 23, end: 23 },
    { lane: "Pot", step: "13", label: "Remove ginger", start: 24, end: 24 },
    { lane: "Pot", step: "14", label: "Serve, or cool", start: 23, end: 28, passive: true },
  ],
};

export const cranberrySauce: Post = {
  slug: "cranberry-sauce",
  title: "Cranberry Sauce",
  date: "2026-11-28",
  recipe: cranberrySauceRecipe,
  description:
    "Homemade cranberry sauce with orange juice, cinnamon, ginger, and lemon, with a timeline of what to prep while it simmers. Ready in 28 minutes.",
  keywords: ["cranberry sauce", "homemade cranberry sauce", "Thanksgiving", "orange", "ginger"],
  category: "Sauce",
  body: (
    <>
      <RecipeCard recipe={cranberrySauceRecipe} />
    </>
  ),
};
