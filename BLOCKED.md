# BLOCKED — what I need from Evan

- [ ] 🟡 [sec] **Give fill-lake-mead its own Workers Builds API token.** Builds currently use the
  "reactor-sim build token", so revoking or rescoping it for reactor-sim breaks this site's deploys,
  and the reverse. Cloudflare dashboard → Workers & Pages → `fill-lake-mead` → Settings → Build →
  **API token** → create a new token (Workers Builds offers a scoped one) named
  "fill-lake-mead build token" → save → retry a build to confirm. Not a paid or personal key and
  never exposed to visitors; this is isolation, not exposure.
