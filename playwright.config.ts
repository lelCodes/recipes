import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  // A port of this repo's own, and no reuse: a server already listening there
  // fails the run, so smoke only ever tests this repo's build.
  use: { baseURL: "http://127.0.0.1:4314" },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4314 --strictPort",
    url: "http://127.0.0.1:4314/recipes/",
    reuseExistingServer: false,
  },
});
