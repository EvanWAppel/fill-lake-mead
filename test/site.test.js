// What the page's <head> and links promise, checked from the HTML source.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const site = new URL("../site/", import.meta.url);
const html = readFileSync(new URL("index.html", site), "utf8");
const head = html.slice(0, html.indexOf("</head>"));
const meta = (/** @type {string} */ key) =>
  head.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]+)"`))?.[1];

test("has a description and social cards", () => {
  for (const key of ["description", "og:title", "og:description", "og:type", "og:url", "twitter:card"]) {
    assert.ok(meta(key), `missing ${key}`);
  }
  assert.equal(meta("og:url"), "https://fill-lake-mead.evanappel.me/");
});

test("favicon points at a file that exists", () => {
  const href = head.match(/<link rel="icon"[^>]* href="([^"]+)"/)?.[1];
  assert.ok(href, "no favicon link");
  assert.ok(existsSync(new URL(href, site)), href);
});

test("drops the claude.ai artifact search meta", () => {
  assert.ok(!head.includes("claude:search"));
});

test("loads scripts only from this site, and styles only from Google Fonts", () => {
  for (const [, src] of html.matchAll(/<script[^>]* src="([^"]+)"/g)) assert.ok(!/^[a-z]+:|^\/\//.test(src), src);
  for (const [, href] of html.matchAll(/<link[^>]* href="(https?:[^"]+)"/g)) {
    assert.ok(href.startsWith("https://fonts.googleapis.com/"), href);
  }
});

test("every Sources link is https", () => {
  for (const [, href] of html.matchAll(/<a[^>]* href="([^"#][^"]*)"/g)) assert.ok(href.startsWith("https://"), href);
});

test("social card image: large card, absolute URL, file present at 1200×630", () => {
  assert.equal(meta("twitter:card"), "summary_large_image");
  assert.equal(meta("og:image"), "https://fill-lake-mead.evanappel.me/og.png");
  assert.equal(meta("og:image:width"), "1200");
  assert.equal(meta("og:image:height"), "630");
  assert.ok(meta("og:image:alt"));
  const png = readFileSync(new URL("og.png", site));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});

test("every scene color the CSS recolors is one the script still draws", () => {
  const css = html.slice(html.indexOf("<style>"), html.indexOf("</style>"));
  const script = html.slice(html.indexOf('<script type="module">'));
  const keyed = [...css.matchAll(/\.scenes \[(fill|stroke)="(#[0-9a-f]+)"\]/g)];
  assert.ok(keyed.length, "no .scenes recolor selectors found");
  for (const [, attr, hex] of keyed) {
    const drawn = script.includes(`${attr}="${hex}"`) || (attr === "fill" && script.includes(`'${hex}'`));
    assert.ok(drawn, `.scenes [${attr}="${hex}"] matches nothing the script draws`);
  }
});
