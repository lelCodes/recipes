// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { RecipeCard, type Recipe } from "../components/recipe-card";
import { BASE, originalPhotoHref } from "../route";
import type { Post } from "./types";

export const cranberrySauceRecipe: Recipe = {
  title: "Cranberry Sauce",
  // Source text: recipe-md/cranberry-sauce.md
  intro: (
    <p>
      For the first Thanksgiving I attended as an adult, I was asked to bring cranberry sauce. I
      knew there had to be something better than the weird, canned, not jello cranberry sauce. I
      started from a recipe online and have improved it over the years. The hardest part is picking
      good cranberries...
    </p>
  ),
  photo: {
    src: `${BASE}images/cranberry-sauce.jpg`,
    alt: "Homemade cranberry sauce with whole and burst berries in a glass bowl with a white spoon, on a red lid",
    width: 1254,
    height: 1254,
    credit: (
      <>
        Photo cleaned up with NoteGPT.{" "}
        <a href={originalPhotoHref("cranberry-sauce")}>See the original</a>.
      </>
    ),
  },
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
          <mark>Rinse</mark> the <strong>cranberries</strong>
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Pick out</mark> any soft <strong>cranberries</strong>
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Cut</mark> the <strong>ginger</strong> into 2-3 thin slices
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
          <mark>Combine</mark> the <strong>sugar</strong>, <strong>orange juice</strong>,{" "}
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
          <mark>Zest</mark> the <strong>lemon</strong>
        </>
      ),
    },
    {
      checkpoint: "While the pot heats",
      action: (
        <>
          <mark>Juice</mark> the <strong>lemon</strong>, if using
        </>
      ),
    },
    {
      checkpoint: "Once it simmers",
      action: (
        <>
          <mark>Add</mark> the <strong>cinnamon</strong>
        </>
      ),
    },
    {
      checkpoint: "When it starts bubbling",
      action: (
        <>
          <mark>Cover</mark> with a lid
        </>
      ),
    },
    {
      checkpoint: "Every few minutes",
      action: (
        <>
          <mark>Check</mark> whether the <strong>cranberries</strong> have burst
        </>
      ),
      note: "Lower the heat if it starts to bubble over",
    },
    {
      checkpoint: "After the cranberries burst",
      action: (
        <>
          <mark>Taste</mark> the sauce
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Adjust</mark> with <strong>orange juice</strong> or <strong>water</strong>,{" "}
          <strong>salt</strong>, and extra <strong>sugar</strong> as needed
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Stir in</mark> the <strong>lemon zest</strong> and <strong>lemon juice</strong>
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Remove</mark> from the heat
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Remove</mark> the <strong>ginger</strong> slices
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Serve</mark> warm, or let it cool first
        </>
      ),
    },
  ],
  // Planner-ready steps: durations, dependencies, and equipment. Minutes are
  // computed by schedulePlan(); prep listed after a waiting step fills it.
  notes: [
    "Add the lemon zest and juice right before taking the pot off the heat, or the flavor will be lost.",
  ],
  plan: [
    {
      id: "rinse",
      step: "1-2",
      label: "Rinse and sort cranberries",
      lane: "Prep",
      minutes: 2,
      maxMinutes: 3,
      uses: ["counter"],
    },
    { id: "slice", step: "3", label: "Cut ginger", lane: "Prep", minutes: 1, uses: ["counter"] },
    {
      id: "measure",
      step: "4",
      label: "Measure sugar and juice",
      lane: "Prep",
      minutes: 1,
      uses: ["counter"],
    },
    {
      id: "combine",
      step: "5",
      label: "Combine in pot",
      lane: "Pot",
      minutes: 1,
      quick: true,
      after: ["rinse", "slice", "measure"],
    },
    {
      id: "heat",
      step: "6",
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
      step: "7a-7b",
      label: "Zest and juice the lemon",
      lane: "Prep",
      minutes: 2,
      uses: ["counter"],
    },
    {
      id: "cinnamon",
      step: "8",
      label: "Add cinnamon",
      lane: "Pot",
      minutes: 1,
      quick: true,
      after: ["heat"],
    },
    {
      id: "cover",
      step: "9",
      label: "Cover with a lid",
      lane: "Pot",
      minutes: 1,
      quick: true,
      after: ["cinnamon"],
    },
    {
      id: "simmer",
      step: "10",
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
      step: "11-12",
      label: "Taste and adjust",
      lane: "Pot",
      minutes: 2,
      after: ["simmer"],
      uses: ["burner"],
    },
    {
      id: "stir",
      step: "13",
      label: "Stir in zest and juice",
      lane: "Pot",
      minutes: 1,
      after: ["taste", "zest"],
      uses: ["burner"],
    },
    {
      id: "off",
      step: "14",
      label: "Remove from heat",
      lane: "Pot",
      minutes: 1,
      quick: true,
      after: ["stir"],
    },
    {
      id: "ginger",
      step: "15",
      label: "Remove ginger",
      lane: "Pot",
      minutes: 1,
      quick: true,
      after: ["off"],
    },
    {
      id: "cool",
      step: "16",
      label: "Serve or let cool",
      lane: "Serve",
      minutes: 5,
      passive: true,
      afterBreak: true,
      after: ["ginger"],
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
    "Homemade cranberry sauce with orange juice, cinnamon, ginger, and lemon, with a timeline of what to prep while it simmers. Ready in 28 minutes.",
  keywords: ["cranberry sauce", "homemade cranberry sauce", "Thanksgiving", "orange", "ginger"],
  category: "Sauce",
  body: (
    <>
      <RecipeCard recipe={cranberrySauceRecipe} showTitle={false} />
    </>
  ),
};
