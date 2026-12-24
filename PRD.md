# PRD — fill-lake-mead

## What it is

A single-page, what-if simulator: three ways to refill Lake Mead from about 7.1 to 26.12 million
acre-feet, each with rough costs and consequences.

1. **Rain** on Las Vegas or across the Colorado River basin. Shows terrain-simulated flood
   depths, damage, deaths, and the reservoir rising.
2. **Pipeline** of desalinated Pacific water, with a choice of power plant. Shows capital and
   running costs, emissions, and land use.
3. **Floods** borrowed from historic American floods between any two dates.

The page already exists: `site/index.html` + `site/terrain.js` (baked terrain from public-domain
USGS/3DEP elevation data), imported from a claude.ai artifact.

## Goal

Live at **https://fill-lake-mead.evanappel.me** by the end of the weekend (Sun 2026-12-27),
behaving exactly as it does now, with tests, CI, and launch hygiene around it.

## Scope (launch)

- **Ship as-is.** No changes to the model, numbers, copy, or UX.
- **Extract the model.** Move the pure math (rain model, pipeline, floods) out of the inline
  script into an ES module, `site/model.js`. Lock behavior first with a golden-master test
  recorded from the *current* inline code; the module must reproduce it exactly.
- **Launch hygiene.** Open Graph / Twitter meta, favicon, remove the `claude:search` meta,
  security and cache headers (`site/_headers`).
- **Tests and tooling (node only).** `node --test`, ESLint, `tsc --checkJs`, wired into prek
  and a GitHub Actions workflow that is a required status check on `main`.
- **Hosting.** An assets-only Cloudflare Worker (`wrangler.jsonc`, no Worker script) serving
  `site/`, deployed by Workers Builds: merges to `main` run `wrangler deploy`, other branches
  upload preview versions. No build step. The custom domain is a `custom_domain` route in the
  config. (Changed from Cloudflare Pages on 2026-12-24; see D-007.)
- **Analytics.** Cloudflare Web Analytics: automatic setup on the proxied hostname if the
  dashboard offers it, otherwise the beacon snippet in `index.html` (its token is public).
- **Repo.** Public on GitHub (`EvanWAppel/fill-lake-mead`) with standard branch protection.
  MIT `LICENSE` for code; README notes the terrain data's USGS origin and that cited sources
  keep their own terms.
- **README rewrite** in the Professional/Instructional register (VOICE.md).
- **Portfolio link.** A card on evanappel.me (enki repo, separate PR). One approved browser
  screenshot of the deployed page for the card image.

## Non-goals

- Fact-checking or changing the model's numbers.
- Accounts, a backend, API keys, or a light theme.
- Supporting `file://` viewing once the module is ESM (it must be served over HTTP).

## Acceptance

- `npm test`, `npm run lint`, `npm run typecheck` pass locally and in CI.
- The golden master matches the pre-extraction snapshot to 12 significant digits (D-010), locally
  and on CI, on the pinned Node version (formatting via `toLocaleString` depends on Node/ICU).
- `curl -sI https://fill-lake-mead.evanappel.me/` returns 200 with the `_headers` values;
  `/model.js` and `/terrain.js` serve (`/index.html` 307-redirects to `/` on Workers static
  assets, by design).
- On a Workers preview URL, the CSP neither breaks the page nor blocks the analytics beacon.
- Linked from evanappel.me.
