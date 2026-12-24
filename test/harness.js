// Runs the page in a node `vm` sandbox with a fake DOM, so tests can drive it and read what it shows.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const site = new URL("../site/", import.meta.url);

const pageHtml = () => readFileSync(new URL("index.html", site), "utf8");

/** Text of the page's own inline module script. */
export function pageScript() {
  const html = pageHtml();
  const blocks = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)];
  if (blocks.length !== 1) throw new Error(`expected one inline module script, found ${blocks.length}`);
  return blocks[0][1];
}

// The script is one `{ … }` block, so its names are invisible from outside.
// Expose the ones the tests drive, just before the block's closing brace.
// S is imported from model.js, so tests change it in place rather than reassigning it.
const HOOK = ";globalThis.__h={get S(){return S},model,events,verdict,pipe,caught,sum,win,need,sync,render};";

/** @param {string} src */
function expose(src) {
  if (!src.trimEnd().endsWith("}")) throw new Error("inline script no longer ends with its wrapping block's }");
  const end = src.lastIndexOf("}");
  return src.slice(0, end) + HOOK + src.slice(end);
}

function fakeDom() {
  /** @type {Map<string, any>} */
  const els = new Map();
  // The mode panels and tab links sync() toggles via querySelectorAll, in page order.
  const html = pageHtml();
  const panels = [...html.matchAll(/<[a-z]+ [^>]*data-m="([a-z]+)"[^>]*>/g)].map(([tag, m]) => ({
    dataset: { m },
    hidden: /\shidden[\s>]/.test(tag),
  }));
  const nav = html.match(/<nav[\s\S]*?<\/nav>/)?.[0] ?? "";
  const links = [...nav.matchAll(/href="(#[a-z]+)"/g)].map(([, hash]) => ({
    hash,
    attrs: /** @type {Record<string, string>} */ ({}),
    setAttribute(/** @type {string} */ k, /** @type {string} */ v) {
      this.attrs[k] = String(v);
    },
  }));
  if (!panels.length || !links.length) throw new Error("no data-m panels or nav links found in index.html");
  const make = (/** @type {string} */ id) => ({
    id,
    innerHTML: "",
    textContent: "",
    value: "",
    _checked: false,
    // Radio groups: area (a-*) and power (p-*). Checking one unchecks the rest, as in a browser.
    get checked() {
      return this._checked;
    },
    set checked(v) {
      const group = this.id.match(/^(a|p)-/)?.[0];
      if (v && group) for (const [k, e] of els) if (k !== this.id && k.startsWith(group)) e._checked = false;
      this._checked = !!v;
    },
    hidden: false,
    attrs: /** @type {Record<string, string>} */ ({}),
    width: 0,
    height: 0,
    style: {},
    dataset: {},
    clientWidth: 800,
    clientHeight: 400,
    classList: { add() {}, remove() {} },
    setAttribute(/** @type {string} */ k, /** @type {string} */ v) {
      this.attrs[k] = String(v);
    },
    addEventListener() {},
    scrollIntoView() {},
    observe() {},
    getContext() {
      throw new Error("canvas drawing is not faked; terrain images never load in the sandbox");
    },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 400 }),
  });
  const document = {
    getElementById(/** @type {string} */ id) {
      if (!els.has(id)) els.set(id, make(id));
      return els.get(id);
    },
    createElement: () => make(""),
    querySelectorAll(/** @type {string} */ sel) {
      if (sel === "[data-m]") return panels;
      if (sel === "nav a") return links;
      throw new Error(`querySelectorAll(${sel}) is not faked`);
    },
  };
  return { els, panels, links, document };
}

/** Load terrain.js, then the page's module script (and the model.js it imports), into a fresh sandbox. */
export async function loadPage() {
  const { els, panels, links, document } = fakeDom();
  // Images never fire onload, so the map layers stay unloaded and drawMap stops early.
  class Image {}
  const sandbox = {
    document,
    location: { hash: "" },
    addEventListener() {},
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    ResizeObserver: class {
      observe() {}
    },
    Image,
  };
  const ctx = vm.createContext(sandbox);
  /** @type {any} */ (sandbox).window = ctx;
  vm.runInContext(readFileSync(new URL("terrain.js", site), "utf8"), ctx, { filename: "terrain.js" });
  const page = new vm.SourceTextModule(expose(pageScript()), { context: ctx, identifier: "index.html" });
  await page.link((/** @type {string} */ spec) => {
    if (spec !== "./model.js") throw new Error(`page imports ${spec}, which the harness doesn't load`);
    const src = readFileSync(new URL("model.js", site), "utf8");
    return new vm.SourceTextModule(src, { context: ctx, identifier: "model.js" });
  });
  await page.evaluate();
  /** @type {any} */
  const h = /** @type {any} */ (ctx).__h;
  if (!h) throw new Error("page script ran but the test hook was not installed");
  return { h, els, panels, links };
}

/**
 * Everything the page has written into its elements (keyed by id, sorted), which mode
 * panels are hidden, and which tab link is current.
 * @param {Awaited<ReturnType<typeof loadPage>>} page
 */
export function shown({ els, panels, links }) {
  /** @type {Record<string, object>} */
  const out = {
    "[data-m]": panels.map((p) => `${p.dataset.m}:${p.hidden ? "hidden" : "shown"}`),
    "nav a": links.map((l) => `${l.hash}:${l.attrs["aria-current"]}`),
  };
  for (const id of [...els.keys()].sort()) {
    const e = els.get(id);
    const v = {
      innerHTML: e.innerHTML,
      textContent: e.textContent,
      value: e.value,
      checked: e.checked,
      hidden: e.hidden,
      attrs: e.attrs,
    };
    out[id] = JSON.parse(JSON.stringify(v));
  }
  return out;
}

// Platform math libraries disagree around the 17th significant digit (macOS vs the Linux CI
// runner, same Node). Round every number, including decimals inside recorded strings, to 12.
const SIG = 12;
const round = (/** @type {number} */ x) => Number(x.toPrecision(SIG));

/**
 * @param {any} v
 * @returns {any}
 */
export function normalize(v) {
  if (typeof v === "number") return Number.isFinite(v) ? round(v) : v;
  if (typeof v === "string") return v.replace(/-?\d*\.\d+(?:e[-+]?\d+)?/g, (m) => String(round(Number(m))));
  if (Array.isArray(v)) return v.map(normalize);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, normalize(x)]));
  return v;
}
