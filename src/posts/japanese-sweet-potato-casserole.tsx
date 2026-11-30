// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { RecipeCard, Temp, type Recipe } from "../components/recipe-card";
import { BASE, originalPhotoHref } from "../route";
import type { Post } from "./types";

export const japaneseSweetPotatoCasseroleRecipe: Recipe = {
  title: "Japanese Sweet Potato Casserole",
  // Source text: recipe-md/japanese-sweet-potato-casserole.md
  intro: (
    <p>
      While making sweet potato casserole, I wondered what would happen if I used Japanese sweet
      potatoes. I couldn't find a recipe, so I developed this one for Thanksgiving 2025. It is a
      tribute to my mother, who loves Japanese sweet potatoes and enjoys sweets in moderation.
    </p>
  ),
  photo: {
    src: `${BASE}images/japanese-sweet-potato-casserole.jpg`,
    alt: "Japanese sweet potato casserole in a glass bowl, topped with toasted marshmallows, with a scoop taken out to show the pale golden filling",
    width: 1254,
    height: 1254,
    credit: (
      <>
        Photo cleaned up with NoteGPT.{" "}
        <a href={originalPhotoHref("japanese-sweet-potato-casserole")}>See the original</a>.
      </>
    ),
  },
  totalTime: "60 min",
  times: [
    { label: "Prep", value: "10 min" },
    { label: "Cook", value: "50 min" },
  ],
  servings: "6 to 8",
  ingredients: [
    <>
      4 lbs <strong>Japanese sweet potatoes</strong>
    </>,
    <>
      8 tbsp <strong>butter</strong>, plus more for greasing
    </>,
    <>
      1 cup <strong>cream</strong>
    </>,
    <>
      Zest of 1 <strong>orange</strong>
    </>,
    <>
      ½ <strong>nutmeg</strong> seed, grated
    </>,
    <>
      1 tbsp <strong>rosemary</strong>
    </>,
    <>
      <strong>Salt</strong>, to taste
    </>,
    <>
      1 cup <strong>walnuts</strong> or <strong>pecans</strong>
    </>,
    <>
      Mini <strong>marshmallows</strong>, for topping
    </>,
    <>
      <strong>Maple syrup</strong>, to serve (optional)
    </>,
  ],
  steps: [
    {
      action: (
        <>
          <mark>Preheat</mark> the oven to <Temp f={350} />
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Bring</mark> a large pot of <strong>water</strong> to a boil
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Peel</mark> the <strong>Japanese sweet potatoes</strong>
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Cube</mark> the <strong>potatoes</strong>
        </>
      ),
    },
    {
      checkpoint: "When the water boils",
      action: (
        <>
          <mark>Add</mark> the <strong>potatoes</strong> and a pinch of <strong>salt</strong>
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Boil</mark> until fork-tender
        </>
      ),
    },
    {
      checkpoint: "When the oven is hot",
      action: (
        <>
          <mark>Roast</mark> the <strong>walnuts</strong> or <strong>pecans</strong> for{" "}
          <data value="5-10 min">5 to 10 minutes</data> at <Temp f={350} />
        </>
      ),
    },
    {
      checkpoint: "While the potatoes boil",
      action: (
        <>
          <mark>Zest</mark> the <strong>orange</strong>
        </>
      ),
    },
    {
      checkpoint: "While the potatoes boil",
      action: (
        <>
          <mark>Grate</mark> the <strong>nutmeg</strong>
        </>
      ),
    },
    {
      checkpoint: "While the potatoes boil",
      action: (
        <>
          <mark>Chop</mark> the <strong>rosemary</strong>
        </>
      ),
    },
    {
      checkpoint: "While the potatoes boil",
      action: (
        <>
          <mark>Grease</mark> a baking pan with <strong>butter</strong>
        </>
      ),
    },
    {
      checkpoint: "While the potatoes boil",
      action: (
        <>
          <mark>Brown</mark> the <strong>butter</strong> in a small pot over medium heat
        </>
      ),
      note: "Browned butter burns quickly",
    },
    {
      checkpoint: "When the butter stops popping",
      action: (
        <>
          <mark>Pour</mark> the <strong>brown butter</strong> into a heatproof bowl so it does not
          burn
        </>
      ),
    },
    {
      checkpoint: "When the potatoes are fork-tender",
      action: (
        <>
          <mark>Drain</mark> the <strong>potatoes</strong> in a colander
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Let</mark> the <strong>potatoes</strong> sit in the colander for{" "}
          <data value="1 min">1 minute</data>
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Mash</mark> the <strong>potatoes</strong> with the <strong>brown butter</strong> in
          the pot
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Stir in</mark> the <strong>cream</strong>, <strong>orange zest</strong>,{" "}
          <strong>nutmeg</strong>, <strong>rosemary</strong>, and <strong>salt</strong> to taste
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Spread</mark> the mash in the greased pan
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Top</mark> with the roasted <strong>nuts</strong>
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Bake</mark> for <data value="15-20 min">15 to 20 minutes</data> at <Temp f={350} />
        </>
      ),
    },
    {
      checkpoint: "Before serving",
      action: (
        <>
          <mark>Top</mark> with <strong>marshmallows</strong>
        </>
      ),
    },
    {
      action: (
        <>
          <mark>Toast</mark> at <Temp f={350} /> until golden brown
        </>
      ),
    },
  ],
  notes: [
    "I prefer walnuts over pecans here, but both are delicious.",
    "My husband suggested using ginger to elevate the dish. I will have to try that next time.",
    "Serve with maple syrup for extra sweetness.",
    "Fresh rosemary is preferred, but dried rosemary also works well.",
    "Thyme is another good herb to add.",
  ],
  // Planner-ready steps. Minutes are computed by schedulePlan(); prep listed
  // after a waiting step fills it.
  plan: [
    {
      id: "preheat",
      step: "1",
      label: "Preheat oven to 350°F",
      lane: "Oven",
      minutes: 12,
      maxMinutes: 15,
      passive: true,
      uses: ["oven"],
    },
    {
      id: "water",
      step: "2",
      label: "Bring water to a boil",
      lane: "Large pot",
      group: "Stove",
      minutes: 10,
      passive: true,
      uses: ["large burner"],
    },
    {
      id: "peel",
      step: "3-4",
      label: "Peel and cube potatoes",
      lane: "Prep",
      minutes: 10,
      maxMinutes: 15,
      uses: ["counter"],
    },
    {
      id: "add",
      step: "5",
      label: "Add potatoes and salt",
      lane: "Large pot",
      group: "Stove",
      minutes: 1,
      quick: true,
      after: ["water", "peel"],
    },
    {
      id: "boil",
      step: "6",
      label: "Boil until fork-tender",
      lane: "Large pot",
      group: "Stove",
      minutes: 15,
      maxMinutes: 20,
      passive: true,
      after: ["add"],
      uses: ["large burner"],
    },
    {
      id: "roast",
      step: "7",
      label: "Roast nuts",
      lane: "Oven",
      minutes: 7,
      maxMinutes: 10,
      passive: true,
      after: ["preheat"],
      uses: ["oven"],
    },
    {
      id: "season",
      step: "8a-8c",
      label: "Zest, grate, and chop",
      lane: "Prep",
      minutes: 4,
      uses: ["counter"],
    },
    { id: "grease", step: "8d", label: "Grease pan", lane: "Prep", minutes: 1 },
    {
      id: "butter",
      step: "8e",
      label: "Brown the butter",
      lane: "Small pot",
      group: "Stove",
      minutes: 5,
      uses: ["small burner"],
      note: "Burns quickly",
    },
    {
      id: "pour",
      step: "9",
      label: "Pour the butter into a bowl",
      lane: "Small pot",
      group: "Stove",
      minutes: 1,
      quick: true,
      after: ["butter"],
    },
    {
      id: "drain",
      step: "10-11",
      label: "Drain and let sit",
      lane: "Large pot",
      group: "Stove",
      minutes: 2,
      after: ["boil"],
    },
    {
      id: "mash",
      step: "12",
      label: "Mash with brown butter",
      lane: "Large pot",
      group: "Stove",
      minutes: 4,
      after: ["drain", "pour"],
    },
    {
      id: "mix",
      step: "13",
      label: "Stir in cream and seasoning",
      lane: "Large pot",
      group: "Stove",
      minutes: 2,
      after: ["mash", "season"],
    },
    {
      id: "pan",
      step: "14-15",
      label: "Fill pan, top with nuts",
      lane: "Assemble",
      minutes: 2,
      after: ["mix", "grease", "roast"],
    },
    {
      id: "bake",
      step: "16",
      label: "Bake",
      lane: "Oven",
      minutes: 15,
      maxMinutes: 20,
      passive: true,
      after: ["pan"],
      uses: ["oven"],
    },
    {
      id: "toast",
      step: "17-18",
      label: "Top with marshmallows, toast",
      lane: "Oven",
      minutes: 10,
      maxMinutes: 15,
      afterBreak: true,
      after: ["bake"],
      uses: ["oven"],
    },
  ],
  // Stays warm about 30 minutes covered; reheat at 350°F before topping.
  hold: {
    minutes: 30,
    note: "Keep covered. Rewarm at 350°F for about 10 minutes, then add the topping.",
  },
};

export const japaneseSweetPotatoCasserole: Post = {
  slug: "japanese-sweet-potato-casserole",
  title: "Japanese Sweet Potato Casserole",
  date: "2026-11-29",
  recipe: japaneseSweetPotatoCasseroleRecipe,
  description:
    "Japanese sweet potato casserole with brown butter, cream, orange zest, nutmeg, and rosemary under marshmallows, with a timeline of what to do while the potatoes boil.",
  keywords: [
    "Japanese sweet potato casserole",
    "satsumaimo",
    "sweet potato casserole",
    "Thanksgiving",
    "brown butter",
  ],
  category: "Side dish",
  body: (
    <>
      <RecipeCard recipe={japaneseSweetPotatoCasseroleRecipe} showTitle={false} />
    </>
  ),
};
