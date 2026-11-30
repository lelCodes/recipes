// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import "./App.css";
import { useEffect } from "react";
import { BackLink, FooterCredits, ThemeSwitcher, useTheme } from "@lelcodes/ui";
import { AboutPage } from "./pages/about/AboutPage";
import { IndexPage } from "./pages/index/IndexPage";
import { PostPage } from "./pages/post/PostPage";
import { findPost } from "./posts";
import { ABOUT_SLUG, slugFromPath } from "./route";
import { pageMeta } from "./seo";

// `path` is passed when prerendering. In the browser it is read from the URL.
function App({ path }: { path?: string }) {
  const [theme, setTheme] = useTheme();
  const slug = slugFromPath(path ?? window.location.pathname);
  const isAbout = slug === ABOUT_SLUG;
  const post = slug && !isAbout ? findPost(slug) : undefined;
  const meta = pageMeta(post, isAbout);

  useEffect(() => {
    document.title = meta.title;
  }, [meta.title]);

  return (
    <main className="page">
      <BackLink />
      <ThemeSwitcher theme={theme} onChange={setTheme} />
      {isAbout ? <AboutPage /> : post ? <PostPage post={post} /> : <IndexPage />}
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
