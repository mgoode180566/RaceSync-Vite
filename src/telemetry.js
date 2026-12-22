function parse(s) {
  return s
    .split("[data]")[1]
    .trim()
    .split(/\r?\n/)
    .map((l) => {
      let [n, t, y, x, v, h] = l.trim().split(/\s+/).map(Number);
      return [
        x,
        y,
        v,
        Math.floor(t / 10000) * 3600 +
          (Math.floor(t / 100) % 100) * 60 +
          (t % 100),
        h,
      ];
    });
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function loop(a) {
  let peak = a.reduce((p, q) => (p[2] > q[2] ? p : q)),
    u = Math.sin((peak[4] * Math.PI) / 180),
    w = Math.cos((peak[4] * Math.PI) / 180),
    last = 0,
    prev = -1,
    loops = [];
  a.forEach((p, i) => {
    let d = (p[0] - peak[0]) * u + (p[1] - peak[1]) * w;
    if (
      last < 0 &&
      d >= 0 &&
      dist(p, peak) < 32 &&
      p[2] > 45 &&
      Math.cos(((peak[4] - p[4]) * Math.PI) / 180) > 0.75
    ) {
      if (prev >= 0 && p[3] - a[prev][3] > 20) loops.push(a.slice(prev, i + 1));
      prev = i;
    }
    last = d;
  });
  if (!loops.length)
    throw Error("Need repeated passes across the fastest straight");
  return loops.sort((a, b) => a.length - b.length)[0];
}
function detect(ref) {
  let groups = [],
    g;
  for (let i = 12; i < ref.length - 12; i += 4) {
    let turn = ((ref[i + 12][4] - ref[i - 12][4] + 540) % 360) - 180;
    if (Math.abs(turn) < 8.5) continue;
    if (!g || turn * g.sum < 0 || i - g.end > 12) {
      g = { start: i, sum: 0 };
      groups.push(g);
    }
    g.end = i;
    g.sum += turn / 6;
  }
  groups = groups.filter((g) => Math.abs(g.sum) > 24);
  if (!groups.length) throw Error("No bends found");
  let cuts = [
    Math.max(0, groups[0].start - 70),
    ...groups.slice(1).map((g, i) => Math.floor((groups[i].end + g.start) / 2)),
    Math.min(ref.length - 1, groups.at(-1).end + 70),
  ];
  let names = groups.map(
    (g, i) =>
      "C" +
      (i + 1) +
      " · " +
      (g.sum > 0 ? "Right" : "Left") +
      " · " +
      Math.round(Math.abs(g.sum)) +
      "°",
  );
  return { ref, cuts, names, order: names.map((_, i) => i) };
}
function downstream(a, end) {
  let d = 0,
    p = end.b,
    out = [];
  for (let i = end.i; i < a.length && d < 100; i++) {
    let q = a[i],
      dt = q[3] - p[3],
      dd = (dt * (p[2] + q[2])) / 7.2;
    if (dt > 0.081 || dt < 0 || q[2] < 30) break;
    for (let m of [50, 100])
      if (d < m && d + dd >= m) out.push(p[2] + ((q[2] - p[2]) * (m - d)) / dd);
    d += dd;
    p = q;
  }
  return out;
}
function analyze(a, s, { ref, cuts, names }) {
  let gates = cuts.map((k) => {
    let [x, y, , , h] = ref[k],
      u = Math.sin((h * Math.PI) / 180),
      w = Math.cos((h * Math.PI) / 180),
      r = [],
      d = 0;
    a.forEach(([X, Y, v, t, H], i) => {
      let z = (X - x) * u + (Y - y) * w;
      if (
        d < 0 &&
        z >= 0 &&
        Math.abs((X - x) * w - (Y - y) * u) < 21 &&
        Math.cos(((H - h) * Math.PI) / 180) > 0.65
      ) {
        let f = d / (d - z),
          p = a[i - 1];
        r.push({ i, b: p.map((e, j) => e + f * (a[i][j] - e)) });
      }
      d = z;
    });
    return r;
  });
  return names.map((_, k) =>
    gates[k].flatMap(({ i, b }, j) => {
      let end = gates[k + 1].find((o) => o.i > i);
      if (!end || end.i > gates[k][j + 1]?.i) return [];
      let t = end.b[3] - b[3],
        p = [b, ...a.slice(i, end.i), end.b],
        min = Math.min(...p.map((o) => o[2]));
      if (
        t <= 0 ||
        t > (cuts[k + 1] - cuts[k]) * 0.08 ||
        min < 30 ||
        p.some(
          (o, l) => l && (o[3] - p[l - 1][3] > 0.081 || o[3] < p[l - 1][3]),
        )
      )
        return [];
      return [
        { s, id: s + " · " + (j + 1), t, min, p, after: downstream(a, end) },
      ];
    }),
  );
}
const median = (a) => {
  let b = a.slice().sort((x, y) => x - y);
  return (b[Math.floor(b.length / 2)] + b[Math.floor((b.length - 1) / 2)]) / 2;
};
function model(rows) {
  if (rows.length < 10) return null;
  let X = rows.map((o) => [o.p[0][2], o.min, o.p.at(-1)[2]]);
  let sorted = X.slice().sort((a, b) => a[1] - b[1]),
    c = [
      sorted[Math.floor(X.length * 0.25)],
      sorted[Math.floor(X.length * 0.75)],
    ],
    g;
  for (let j = 0; j < 20; j++) {
    g = [[], []];
    X.forEach((x, i) => {
      let d = c.map((y) => x.reduce((s, v, k) => s + (v - y[k]) ** 2, 0));
      g[+(d[1] < d[0])].push(i);
    });
    if (g.some((a) => a.length < 3)) return null;
    c = g.map((a) =>
      [0, 1, 2].map((k) => a.reduce((s, i) => s + X[i][k], 0) / a.length),
    );
  }
  return g.map((a, j) => ({
    center: c[j],
    n: a.length,
    time: median(a.map((i) => rows[i].t)),
  }));
}
function rebuild(t) {
  if (
    !t.names.length ||
    t.names.some((n) => typeof n !== "string" || !n.trim()) ||
    t.cuts.length !== t.names.length + 1 ||
    t.cuts.some(
      (v, i) => !Number.isInteger(v) || !t.ref[v] || (i && v <= t.cuts[i - 1]),
    ) ||
    !t.order.every((i) => t.names[i]) ||
    !t.map.length ||
    !Array.isArray(t.files)
  )
    throw Error("Invalid layout");
  let runs = t.files.map((f) => {
    if (
      typeof f.label !== "string" ||
      !Array.isArray(f.points) ||
      f.points.some((p) => p.length !== 5 || !p.every(Number.isFinite))
    )
      throw Error("Invalid telemetry");
    let r = analyze(f.points, f.label, t);
    if (r.some((a) => !a.length))
      throw Error(
        "Missing crossings in " +
          f.label +
          ". Adjust the gates or check the layout.",
      );
    return r;
  });
  return {
    ...t,
    runs,
    models: t.names.map((_, i) => model(runs.flatMap((r) => r[i]))),
  };
}
function prepare(raw, list) {
  let [x, y] = raw[0];
  let origin = [x, y, 1855 * Math.cos((y * Math.PI) / 10800)];
  let project = ([a, b, c]) =>
    raw.map(([X, Y, ...r]) => [(a - X) * c, (Y - b) * 1855, ...r]);
  let path = loop(project(origin)),
    match = list.findIndex((t) => {
      let [a, b, c] = t.origin;
      if (Math.abs(a - x) + Math.abs(b - y) > 6) return false;
      let q = path
          .filter((_, i) => i % 15 === 0)
          .map(([X, Y]) => [
            (a - x) * c + (X * c) / origin[2],
            (y - b) * 1855 + Y,
          ]),
        p = t.map.filter((_, i) => i % 15 === 0);
      let near = (u, v) =>
        u.filter((o) => v.some((z) => dist(o, z) < 32)).length / u.length >
        0.95;
      return near(p, q) && near(q, p);
    });
  return { origin, path, match, project };
}

export { parse, dist, loop, detect, median, rebuild, prepare };
