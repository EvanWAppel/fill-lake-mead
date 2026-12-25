# Fill Lake Mead

**Live:** https://fill-lake-mead.evanappel.me

Lake Mead is about 27% full: 7.11 of 26.12 million acre-feet, and roughly 19 million acre-feet
short. This page asks a simple question with an absurd answer. What would it take to fill it
back up?

Think of the lake as a bathtub with the plug pulled. The white ring on the
canyon walls is the waterline it used to keep. You get three faucets to choose from, and every
one of them has a bill attached.

## Three ways to fill it

1. **Make it rain.** Choose Las Vegas (435 square miles of city) or the whole Colorado River
   basin above Hoover Dam (171,700 square miles), then set how much rain falls and for how long.
   The page shows the reservoir rising, mapped flood depths, and a rough estimate of deaths and
   damage. That's the cost of using a city as a funnel.
2. **Pump in the Pacific.** Build desalination plants and a pipeline over the mountains, and
   pick what powers the pumps: solar, wind, nuclear, geothermal, gas, or gas with carbon capture.
   The page prices the plants, the pipe, the power and the running costs. It also tallies land,
   CO₂ and brine.
3. **Borrow old floods.** Pick a date window, and the page siphons water from historic
   Mississippi floods and record American storms that fell inside it. This one is free. The
   magic is doing the work.

## How seriously to take the numbers

Seriously enough to compare, and no further. Each number is the right order of magnitude, built
from public figures and a stack of stated assumptions, which the page shows next to the result.
Most of those assumptions are sliders, so you can move them yourself. Flood depths come from
simulating water running over real terrain, in squares about 400 feet wide. Building damage comes
from Army Corps of Engineers depth-damage curves. Deaths follow a curve fitted to New Orleans
after Katrina, with a harsher Dutch curve as an option. The page's **What it leaves out** section
is part of the answer, not a disclaimer, so read it.

## Run it locally

The page is static, with no build step: `index.html`, the model in `model.js`, and the baked
terrain in `terrain.js`. Serve the `site/` folder over HTTP. Opening `index.html` straight from
disk won't work, because browsers block module imports from `file://`.

```sh
python3 -m http.server -d site 8000   # then open http://localhost:8000
```

## Develop

Node is pinned in `.nvmrc`.

```sh
npm install
npm test           # node --test, including the golden master
npm run lint       # ESLint
npm run typecheck  # tsc --checkJs
npm run smoke -- https://fill-lake-mead.evanappel.me   # post-deploy curl checks
```

The **golden master** (`test/golden.test.js`) records what the page computes and shows across 24
scenarios, and fails if any of it changes. It works like a tracing of the page's current output:
lay new code over it, and any line that doesn't match shows. If you change the model on purpose,
re-record it with `UPDATE_GOLDEN=1 npm test` and review the diff.

The site is an assets-only Cloudflare Worker (`wrangler.jsonc`) that serves `site/`. Workers Builds
deploys every merge to `main`, so merging is publishing. Every other branch gets a preview URL
(Workers Previews, enabled by the `previews` block in `wrangler.jsonc`).
Anything placed in `site/` is published.

## License and data

The code is MIT; see `LICENSE`. `site/terrain.js` is derived from public-domain USGS 3DEP
elevation data, fetched through the Terrain Tiles dataset on AWS that the page's Sources cite. The figures cited on the page belong to their sources, which are linked in its
Sources section and keep their own terms.
