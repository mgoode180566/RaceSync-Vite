import { TRACE_COLORS } from "../../../lib/constants";
import { bounds, polyline } from "../../../lib/format";

export function RouteComparison({ chosen, cursors }) {
  const { viewBox, s } = bounds(chosen.flatMap((o) => o.p));
  return (
    <div>
      <svg viewBox={viewBox} style={{ height: 300 }}>
        {chosen.map((o, i) => (
          <g key={i}>
            <polyline
              points={polyline(o.p)}
              stroke={TRACE_COLORS[i]}
              strokeWidth={s * 5}
              fill="none"
            />
            {[o.p.find((q) => q[2] === o.min), cursors[i].slice(4)].map(
              ([x, y], j) => (
                <circle
                  key={j}
                  cx={x}
                  cy={-y}
                  r={s * (j ? 15 : 10)}
                  fill={j ? TRACE_COLORS[i] : "#121b26"}
                  stroke={TRACE_COLORS[i]}
                  strokeWidth={4 * s}
                />
              ),
            )}
          </g>
        ))}
      </svg>
      Solid marker · cursor&#x3000; Ring · minimum speed
    </div>
  );
}
