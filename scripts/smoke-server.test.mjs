// @vitest-environment node
import { expect, test } from "vitest";
import config from "../playwright.config.ts";

test("smoke starts its own server on this repo's port", () => {
  const { command, url, reuseExistingServer } = config.webServer;
  const { port } = new URL(url);
  expect(reuseExistingServer).toBe(false);
  expect(port).not.toBe("4173");
  expect(new URL(config.use.baseURL).port).toBe(port);
  expect(command).toContain(`--port ${port} --strictPort`);
});
