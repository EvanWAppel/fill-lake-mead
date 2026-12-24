# DECISIONS — the Ledger

The durable *why*. One entry per decision with a **real trade-off** — what was chosen, what was rejected, and why. Append-only; newest at the bottom. The agent drafts the entry; the human confirms it.

## D-001 · 2026-12-23 · Host on Cloudflare Pages, not Vercel — *draft, awaiting Evan*
Chose Cloudflare Pages (Git integration). Rejected Vercel, the existing pattern for enki and
mondaugen. Why: DNS for evanappel.me is already on Cloudflare, so hosting and DNS live together;
cost: first Pages project in the fleet, and `project.toml`'s `host` enum has no Pages value yet.

## D-002 · 2026-12-23 · Deploy via Git integration, not wrangler — *draft, awaiting Evan*
Chose auto-deploy on merge to `main` with PR previews. Rejected `wrangler pages deploy`. Why: no
Cloudflare token on disk and previews for free; cost: deploys happen on merge, so merging *is*
publishing, and CI must gate it.

## D-003 · 2026-12-23 · Node-only toolchain, deviating from pytest/uv/ruff/ty — *draft, awaiting Evan*
Chose node:test + ESLint + `tsc --checkJs`, no Python in the repo. Rejected pytest site checks
beside node model tests, and zero-dep/Biome options. Why: the project is all JS; one runner and
real typechecking beat two runners. Cost: departs from the house Python rules in CLAUDE.md.

## D-004 · 2026-12-23 · Extract the model behind a golden master — *draft, awaiting Evan*
Chose to snapshot the current inline code's outputs, then move the math to `site/model.js` and
require an exact match. Rejected leaving the math inline (untestable) and hand-written unit tests
(fewer cases, slower). Why: launch scope is "ship as-is", so the refactor must be provably
behavior-preserving. Cost: the snapshot proves sameness, not correctness.

## D-005 · 2026-12-23 · Public repo, MIT code — *draft, awaiting Evan*
Chose a public repo with MIT for code; terrain data noted as USGS/3DEP-derived. Rejected private
(the original `project.toml` value). Why: portfolio-visible source. Cost: everything in the repo,
including CLAUDE.md/VOICE.md, is public.
