import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  // Absolute base, since each post is prerendered into its own folder
  // (/recipes/<slug>/index.html) and relative asset paths would break there.
  base: "/recipes/",
  // Bundle the UI package into the prerender build so its CSS imports resolve.
  ssr: { noExternal: ["@lelcodes/ui"] },
  plugins: [react()],
  server: { port: 5818, watch: { ignored: ["**/coverage/**", "**/dist/**"] } },
  test: {
    // Site tests only — e2e/ belongs to Playwright.
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.mjs"],
    // Provide an in-memory localStorage for every test (see the setup file).
    // Test files opt into jsdom per-file via `// @vitest-environment jsdom`.
    setupFiles: ["./src/test-setup.ts"],
    // Inline the package so Vite transforms its bundled CSS imports; left
    // externalized, Node's ESM loader chokes on `@lelcodes/ui`'s `.css` side effects.
    server: { deps: { inline: ["@lelcodes/ui"] } },
  },
});
