// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import "../post/post-page.css";
import "./about-page.css";
import { BASE } from "../../route";
import { ABOUT_PARAGRAPHS } from "./about-text";

export function AboutPage() {
  return (
    <>
      <a href={BASE} className="all-recipes">
        ← All recipes
      </a>
      <article className="about">
        <h1 className="about-title">About</h1>
        {ABOUT_PARAGRAPHS.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>
    </>
  );
}
