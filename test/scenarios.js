// Inputs the golden master records. Each is [name, overrides to the page's default state S].
// Times t are fractions of the animation: 0 before the button, 1 when it finishes.
export const TIMES = [0, 0.3, 1];

/** @type {[string, Record<string, unknown>][]} */
export const SCENARIOS = [
  ["rain: defaults", {}],
  ["rain: light 1-day storm", { rain: 3, dur: 4 }],
  ["rain: 50 in over a week", { rain: 50, dur: 8 }],
  ["rain: 5000 in over a year", { rain: 5000, dur: 15 }],
  ["rain: 20000 in, 1 hour", { rain: 20000, dur: 0 }],
  ["rain: dutch deaths, no evacuation", { dutch: true, evac: 0 }],
  ["rain: high loss, big drains", { loss: 60, drain: 40, soak: 80, uneven: 0 }],
  ["basin: defaults", { area: "basin" }],
  ["basin: 30 in, 3 months", { area: "basin", rain: 30, dur: 12 }],
  ["basin: 300 in, all towns flood", { area: "basin", rain: 300, flood: 100, down: 60 }],
  ...["solar", "wind", "nuclear", "geo", "gas", "ccs"].map(
    (power) => /** @type {[string, Record<string, unknown>]} */ ([`pipeline: ${power}`, { mode: "pipeline", power }]),
  ),
  ["pipeline: 1 year, cheap miles", { mode: "pipeline", years: 1, mile: 20, head: 500 }],
  ["pipeline: 40 years, high lift", { mode: "pipeline", years: 40, head: 6000 }],
  ["floods: defaults", { mode: "floods" }],
  ["floods: Harvey week", { mode: "floods", from: "2017-08-25", to: "2017-08-31" }],
  ["floods: 1927", { mode: "floods", from: "1927-01-01", to: "1927-12-31" }],
  ["floods: everything, rivers only", { mode: "floods", from: "1913-01-01", to: "2026-12-22", useS: false }],
  ["floods: storms only, big grab", { mode: "floods", from: "1970-01-01", to: "2019-12-31", useR: false, grab: 100 }],
  ["floods: empty window", { mode: "floods", from: "1950-06-01", to: "1950-06-02" }],
];
