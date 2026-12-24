# TASKS — fill-lake-mead

`[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked.

Deadline: live by Sun 2026-12-27. Groups run in order; within a group, linear unless marked.

## A — Foundation (linear; each step depends on the last)

- [ ] **T-A01** Node toolchain: `package.json` (`npm install -D eslint typescript`), `eslint.config.js`,
  `tsconfig.json` (`checkJs`, `noEmit`), scripts `test` / `lint` / `typecheck`, prek hooks.
- [ ] **T-A02** Golden master: a node test loads the *current* inline script in a `vm` sandbox
  (stub DOM, real `terrain.js`), records `model()` / `events()` / `pipe()` / flood outputs over an
  input grid to `test/golden.json`. Evan eyeballs the snapshot once.
- [ ] **T-A03** Extract pure math to `site/model.js` (ESM, no DOM; `TERRAIN` passed in).
  `index.html` imports it. Golden master must match exactly.
- [ ] **T-A04** GitHub Actions CI (lint + typecheck + test) on PRs; add it as a required status check.

## B — Launch hygiene (disjoint files; parallel-eligible, run linear given size)

- [ ] **T-B01** `index.html` head: OG/Twitter meta, favicon, drop `claude:search`. Site-check test:
  required meta present, external origins limited to Google Fonts, Sources links are https.
- [ ] **T-B02** `site/_headers`: security headers (CSP, nosniff, referrer, frame-ancestors) and
  long cache on `terrain.js`. Test parses it.
- [ ] **T-B03** `LICENSE` (MIT) + README rewrite, Professional register.
- [ ] **T-B04** `scripts/smoke.sh`: post-deploy curl checks against a URL (preview or prod).

## C — Launch (Evan-gated steps in BLOCKED.md)

- [ ] **T-C01** Cloudflare Pages project connected to the repo, custom domain, analytics toggle. *(Evan)*
- [ ] **T-C02** Run smoke checks against the Pages preview, then production.
- [ ] **T-C03** One approved browser screenshot → enki portfolio card PR.
- [ ] **T-C04** Update `project.toml` deploy/demo fields; refresh the domain atlas.
