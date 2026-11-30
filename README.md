<!-- lint-structure: off -->
<!-- lint-acronyms: off -->

# Cooking Crumbles

Cooking Crumbles, the recipe blog for lelcodes.github.io, served at `lelcodes.github.io/recipes`. Built from [site-template](https://github.com/lelCodes/site-template) with Vite, React 19, and TypeScript. Themes, the switcher, and the back link come from **[@lelcodes/ui](https://www.npmjs.com/package/@lelcodes/ui)**. Each post renders with `BlogPost` and embeds a `RecipeCard`, whose optional `schedule` draws a `RecipeTimeline`: one lane per place of work, so overlapping bars show steps done in parallel. These three components live in [src/components/](src/components/) until they move into the package.

## Where to Find Things

```
src/
├── main.tsx                 entry: theme seed, old #/ link redirect
├── App.tsx                  shell: picks the page, theme switcher, footer
├── entry-server.tsx         build-time renderer for prerendered pages
├── route.ts                 page paths (/recipes/<slug>/, /recipes/about/)
├── seo.ts                   page titles, search summaries, Recipe data
├── pages/
│   ├── index/               recipe list
│   ├── post/                one recipe post
│   └── about/               About page, text from recipe-md/about.md
├── components/
│   ├── blog-post/           BlogPost: title, date, byline, body
│   ├── recipe-card/         RecipeCard: photo, intro, ingredients, steps table, notes
│   └── recipe-timeline/     RecipeTimeline (horizontal), VerticalTimeline (phones, tablets, print), scheduler (plan.ts)
└── posts/                   one file per recipe post
recipe-md/                   your drafts: about.md, intros, site description
scripts/prerender.mjs        writes each page's HTML, 404.html, sitemap.xml
public/images/               published recipe photos
photo-originals/              unedited originals of AI-cleaned photos, linked from each photo credit
```

## Adding a Post

1. Create `src/posts/<slug>.tsx` exporting a `Post` whose `body` holds the prose and a `RecipeCard`.
2. Add its import to `POSTS` in [src/posts/index.ts](src/posts/index.ts), and give the post a `description` (about 150 characters) for search results.
3. Add a photo under `public/images/` and set the post's `image`, since Google shows recipe results with a photo only.
4. Once every recipe in a source file has a post, move the file from `sources/to-convert/` to `sources/converted/`.

## Commands

| Command          | Effect                                           |
| ---------------- | ------------------------------------------------ |
| `npm run dev`    | Vite dev server                                  |
| `npm run verify` | Lint, format check, tests, and build             |
| `npm run smoke`  | Build, then the iPhone SE Playwright smoke suite |

## Branch Flow

`dev` is the default working branch, and CI runs there. `main` is deploy-only: a linear fast-forward from `dev`, gated on `verify` and the SE smoke suite, that triggers the Pages deploy.

## AI Usage

See [AI-USAGE.md](AI-USAGE.md).

## License

GNU General Public License v3.0 or later. See [LICENSE](LICENSE). Copyright © 2026 lelCodes.
