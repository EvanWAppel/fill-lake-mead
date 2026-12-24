import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

// wrangler.jsonc allows // comments; ours are whole-line only.
const raw = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
const cfg = JSON.parse(raw.replace(/^\s*\/\/.*$/gm, ""));

test("worker name matches the dashboard Worker (Workers Builds fails otherwise)", () => {
  assert.equal(cfg.name, "fill-lake-mead");
});

test("serves site/ as static assets with no Worker script", () => {
  assert.equal(cfg.main, undefined);
  assert.equal(cfg.assets.directory, "./site");
  assert.ok(existsSync(new URL("../site/index.html", import.meta.url)));
});

test("custom domain is fill-lake-mead.evanappel.me", () => {
  assert.deepEqual(cfg.routes, [{ pattern: "fill-lake-mead.evanappel.me", custom_domain: true }]);
});

test("compatibility date is set", () => {
  assert.match(cfg.compatibility_date, /^\d{4}-\d{2}-\d{2}$/);
});

test("has a previews block, which Workers Builds' default preview command requires", () => {
  assert.deepEqual(cfg.previews, {});
});
