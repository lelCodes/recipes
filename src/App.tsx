// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import "./App.css";
import { useEffect } from "react";
import { BackLink, FooterCredits, ThemeSwitcher, useTheme } from "@lelcodes/ui";
import { BlogPost, formatPostDate } from "./components/blog-post";
import { POSTS, findPost, type Post } from "./posts";
import { BASE, postHref, slugFromPath } from "./route";
import { AUTHOR, pageMeta, SITE_TITLE } from "./seo";

function PostIndex() {
  return (
    <>
      <h1>{SITE_TITLE}</h1>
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

function PostPage({ post }: { post: Post }) {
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

// `path` is passed when prerendering. In the browser it is read from the URL.
function App({ path }: { path?: string }) {
  const [theme, setTheme] = useTheme();
  const slug = slugFromPath(path ?? window.location.pathname);
  const post = slug ? findPost(slug) : undefined;

  useEffect(() => {
    document.title = pageMeta(post).title;
  }, [post]);

  return (
    <main className="page">
      <BackLink />
      <ThemeSwitcher theme={theme} onChange={setTheme} />
      {post ? <PostPage post={post} /> : <PostIndex />}
      <FooterCredits
        licenseHref="https://github.com/lelCodes/recipes/blob/main/LICENSE"
        repoHref="https://github.com/lelCodes/recipes"
        repoLabel="recipes on GitHub"
        year={2026}
      />
    </main>
  );
}

export default App;
