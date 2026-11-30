// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import "./index-page.css";
import { formatPostDate } from "../../components/blog-post";
import { POSTS } from "../../posts";
import { ABOUT_PATH, postHref } from "../../route";
import { SITE_DESCRIPTION, SITE_TITLE } from "../../seo";

export function IndexPage() {
  return (
    <>
      <h1>{SITE_TITLE}</h1>
      <p className="site-tagline">{SITE_DESCRIPTION}</p>
      <p className="site-nav">
        <a href={ABOUT_PATH}>About</a>
      </p>
      <ul className="post-list">
        {POSTS.map((p) => (
          <li key={p.slug} className="post-list-item">
            <a href={postHref(p.slug)} className="post-list-link">
              {p.title}
            </a>
            <time dateTime={p.date} className="post-list-date">
              {formatPostDate(p.date, "en-US")}
            </time>
            {p.recipe && (p.recipe.totalTime || p.recipe.servings) && (
              <dl className="post-list-facts">
                {p.recipe.totalTime && (
                  <div>
                    <dt>Total</dt>
                    <dd>{p.recipe.totalTime}</dd>
                  </div>
                )}
                {p.recipe.servings && (
                  <div>
                    <dt>Serves</dt>
                    <dd>{p.recipe.servings}</dd>
                  </div>
                )}
              </dl>
            )}
            {p.lede && <p className="post-list-lede">{p.lede}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
