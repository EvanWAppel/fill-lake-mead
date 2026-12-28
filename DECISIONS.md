# DECISIONS — the Ledger

The durable *why*. One entry per decision with a **real trade-off** — what was chosen, what was rejected, and why. Append-only; newest at the bottom. The agent drafts the entry; the human confirms it.

## D-001 · 2026-12-23 · Host on Cloudflare Pages, not Vercel — confirmed by Evan 2026-12-23
Chose Cloudflare Pages (Git integration). Rejected Vercel, the existing pattern for enki and
mondaugen. Why: DNS for evanappel.me is already on Cloudflare, so hosting and DNS live together;
cost: first Pages project in the fleet, and `project.toml`'s `host` enum has no Pages value yet.

## D-002 · 2026-12-23 · Deploy via Git integration, not wrangler — confirmed by Evan 2026-12-23
Chose auto-deploy on merge to `main` with PR previews. Rejected `wrangler pages deploy`. Why: no
Cloudflare token on disk and previews for free; cost: deploys happen on merge, so merging *is*
publishing, and CI must gate it. With `enforce_admins: false`, an admin push to `main` skips CI and
deploys directly; accepted as the escape hatch.

## D-003 · 2026-12-23 · Node-only toolchain, deviating from pytest/uv/ruff/ty — confirmed by Evan 2026-12-23
Chose node:test + ESLint + `tsc --checkJs`, no Python in the repo. Rejected pytest site checks
beside node model tests, and zero-dep/Biome options. Why: the project is all JS; one runner and
real typechecking beat two runners. Cost: departs from the house Python rules in CLAUDE.md.

## D-004 · 2026-12-23 · Extract the model behind a golden master — confirmed by Evan 2026-12-23
Chose to snapshot the current inline code's outputs, then move the math to `site/model.js` and
require an exact match. Rejected leaving the math inline (untestable) and hand-written unit tests
(fewer cases, slower). Why: launch scope is "ship as-is", so the refactor must be provably
behavior-preserving. Cost: the snapshot proves sameness, not correctness.

## D-005 · 2026-12-23 · Public repo, MIT code — confirmed by Evan 2026-12-23
Chose a public repo with MIT for code; terrain data noted as USGS/3DEP-derived. Rejected private
(the original `project.toml` value). Why: portfolio-visible source. Cost: everything in the repo,
including CLAUDE.md/VOICE.md, is public.

## D-006 · 2026-12-23 · Require CI as a status check on `main` — confirmed by Evan 2026-12-23
Chose to add the CI workflow as a required status check, departing from the standard protection
(`required_status_checks: null`). Rejected advisory-only CI. Why: merging to `main` deploys
(D-002), so a red build must not merge. Cost: the one public repo whose protection differs from
the fleet standard; admins can still bypass.

## D-007 · 2026-12-24 · Assets-only Worker instead of Cloudflare Pages — confirmed by Evan 2026-12-24
Chose an assets-only Worker (`wrangler.jsonc`, `assets.directory = ./site`, no script) deployed by
Workers Builds, with the custom domain as a `custom_domain` route. Rejected Cloudflare Pages
(D-001/D-002's host), which Cloudflare is steering new projects away from. Why: the supported path
going forward, same zone, still Git-driven with preview versions. Cost: the deploy now lives in a
config file and a pinned `wrangler` dev dependency, `/index.html` redirects with 307 rather than
308, and Web Analytics may need the manual snippet rather than a one-click toggle. Supersedes the
host in D-001 and the mechanism in D-002; D-002's "merging is publishing" still holds.

## D-008 · 2026-12-24 · Type model.js with JSDoc comments — confirmed by Evan 2026-12-24
Chose JSDoc annotations on the verbatim model code so `tsc --checkJs` passes under `strict`.
Rejected a looser tsconfig for `site/` and `@ts-nocheck`. Why: real type coverage on the code that
matters most, and comments can't change behavior (the golden master confirms). Cost: comment noise
in terse code; `any` on the mixed-type data rows, `got`, and `record`'s return (undefined past
REC's one-year end, which HRS never reaches); two `([])` casts.

## D-009 · 2026-12-24 · Use Workers Previews (open beta) for PR builds — confirmed by Evan 2026-12-24
Chose an empty `previews` block in `wrangler.jsonc` so Workers Builds' default non-production
command, `npx wrangler preview`, succeeds. Rejected setting the dashboard's preview command to
`npx wrangler versions upload` (D-007's plan): three saved attempts never reached the builds, which
kept running `wrangler preview`. Why: config in the repo beats a dashboard field we can't verify.
Cost: PR previews ride an open-beta feature; preview URLs are branch-named Previews rather than
version URLs.

## D-010 · 2026-12-24 · Golden master compares at 12 significant digits — confirmed by Evan 2026-12-24
Chose to normalize every number in the snapshot (computed values and decimals inside recorded
strings) to 12 significant digits. Rejected recording and comparing on CI only, and tolerance on
computed values alone. Why: macOS and the Linux CI runner, both x64 on Node 26.15.0, disagree
around the 17th digit in `Math.pow`/`Math.log`, so a bit-exact golden passes only where it was
recorded. Any real behavior change moves numbers far more than 1e-12. Amends D-004's "exact match";
re-recorded output equals the old golden after normalization.

## D-011 · 2026-12-25 · Art Deco / WPA-poster redesign, recolored from CSS only — confirmed by Evan 2026-12-25
Chose a WPA travel-poster visual system (banded dusk sky, sunburst rays, Big Shoulders display
face, gold double rules, film grain) because Hoover Dam is an Art Deco monument. Rejected an
editorial data-journalism look and a technical instrument-panel look. Scene SVGs are recolored by
CSS attribute selectors keyed on the script's original hex values (a CSS rule beats an SVG `fill`
attribute), not by editing the script. Why: the inline script stays byte-identical, so the golden
master still proves no behavior changed. Cost: changing a color in the script silently drops its
CSS override; the selectors read as a lookup table rather than named tokens. Amends the PRD's
"no changes to UX" for launch: copy, model and behavior are still unchanged.
