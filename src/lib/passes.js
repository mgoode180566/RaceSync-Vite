import { median } from "../telemetry";

export const med = (a, f = (o) => o.t) => median(a.map(f));
export const exitSpeed = (o) => o.p.at(-1)[2];
export const entrySpeed = (o) => o.p[0][2];
export const spread = (a) => med(a, (o) => Math.abs(o.t - med(a)));

export function nearestToMedian(passes) {
  const m = med(passes);
  return passes
    .slice()
    .sort((x, y) => Math.abs(x.t - m) - Math.abs(y.t - m))[0];
}

// Groups a session's passes into consecutive laps following the zone order.
export function groupPasses(runs, order) {
  const sorted = runs
    .flatMap((z, i) => z.map((o) => ({ o, i })))
    .sort((x, y) => x.o.p[0][3] - y.o.p[0][3]);
  const groups = [];
  let last = Infinity;
  for (const { o, i } of sorted) {
    const n = order.indexOf(i);
    if (n <= last) groups.push({});
    groups.at(-1)[i] = o;
    last = n;
  }
  return groups;
}

const startTime = (o) => o.p[0][3],
  endTime = (o) => o.p.at(-1)[3];

// Every corner is present and neighbouring corners join at their shared gate.
function isCompleteLap(lap, order) {
  return order.every(
    (i, n) =>
      lap[i] &&
      (n === 0 ||
        order[n - 1] + 1 !== i ||
        Math.abs(startTime(lap[i]) - endTime(lap[order[n - 1]])) < 0.001),
  );
}

// `corners` sums the timed corners; `lap` runs from the first corner's entry gate to the
// next lap's crossing of that gate. Either is null when it can't be measured reliably.
export function lapTimes(laps, order) {
  return laps.map((lap, n) => {
    if (!isCompleteLap(lap, order)) return { corners: null, lap: null };
    const corners = order.reduce((s, i) => s + lap[i].t, 0),
      next = laps[n + 1]?.[order[0]],
      full = next && startTime(next) - startTime(lap[order[0]]);
    // Rejects pit stops and long pauses between laps.
    return {
      corners,
      lap: full >= corners && full <= corners * 1.5 ? full : null,
    };
  });
}
