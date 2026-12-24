# BLOCKED — what I need from Evan

- [ ] 🟡 **Set the preview deploy command (Workers Builds).** Cloudflare dashboard → Workers &
  Pages → `fill-lake-mead` → **Settings → Build** → non-production branch deploy command →
  `npx wrangler versions upload`. The default (`npx wrangler preview`) is the beta Previews feature,
  which our config doesn't use; version URLs are what the smoke checks expect for PR previews.
- [ ] 🟡 **Confirm DECISIONS.md D-007** (Worker instead of Pages): edit or remove its "*draft, awaiting Evan*" tag.
- [ ] 🟡 **Confirm DECISIONS.md D-009** (PR previews via the beta `wrangler preview`, config-side): edit or remove its "*draft, awaiting Evan*" tag.
