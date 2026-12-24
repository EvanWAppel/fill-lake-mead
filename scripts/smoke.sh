#!/usr/bin/env bash
# Post-deploy checks against a live URL (a preview or production). Exits non-zero on any failure.
#   scripts/smoke.sh https://fill-lake-mead.evanappel.me
#   scripts/smoke.sh https://<branch>-fill-lake-mead.appelew.workers.dev
set -uo pipefail
base="${1:?usage: smoke.sh <base-url>}"
base="${base%/}"
fails=0

pass() { printf '  ok    %s\n' "$1"; }
fail() { printf '  FAIL  %s\n' "$1"; fails=$((fails + 1)); }

# check <path> <expected status> [header regex...]: each regex must match the response headers.
check() {
  local path=$1 want=$2
  shift 2
  local headers status
  headers=$(curl -sS -o /dev/null -D - --max-time 20 "$base$path" | tr -d '\r')
  status=$(printf '%s' "$headers" | awk 'NR==1{print $2}')
  if [[ "$status" != "$want" ]]; then fail "$path → $status (want $want)"; return; fi
  for re in "$@"; do
    if ! grep -qiE "$re" <<<"$headers"; then fail "$path missing header /$re/"; return; fi
  done
  pass "$path → $status"
}

echo "smoke: $base"
check / 200 '^content-type: text/html' '^content-security-policy: .*frame-ancestors' '^x-content-type-options: nosniff'
check /model.js 200 '^content-type: text/javascript'
check /terrain.js 200 '^content-type: text/javascript' '^cache-control: public, max-age=3600'
check /favicon.svg 200 '^content-type: image/svg'
check /index.html 307 '^location: /'
check /_headers 404

# Read whole bodies before grepping: grep -q exits early, and pipefail would report curl's broken pipe.
page=$(curl -sS --max-time 20 "$base/")
if grep -q "from './model.js'" <<<"$page"; then pass "page imports ./model.js"; else fail "page does not import ./model.js"; fi

# The analytics beacon is injected only on proxied hostnames (the custom domain), for browser-like requests.
if [[ "$base" == *evanappel.me* ]]; then
  browser_page=$(curl -sS --max-time 20 -H 'Accept: text/html' -A 'Mozilla/5.0 (Macintosh) Chrome/131.0' "$base/")
  if grep -q 'static.cloudflareinsights.com/beacon' <<<"$browser_page"; then
    pass "analytics beacon injected"
  else
    fail "analytics beacon not injected"
  fi
fi

echo "smoke: $fails failure(s)"
exit $((fails > 0))
