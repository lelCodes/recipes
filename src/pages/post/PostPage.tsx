// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import "./post-page.css";
import { BlogPost } from "../../components/blog-post";
import type { Post } from "../../posts";
import { BASE } from "../../route";
import { AUTHOR } from "../../seo";

export function PostPage({ post }: { post: Post }) {
  return (
    <>
      <a href={BASE} className="all-recipes">
        ← All recipes
      </a>
      <BlogPost
        title={post.title}
        date={post.date}
        byline={AUTHOR}
        lede={post.lede}
        locale="en-US"
        className="post"
      >
        {post.body}
      </BlogPost>
    </>
  );
}
