// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { isValidElement, type ReactNode } from "react";
import siteDescription from "../recipe-md/site-description.md?raw";
import type { Recipe, RecipeStep } from "./components/recipe-card";
import type { Post } from "./posts";
import { ABOUT_PATH, absoluteUrl, BASE, postHref } from "./route";

export const SITE_TITLE = "Cooking Crumbles";
// Source: recipe-md/site-description.md
export const SITE_DESCRIPTION = siteDescription.trim();
export const AUTHOR = "Lauren Vu";

// Plain text of a node, for markup such as <strong>sugar</strong>.
export function textOf(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

const collapse = (s: string) => s.replace(/\s+/g, " ").trim();

// "28 min" gives "PT28M", the duration format Recipe data uses.
export function isoDuration(time?: string) {
  const m = time && /^(\d+)\s*min/.exec(time);
  return m ? `PT${m[1]}M` : undefined;
}

function timeOf(recipe: Recipe, label: string) {
  return recipe.times?.find((t) => t.label === label)?.value;
}

function stepText(step: RecipeStep) {
  if ("section" in step) return "";
  const parts = [step.checkpoint, step.action, step.note].map((p) => collapse(textOf(p)));
  return parts.filter(Boolean).join(". ");
}

// schema.org Recipe data, which Google reads for recipe search results.
export function recipeJsonLd(post: Post, recipe: Recipe) {
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: collapse(textOf(recipe.title)),
    description: post.description,
    author: { "@type": "Person", name: AUTHOR },
    datePublished: post.date,
    url: absoluteUrl(postHref(post.slug)),
    ...(recipe.photo && { image: [absoluteUrl(recipe.photo.src)] }),
    ...(post.keywords && { keywords: post.keywords.join(", ") }),
    ...(post.category && { recipeCategory: post.category }),
    prepTime: isoDuration(timeOf(recipe, "Prep")),
    cookTime: isoDuration(timeOf(recipe, "Cook")),
    totalTime: isoDuration(recipe.totalTime),
    recipeYield: recipe.servings ? `${recipe.servings} servings` : undefined,
    recipeIngredient: recipe.ingredients.flatMap((i) =>
      typeof i === "object" && i !== null && "group" in i && "items" in i
        ? i.items.map((x) => collapse(textOf(x)))
        : [collapse(textOf(i as ReactNode))],
    ),
    recipeInstructions: recipe.steps
      .map(stepText)
      .filter(Boolean)
      .map((text) => ({ "@type": "HowToStep", text })),
  };
}

export interface PageMeta {
  title: string;
  description: string;
  canonical: string;
  image?: string;
  jsonLd?: object;
}

export function pageMeta(post: Post | undefined, isAbout = false): PageMeta {
  if (isAbout)
    return {
      title: `About | ${SITE_TITLE}`,
      description: SITE_DESCRIPTION,
      canonical: absoluteUrl(ABOUT_PATH),
    };
  if (!post)
    return { title: SITE_TITLE, description: SITE_DESCRIPTION, canonical: absoluteUrl(BASE) };
  return {
    title: `${post.title} | ${SITE_TITLE}`,
    description: post.description,
    canonical: absoluteUrl(postHref(post.slug)),
    image: post.recipe?.photo && absoluteUrl(post.recipe.photo.src),
    jsonLd: post.recipe && recipeJsonLd(post, post.recipe),
  };
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Head tags for a prerendered page. "<" in the JSON is escaped so no value can
// close the script element early.
export function headTags(meta: PageMeta) {
  const tags = [
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.canonical)}" />`,
  ];
  if (meta.image) tags.push(`<meta property="og:image" content="${escapeHtml(meta.image)}" />`);
  if (meta.jsonLd)
    tags.push(
      `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, "\\u003c")}</script>`,
    );
  return tags.join("\n    ");
}
