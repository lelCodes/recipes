<!-- lint-structure: off -->
<!-- lint-acronyms: off -->

# Recipes

Recipe blog for lelcodes.github.io, served at `lelcodes.github.io/recipes`. Built from [site-template](https://github.com/lelCodes/site-template) with Vite, React 19, and TypeScript. Each post uses `BlogPost` from **[@lelcodes/ui](https://www.npmjs.com/package/@lelcodes/ui)** and embeds a `RecipeCard`.

## Layout

| Path                                     | Role                                                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [src/posts/](src/posts/)                 | One file per post, exporting a `Post` and its `Recipe`                                                       |
| [src/posts/index.ts](src/posts/index.ts) | `POSTS` list, newest first, and slug lookup                                                                  |
| [src/App.tsx](src/App.tsx)               | Post index and post page, chosen by the URL hash (`#/<slug>`)                                                |
| [.gitignore](.gitignore)                 | Also the to-convert checklist: each source file copied from another site is listed and stays out of the repo |

## Adding a Post

1. Create `src/posts/<slug>.tsx` exporting a `Post` whose `body` holds the prose and a `RecipeCard`.
2. Add its import to `POSTS` in [src/posts/index.ts](src/posts/index.ts).
3. Once every recipe in a source file has a post, move its line in [.gitignore](.gitignore) from **To convert** to **Converted**, so the file stays out of the repo.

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
