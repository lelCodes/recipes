// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import "./App.css";
import { useEffect } from "react";
import { BackLink, FooterCredits, ThemeSwitcher, useTheme } from "@lelcodes/ui";
import { BlogPost, formatPostDate } from "./components/blog-post";
import { POSTS, findPost, type Post } from "./posts";
import { useHashRoute } from "./use-hash-route";

const SITE_TITLE = "Recipes";
const BYLINE = "Lauren Vu";

function PostIndex() {
  return (
    <>
      <h1>{SITE_TITLE}</h1>
      <ul className="post-list">
        {POSTS.map((p) => (
          <li key={p.slug} className="post-list-item">
            <a href={`#/${p.slug}`} className="post-list-link">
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
      <a href="#/" className="all-recipes">
        ← All recipes
      </a>
      <BlogPost
        title={post.title}
        date={post.date}
        byline={BYLINE}
        lede={post.lede}
        locale="en-US"
        className="post"
      >
        {post.body}
      </BlogPost>
    </>
  );
}

function App() {
  const [theme, setTheme] = useTheme();
  const slug = useHashRoute();
  const post = slug ? findPost(slug) : undefined;

  useEffect(() => {
    document.title = post ? `${post.title} | ${SITE_TITLE}` : SITE_TITLE;
    window.scrollTo(0, 0);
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
