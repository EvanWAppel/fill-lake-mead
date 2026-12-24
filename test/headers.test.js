// site/_headers: Cloudflare applies these to the static assets.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/** @returns {Record<string, Record<string, string>>} path pattern → header → value */
function parse() {
  const text = readFileSync(new URL("../site/_headers", import.meta.url), "utf8");
  /** @type {Record<string, Record<string, string>>} */
  const rules = {};
  let path = "";
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      // Cloudflare merges repeated blocks for the same path, so we do too.
      path = line.trim();
      rules[path] ??= {};
      continue;
    }
    const i = line.indexOf(":");
    if (i <= 0 || !path) throw new Error(`bad _headers line: ${JSON.stringify(line)}`);
    const name = line.slice(0, i).trim().toLowerCase();
    const value = line.slice(i + 1).trim();
    // Duplicate headers are joined with a comma, as Cloudflare does.
    rules[path][name] = rules[path][name] ? `${rules[path][name]}, ${value}` : value;
  }
  return rules;
}

const rules = parse();
const all = rules["/*"];
/** @param {string} name */
const directive = (name) =>
  all["content-security-policy"]
    .split(";")
    .map((d) => d.trim().split(/\s+/))
    .find(([n]) => n === name)
    ?.slice(1) ?? [];

test("every response gets the basic security headers", () => {
  assert.equal(all["x-content-type-options"], "nosniff");
  assert.equal(all["referrer-policy"], "strict-origin-when-cross-origin");
  assert.deepEqual(directive("frame-ancestors"), ["'none'"]);
  assert.deepEqual(directive("default-src"), ["'self'"]);
  assert.deepEqual(directive("object-src"), ["'none'"]);
});

test("the CSP allows what the page uses: inline script and styles, Google Fonts, data: images", () => {
  assert.ok(directive("script-src").includes("'unsafe-inline'"));
  assert.ok(directive("style-src").includes("'unsafe-inline'"));
  assert.ok(directive("style-src").includes("https://fonts.googleapis.com"));
  assert.ok(directive("font-src").includes("https://fonts.gstatic.com"));
  assert.ok(directive("img-src").includes("data:"));
});

test("the CSP allows the analytics beacon Cloudflare injects at the edge", () => {
  assert.ok(directive("script-src").includes("https://static.cloudflareinsights.com"));
  assert.ok(directive("connect-src").includes("https://cloudflareinsights.com"));
});

test("no rule sets no-transform, which would stop the beacon being injected", () => {
  for (const headers of Object.values(rules)) assert.ok(!(headers["cache-control"] ?? "").includes("no-transform"));
});

test("terrain.js gets a moderate cache, not immutable (its name isn't fingerprinted)", () => {
  const cc = rules["/terrain.js"]["cache-control"];
  assert.match(cc, /max-age=\d+/);
  assert.ok(!cc.includes("immutable"));
});

test("index.html and model.js keep the default revalidation, so they can't drift apart", () => {
  // Any rule other than /* and /terrain.js could match them (e.g. /*.js), so allow only those two.
  assert.deepEqual(Object.keys(rules).sort(), ["/*", "/terrain.js"]);
  assert.equal(all["cache-control"], undefined);
});
