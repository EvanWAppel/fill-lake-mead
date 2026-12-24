# BLOCKED — what I need from Evan

- [ ] 🔴 **Connect the repo to a Cloudflare Worker (T-C01).** Do this *after* PRs #2 and the Workers
  config PR merge: the first build deploys `main`, which needs `wrangler.jsonc` on it.
  1. https://dash.cloudflare.com → **Workers & Pages** → **Create application** → **Import a
     repository** → GitHub → authorize the Cloudflare app for `EvanWAppel/fill-lake-mead` only.
  2. Name it exactly **`fill-lake-mead`** (must match `name` in `wrangler.jsonc`, or builds fail).
     Production branch `main`; root directory `/`; **build command empty**; deploy command
     `npx wrangler deploy`; non-production branch deploy command `npx wrangler versions upload`
     (both are the defaults). No environment variables or tokens.
  3. Save and deploy. The deploy itself creates `fill-lake-mead.evanappel.me` from the config's
     `custom_domain` route; check it under the Worker → **Settings → Domains & Routes**.
  4. **Web Analytics:** dashboard → **Analytics & Logs → Web Analytics → Add a site** → hostname
     `fill-lake-mead.evanappel.me`. If it offers **automatic setup** (the hostname is proxied), take
     it. If it only offers a JS snippet, paste me the snippet; its token is public, not a secret.
  5. Tell me the `*.workers.dev` URL so I can curl it. No API token or paid key is involved, so the
     personal-key guardrail doesn't apply.
- [ ] 🔴 **Eyeball the golden-master snapshot (T-A02).** It locks in what the page shows today, so
  anything wrong in it gets preserved. Open PR #2 and read the headline table in its description
  (24 scenarios: lake %, depth, deaths, cost, verdict line). If the numbers look like the page you
  built, approve on the PR or tell me; if any look off, name the scenario. Full data is
  `test/golden.json`; regenerate with `UPDATE_GOLDEN=1 npm test`.
- [ ] 🟡 **Confirm DECISIONS.md D-007** (Worker instead of Pages): edit or remove its "*draft, awaiting Evan*" tag.
