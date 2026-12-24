# TASKS — fill-lake-mead

`[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked.

Deadline: live by Sun 2026-12-27. Groups run in order; within a group, linear unless marked.

## A — Foundation (linear; each step depends on the last)

- [x] **T-A01** Node toolchain: `package.json` (`npm install -D eslint typescript`), `eslint.config.js`,
  `tsconfig.json` (`checkJs`, `noEmit`), scripts `test` / `lint` / `typecheck`, prek hooks. Pin the
  Node version (`.nvmrc` + `engines`). Known gap: ESLint/tsc don't cover the DOM code left inline in
  `index.html`.
- [x] **T-A02** Golden master: a node test loads the *current* inline script in a `vm` sandbox
  (real `terrain.js`), records `model()` / `events()` / `pipe()` / flood outputs over an input grid
  to `test/golden.json`. The script is one `{ … }` block, so its `const`/`let` names are unreachable:
  the harness rewrites the source text in memory (inject `globalThis.__h={model,events,pipe,S,…}`
  before the closing brace; `index.html` on disk untouched) and stubs the DOM the top level touches
  (`document.getElementById`, `addEventListener`, `Image`, canvas). Evan eyeballs the snapshot once.
- [x] **T-A03** Extract pure math to `site/model.js` (ESM, no DOM; `TERRAIN` passed in).
  `index.html` imports it. Golden master must match exactly, run through the module path (the
  `type="module"` page script, not only `model.js`). Module scripts are strict mode: implicit
  globals or sloppy-mode constructs will throw, so the test must exercise the converted script.
  Harness plan: match `<script type="module">`, load it with `vm.SourceTextModule` (add
  `--experimental-vm-modules` to the `test` script), link `./model.js` as a real module in the same
  context, and expose names through the hook without reassigning imported bindings (`S` stays a
  page-local `let`). The golden is bit-exact on floats: move expressions verbatim, don't reorder
  arithmetic.
  *Done 2026-12-24:* golden master passes byte-for-byte through the module path; `model.js` is
  JSDoc-typed (D-008) and covered by ESLint and tsc; `test/model.test.js` runs it standalone.
- [x] **T-A04** GitHub Actions CI (lint + typecheck + test) on PRs, Node pinned to `.nvmrc`; add it
  as a required status check (deviates from standard protection; see D-006).

## B — Launch hygiene (disjoint files; parallel-eligible, run linear given size)

- [x] **T-B01** `index.html` head: OG/Twitter meta, favicon, drop `claude:search`. Site-check test:
  required meta present, external origins limited to Google Fonts, Sources links are https.
  `og:image` deferred to T-C03: the one approved screenshot doubles as the social card image.
- [x] **T-B02** `site/_headers`: security headers (CSP, nosniff, referrer, frame-ancestors) and a
  moderate cache on `terrain.js` (no `immutable`; filename isn't fingerprinted). Test parses it.
  The CSP must allow what the page actually uses:
  - `script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com` (inline page script
    remains; the analytics beacon is either edge-injected or a snippet, from this origin either way)
  - `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com` (`<style>`, `style=""`, and
    `innerHTML` inline styles)
  - `font-src https://fonts.gstatic.com`
  - `img-src 'self' data: blob:` (terrain images load via `new Image`; likely data URIs, unconfirmed)
  - `connect-src 'self' https://cloudflareinsights.com`
  Verify on a Workers preview URL: headers present, page renders, analytics beacon not blocked.
  The beacon is injected only on the custom domain, so its CSP check is manual: DevTools console
  on production after merge.
  Don't use `Cache-Control: no-transform`: it stops Cloudflare injecting the analytics beacon.
- [x] **T-B03** `LICENSE` (MIT) + README rewrite, Professional register.
- [x] **T-B04** `scripts/smoke.sh`: post-deploy curl checks against a URL (preview or prod). Check
  `/` (Workers static assets 307-redirect `/index.html` to `/`), `/model.js`, `/terrain.js`, and the `_headers` values.

## C — Launch (Evan-gated steps in BLOCKED.md)

- [x] **T-C00** `wrangler.jsonc`: assets-only Worker serving `site/`, custom domain route; `wrangler`
  pinned as a dev dependency; config test.
- [x] **T-C01** Connect the repo with Workers Builds, confirm the custom domain, set up Web Analytics. *(Evan,
  2026-12-24.)* Verified by curl: custom domain serves `/` 200, `/index.html` 307 → `/`; the zone's
  automatic Web Analytics injects the beacon on HTML requests.
- [x] **T-C02** Run smoke checks against a Workers preview URL, then production.
- [x] **T-C03** One approved browser screenshot → enki portfolio card PR, and `og:image` +
  `twitter:card` `summary_large_image` on this page.
- [x] **T-C04** Update `project.toml`: `visibility = "public"` (repo went public 2026-12-23, branch
  protection applied), deploy/demo fields; refresh the domain atlas.
  *Atlas refresh is Evan's call (the `domain-atlas` skill updates a private artifact).*
