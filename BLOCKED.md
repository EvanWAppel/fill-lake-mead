# BLOCKED — what I need from Evan

- [ ] 🔴 **Create the Cloudflare Pages project (T-C01).** Can be done now; the current page deploys as-is.
  1. https://dash.cloudflare.com → Workers & Pages → Create → Pages → **Connect to Git** →
     authorize the Cloudflare GitHub app for `EvanWAppel/fill-lake-mead` only.
  2. Project name `fill-lake-mead`, production branch `main`, framework preset **None**,
     build command **empty**, build output directory **`site`**.
  3. After the first deploy: project → Custom domains → add `fill-lake-mead.evanappel.me`
     (same Cloudflare account as the zone, so it creates the CNAME itself).
  4. Project → Metrics → enable **Web Analytics**.
  5. Tell me the `*.pages.dev` URL so I can curl it. No token or key involved, so the personal-key guardrail doesn't apply.
- [ ] 🔴 **Eyeball the golden-master snapshot (T-A02).** It locks in what the page shows today, so
  anything wrong in it gets preserved. Open PR #2 and read the headline table in its description
  (24 scenarios: lake %, depth, deaths, cost, verdict line). If the numbers look like the page you
  built, approve on the PR or tell me; if any look off, name the scenario. Full data is
  `test/golden.json`; regenerate with `UPDATE_GOLDEN=1 npm test`.
