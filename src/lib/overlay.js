import { median, dist } from "../telemetry";
import { exitSpeed, spread } from "./passes";

// A missing `unit` means the overlay uses the current speed unit.
export const OVERLAYS = [
  { label: "Median time difference", unit: "", note: "" },
  { label: "Exit speed", note: "Median exit speed" },
  {
    label: "Peak acceleration",
    unit: "m/s²",
    note: "Median peak over 10 samples",
  },
  {
    label: "Peak deceleration",
    unit: "m/s²",
    note: "Median peak over 10 samples",
  },
  {
    label: "Time variability",
    unit: "s",
    note: "Median absolute time deviation",
  },
  {
    label: "Line variability",
    unit: "m",
    note: "Spread of midpoint offsets from reference (MAD), sensitive to GPS drift",
  },
];

const accelerations = (p) =>
  p
    .slice(10)
    .map((q, j) => (q[2] - p[j][2]) / 3.6 / Math.max(0.01, q[3] - p[j][3]));

// One value per zone (in `order`) for the selected map overlay.
export function overlayValues(mode, { passes, order, ref, cuts, factor, diff }) {
  return order.map((i) => {
    if (mode === 0) return diff(i);
    const zone = passes[i],
      zoneSpread = spread(zone),
      refMid = ref[Math.floor((cuts[i] + cuts[i + 1]) / 2)];
    const series = zone.map((o) => {
      const acc = accelerations(o.p);
      return [
        o.t,
        exitSpeed(o) * factor,
        Math.max(...acc),
        -Math.min(...acc),
        zoneSpread,
        dist(o.p[Math.floor(o.p.length / 2)], refMid),
      ][mode];
    });
    return mode === 5
      ? median(series.map((x) => Math.abs(x - median(series))))
      : median(series);
  });
}
