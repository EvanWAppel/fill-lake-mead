// model.js stands alone: plain node can import it, given the terrain, with no page or DOM.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { S, model, pipe, useTerrain, CAP } from "../site/model.js";
import { normalize } from "./harness.js";

const golden = JSON.parse(readFileSync(new URL("golden.json", import.meta.url), "utf8"));
const terrainSrc = readFileSync(new URL("../site/terrain.js", import.meta.url), "utf8");
useTerrain(vm.runInNewContext(`${terrainSrc};TERRAIN`));

test("model() on the default storm matches the golden master", () => {
  const want = golden["rain: defaults"].computed.model.find((/** @type {any} */ m) => m.t === 1);
  const { over, ...got } = model(1);
  assert.deepEqual(normalize({ t: 1, ...JSON.parse(JSON.stringify(got)), over1: over(1), over3: over(3) }), want);
});

test("pipe() for each power source matches the golden master", () => {
  for (const power of /** @type {const} */ (["solar", "wind", "nuclear", "geo", "gas", "ccs"])) {
    assert.deepEqual(normalize(JSON.parse(JSON.stringify(pipe(power)))), golden[`pipeline: ${power}`].computed.pipe, power);
  }
});

test("a full lake is 26.12 million acre-feet", () => {
  assert.equal(CAP, 26.12e6);
  assert.equal(S.mode, "rain");
});
