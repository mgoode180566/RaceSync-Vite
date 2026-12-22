// Resamples each selected pass to 101 points evenly spaced by distance travelled.
// Each point is [distance, speed, acceleration, elapsed time, x, y].
export function buildProfiles(chosen, factor) {
  const series = chosen.map(({ p }) => {
    let d = 0;
    return p.map((q, i) => {
      if (i) d += ((q[3] - p[i - 1][3]) * (q[2] + p[i - 1][2])) / 7.2;
      const a = p[Math.max(0, i - 5)],
        b = p[Math.min(i + 5, p.length - 1)];
      return [
        d,
        q[2] * factor,
        (b[2] - a[2]) / 3.6 / Math.max(0.01, b[3] - a[3]),
        q[3] - p[0][3],
        q[0],
        q[1],
      ];
    });
  });
  const len = Math.min(...series.map((z) => z.at(-1)[0]));
  const grid = series.map((z) =>
    Array.from({ length: 101 }, (_, i) => {
      const d = (len * i) / 100,
        j = z.findIndex((o) => o[0] >= d);
      if (j < 1) return j < 0 ? z.at(-1) : z[0];
      const p = z[j - 1],
        q = z[j];
      return q.map(
        (x, l) => p[l] + ((x - p[l]) * (d - p[0])) / (q[0] - p[0] || 1),
      );
    }),
  );
  return { len, grid };
}
