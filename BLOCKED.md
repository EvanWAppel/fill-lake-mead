# BLOCKED — what I need from Evan

- [ ] 🔴 **Set the preview deploy command (Workers Builds) — blocks T-C02.** Every PR's preview build
  fails (#4, #5) on the default `npx wrangler preview`. Cloudflare dashboard → Workers & Pages →
  `fill-lake-mead` → Settings → Build → the **Previews Base** tab (next to Production) → deploy
  command `npx wrangler versions upload` → save → retry the latest PR build. If it still fails, paste
  the build log from the PR check's dashboard link (GitHub doesn't expose it).
- [ ] 🟡 [sec] **Give fill-lake-mead its own Workers Builds API token.** Builds currently use the
  "reactor-sim build token", so revoking or rescoping it for reactor-sim breaks this site's deploys,
  and the reverse. Cloudflare dashboard → Workers & Pages → `fill-lake-mead` → Settings → Build →
  **API token** → create a new token (Workers Builds offers a scoped one) named
  "fill-lake-mead build token" → save → retry a build to confirm. Not a paid or personal key and
  never exposed to visitors; this is isolation, not exposure.
- [ ] 🟡 **Confirm DECISIONS.md D-007** (Worker instead of Pages): edit or remove its "*draft, awaiting Evan*" tag.
- [ ] 🟡 **Confirm DECISIONS.md D-009** (PR previews via the beta `wrangler preview`, config-side): edit or remove its "*draft, awaiting Evan*" tag.
