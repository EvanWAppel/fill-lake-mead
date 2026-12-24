import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("node matches the pinned version", () => {
  const pinned = readFileSync(new URL("../.nvmrc", import.meta.url), "utf8").trim();
  assert.equal(process.versions.node, pinned);
});
