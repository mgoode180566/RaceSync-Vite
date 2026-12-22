import { HEAT_PALETTE } from "./constants";

export const fmt = (x) => x.toFixed(2);
export const signed = (x) => (x > 0 ? "+" : "") + fmt(x);

export function fmtLap(x) {
  if (x == null) return "—";
  const m = Math.floor(x / 60);
  return m + ":" + (x - m * 60).toFixed(2).padStart(5, "0");
}

export const heatColor = (x) =>
  HEAT_PALETTE[x < -0.05 ? 0 : x <= 0.05 ? 1 : x <= 0.25 ? 2 : 3];

export const polyline = (points) =>
  points.map(([x, y]) => x + "," + -y).join(" ");

// Fits an SVG viewBox around a set of points, with a scale factor for stroke sizes.
export function bounds(points) {
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => -p[1]),
    x = Math.min(...xs),
    y = Math.min(...ys),
    w = Math.max(...xs) - x,
    h = Math.max(...ys) - y,
    s = Math.max(w, h) / 740;
  return {
    s,
    viewBox: [x - 38 * s, y - 38 * s, w + 76 * s, h + 76 * s].join(" "),
  };
}
