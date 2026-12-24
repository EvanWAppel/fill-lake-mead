// Runs the page in a node `vm` sandbox with a fake DOM, so tests can drive it and read what it shows.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const site = new URL("../site/", import.meta.url);

/** Text of the page's own inline script (the last <script> without a src). */
export function pageScript() {
  const html = readFileSync(new URL("index.html", site), "utf8");
  const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  if (blocks.length !== 1) throw new Error(`expected one inline script, found ${blocks.length}`);
  return blocks[0][1];
}

// The script is one `{ … }` block, so its names are invisible from outside.
// Expose the ones the tests drive, just before the block's closing brace.
const HOOK =
  ";globalThis.__h={get S(){return S},set S(v){S=v},model,events,verdict,pipe,caught,sum,win,need,sync,render};";

/** @param {string} src */
function expose(src) {
  const end = src.lastIndexOf("}");
  if (end < 0) throw new Error("inline script has no closing brace");
  return src.slice(0, end) + HOOK + src.slice(end);
}

function fakeDom() {
  /** @type {Map<string, any>} */
  const els = new Map();
  const make = (/** @type {string} */ id) => ({
    id,
    innerHTML: "",
    textContent: "",
    value: "",
    checked: false,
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
    querySelectorAll: () => [],
  };
  return { els, document };
}

/** Load terrain.js and the page script into a fresh sandbox. */
export function loadPage() {
  const { els, document } = fakeDom();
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
  vm.runInContext(expose(pageScript()), ctx, { filename: "index.html" });
  /** @type {any} */
  const h = /** @type {any} */ (ctx).__h;
  return { h, els };
}

/** Everything the page has written into its elements, keyed by id, sorted. */
export function shown(/** @type {Map<string, any>} */ els) {
  /** @type {Record<string, object>} */
  const out = {};
  for (const id of [...els.keys()].sort()) {
    const e = els.get(id);
    const v = { innerHTML: e.innerHTML, textContent: e.textContent, value: e.value, checked: e.checked, attrs: e.attrs };
    out[id] = JSON.parse(JSON.stringify(v));
  }
  return out;
}
