import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");

test("CI pins Node from .nvmrc, so the golden master's number formatting matches", () => {
  assert.match(ci, /node-version-file: \.nvmrc/);
});

test("CI runs lint, typecheck and tests", () => {
  for (const step of ["npm ci", "npm run lint", "npm run typecheck", "npm test"]) assert.ok(ci.includes(`run: ${step}`), step);
});
