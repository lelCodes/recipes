// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { type ComponentProps, type ReactNode } from "react";
import { formatPostDate } from "./format-post-date";
import "./blog-post.css";

export interface BlogPostProps extends Omit<ComponentProps<"article">, "title"> {
  title: ReactNode;
  // ISO date (YYYY-MM-DD), shown in a long form and kept machine-readable in
  // <time dateTime>. Parsed as a calendar date, so no timezone shifts the day.
  date?: string;
  byline?: ReactNode;
  // One line under the title, such as a summary of the post.
  lede?: ReactNode;
  // Locale for the shown date. Defaults to the reader's.
  locale?: string;
  // Post body: prose, images, and components such as RecipeCard.
  children?: ReactNode;
}

export function BlogPost({
  title,
  date,
  byline,
  lede,
  locale,
  className,
  children,
  ...props
}: BlogPostProps) {
  const hasByline = byline != null && byline !== "";
  const hasMeta = Boolean(date) || hasByline;
  return (
    <article {...props} className={className ? `blog-post ${className}` : "blog-post"}>
      <header className="blog-post-header">
        <h1 className="blog-post-title">{title}</h1>
        {lede != null && lede !== "" && <p className="blog-post-lede">{lede}</p>}
        {hasMeta && (
          <p className="blog-post-meta">
            {date && <time dateTime={date}>{formatPostDate(date, locale)}</time>}
            {date && hasByline && (
              <span className="blog-post-separator" aria-hidden="true">
                {" · "}
              </span>
            )}
            {hasByline && <span className="blog-post-byline">{byline}</span>}
          </p>
        )}
      </header>
      <div className="blog-post-body">{children}</div>
    </article>
  );
}
