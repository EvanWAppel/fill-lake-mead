// Golden master: what the page computes and shows must not change.
// Record with UPDATE_GOLDEN=1 npm test, and only on purpose.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { loadPage, normalize, shown } from "./harness.js";
import { SCENARIOS, TIMES } from "./scenarios.js";

const FILE = new URL("golden.json", import.meta.url);

/** @param {any} h */
function compute(h) {
  const S = h.S;
  if (S.mode === "pipeline") return { pipe: h.pipe() };
  if (S.mode === "floods") {
    const [a, b] = h.win();
    const got = h.caught(b);
    return { win: [a, b], caught: got.map((/** @type {any} */ g) => ({ n: g.f.n, a: g.a, b: g.b, v: g.v })), total: h.sum(got) };
  }
  const at = TIMES.map((t) => {
    const { over, ...m } = h.model(t);
    return { t, ...m, over1: over(1), over3: over(3) };
  });
  return { need: h.need(), model: at, events: h.events(), verdict: h.verdict(h.model(1)) };
}

async function record() {
  /** @type {Record<string, any>} */
  const out = {};
  for (const [name, over] of SCENARIOS) {
    // A fresh page per scenario, so nothing one leaves behind can mask another.
    const page = await loadPage();
    const { h } = page;
    Object.assign(h.S, over);
    h.sync();
    const screens = TIMES.map((t) => {
      h.render(t);
      return { t, shown: shown(page) };
    });
    out[name] = normalize(JSON.parse(JSON.stringify({ S: h.S, computed: compute(h), screens })));
  }
  return out;
}

test("page output matches the golden master", async () => {
  const now = await record();
  if (process.env.UPDATE_GOLDEN) writeFileSync(FILE, JSON.stringify(now, null, 1) + "\n");
  assert.ok(existsSync(FILE), "no golden.json yet; record it with UPDATE_GOLDEN=1 npm test");
  const want = JSON.parse(readFileSync(FILE, "utf8"));
  assert.deepEqual(Object.keys(now), Object.keys(want));
  for (const name of Object.keys(want)) assert.deepEqual(now[name], want[name], name);
});
