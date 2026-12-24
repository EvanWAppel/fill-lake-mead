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
- **Hosting.** Cloudflare Pages via Git integration: merges to `main` auto-deploy, PRs get
  preview URLs. No build step; output directory `site`.
- **Analytics.** Cloudflare Web Analytics, enabled with the Pages dashboard toggle.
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
- The golden master matches the pre-extraction snapshot exactly, on the pinned Node version
  (number formatting via `toLocaleString` depends on Node/ICU).
- `curl -sI https://fill-lake-mead.evanappel.me/` returns 200 with the `_headers` values;
  `/model.js` and `/terrain.js` serve (`/index.html` 308-redirects to `/` on Pages, by design).
- On the Pages preview, the CSP neither breaks the page nor blocks the analytics beacon.
- Linked from evanappel.me.
