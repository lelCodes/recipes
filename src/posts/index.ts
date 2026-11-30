// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { cranberrySauce } from "./cranberry-sauce";
import { japaneseSweetPotatoCasserole } from "./japanese-sweet-potato-casserole";
import type { Post } from "./types";

export type { Post } from "./types";

// Newest first. Add each new post's import here.
export const POSTS: readonly Post[] = [cranberrySauce, japaneseSweetPotatoCasserole].sort((a, b) =>
  b.date.localeCompare(a.date),
);

export function findPost(slug: string) {
  return POSTS.find((p) => p.slug === slug);
}
