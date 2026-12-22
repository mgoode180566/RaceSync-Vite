import { TRACE_COLORS } from "../../lib/constants";
import { fmt } from "../../lib/format";
import { entrySpeed, exitSpeed } from "../../lib/passes";

const PLOT = { left: 35, width: 410, top: 20, height: 240 };

const range = (values) => [Math.min(...values), Math.max(...values)];

function Axes({ xs, ys, fmtSpeed }) {
  const [x0, x1] = range(xs),
    [y0, y1] = range(ys);
  return [0, 0.5, 1].map((f) => (
    <g key={f} fill="#abc" fontSize="11">
      <path
        stroke="#364351"
        d={
          "M35 " +
          (260 - f * 240) +
          "h410 M" +
          (35 + 410 * f) +
          " 20v240"
        }
      />
      <text y="280" x={25 + 410 * f}>
        {fmtSpeed(x0 + f * (x1 - x0))}
      </text>
      <text x="0" y={260 - 240 * f}>
        {fmtSpeed(y0 + f * (y1 - y0))}
      </text>
    </g>
  ));
}

// Index of the k-means group whose centre is nearest to this pass.
function groupOf(pass, groups) {
  if (!groups) return 0;
  const sample = [entrySpeed(pass), pass.min, exitSpeed(pass)];
  const d = groups.map((g) =>
    g.center.reduce((s, x, i) => s + (x - sample[i]) ** 2, 0),
  );
  return +(d[1] < d[0]);
}

export function RidingPatterns({ passes, groups, fmtSpeed, unit, onSelect }) {
  const xs = passes.map(entrySpeed),
    ys = passes.map(exitSpeed);
  const [x0, x1] = range(xs),
    [y0, y1] = range(ys);
  const px = (x) => PLOT.left + (PLOT.width * (x - x0)) / (x1 - x0 || 1),
    py = (y) =>
      PLOT.top + PLOT.height - (PLOT.height * (y - y0)) / (y1 - y0 || 1);

  return (
    <section>
      <h2>Riding patterns</h2>
      <p>
        All sessions · entry speed horizontally, exit speed vertically ({unit}).
        Select a point to inspect the pass.
      </p>
      <svg viewBox="0 0 480 295" style={{ maxHeight: 380 }}>
        <Axes xs={xs} ys={ys} fmtSpeed={fmtSpeed} />
        {passes.map((o, j) => (
          <circle
            key={j}
            cx={px(entrySpeed(o))}
            cy={py(exitSpeed(o))}
            r="6"
            stroke="#101820"
            fill={TRACE_COLORS[groupOf(o, groups)]}
            onClick={() => onSelect(o)}
          >
            <title>
              {o.id} · {fmt(o.t)} s
            </title>
          </circle>
        ))}
      </svg>
      {groups ? (
        groups.map((g, i) => (
          <p key={i} style={{ color: TRACE_COLORS[i] }}>
            ● Group {i + 1} · {g.n} passes · mean entry / minimum / exit{" "}
            {g.center.map(fmtSpeed).join(" / ")} {unit} · median {fmt(g.time)} s
          </p>
        ))
      ) : (
        <p>Insufficient separation or samples for two groups.</p>
      )}
      Exploratory k-means includes all riders and conditions on this layout.
      Traffic can affect results.
    </section>
  );
}
