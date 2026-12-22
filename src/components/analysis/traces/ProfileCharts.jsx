import { TRACE_COLORS } from "../../../lib/constants";
import { fmt } from "../../../lib/format";

function ProfileChart({ label, series, cursor, onCursor }) {
  const all = series.flat(),
    lo = Math.min(...all),
    hi = Math.max(...all),
    y = (x) => 91 - (80 * (x - lo)) / (hi - lo || 1);

  function move(e) {
    const b = e.currentTarget.getBoundingClientRect();
    onCursor(
      Math.max(0, Math.min(100, Math.round((100 * (e.clientX - b.left)) / b.width))),
    );
  }

  return (
    <div>
      {label}&#x3000;
      {series.map((z, i) => (
        <strong key={i} style={{ color: TRACE_COLORS[i] }}>
          {fmt(z[cursor])}&#x3000;
        </strong>
      ))}
      <svg
        viewBox="0 0 500 105"
        style={{ touchAction: "none", cursor: "crosshair" }}
        preserveAspectRatio="none"
        onPointerMove={move}
        onPointerDown={move}
      >
        <path
          stroke="#3a4a5a"
          d={"M0 11h500 M0 91h500 " + (lo <= 0 && hi >= 0 ? "M0 " + y(0) + "h500" : "")}
        />
        {series.map((z, i) => (
          <polyline
            key={i}
            points={z.map((x, l) => [l * 5, y(x)].join(",")).join(" ")}
            stroke={TRACE_COLORS[i]}
            fill="none"
            strokeWidth="2.5"
          />
        ))}
        <path stroke="white" d={"M" + 5 * cursor + " 0v105"} />
      </svg>
    </div>
  );
}

// `grid` holds the resampled profiles; column 1 is speed, 2 acceleration, 3 elapsed time.
export function ProfileCharts({ grid, unit, cursor, onCursor }) {
  const charts = [
    ["Speed · " + unit, grid.map((z) => z.map((p) => p[1]))],
    ["Acceleration · m/s²", grid.map((z) => z.map((p) => p[2]))],
    ["Time Δ · s", [grid[0].map((p, i) => p[3] - grid[1][i][3])]],
  ];
  return (
    <div>
      {charts.map(([label, series]) => (
        <ProfileChart
          key={label}
          label={label}
          series={series}
          cursor={cursor}
          onCursor={onCursor}
        />
      ))}
    </div>
  );
}
