import { useState } from "react";
import { TRACE_COLORS } from "../../lib/constants";
import { polyline } from "../../lib/format";

function GateMap({ track, zone }) {
  const { cuts, map, ref } = track;
  const xs = map.map((p) => p[0]),
    ys = map.map((p) => -p[1]),
    x0 = Math.min(...xs),
    y0 = Math.min(...ys);
  return (
    <svg
      style={{ maxHeight: 320 }}
      viewBox={[
        x0 - 35,
        y0 - 35,
        Math.max(...xs) - x0 + 70,
        Math.max(...ys) - y0 + 70,
      ].join(" ")}
    >
      <polyline points={polyline(map)} stroke="#59697a" strokeWidth="9" fill="none" />
      <polyline
        points={polyline(ref.slice(cuts[zone], cuts[zone + 1] + 1))}
        stroke={TRACE_COLORS[0]}
        strokeWidth="10"
        fill="none"
      />
      {[zone, zone + 1].map((i, j) => (
        <circle
          key={i}
          cx={ref[cuts[i]][0]}
          cy={-ref[cuts[i]][1]}
          fill={TRACE_COLORS[j]}
          r="15"
        />
      ))}
    </svg>
  );
}

function GateSlider({ index, label, color, track, onMove }) {
  const { cuts, ref } = track;
  return (
    <div style={{ color }}>
      {label} · sample {cuts[index]}
      <input
        type="range"
        min={index ? cuts[index - 1] + 1 : 0}
        max={(cuts[index + 1] ?? ref.length) - 1}
        value={cuts[index]}
        onChange={(e) => onMove(index, +e.target.value)}
      />
    </div>
  );
}

export function GateEditor({ track, onChange }) {
  const [zone, setZone] = useState(0),
    { cuts, names, order } = track;
  return (
    <>
      Circuit and layout
      <input
        value={track.title}
        onChange={(e) => onChange({ ...track, title: e.target.value })}
      />
      <select value={zone} onChange={(e) => setZone(+e.target.value)}>
        {order.map((i) => (
          <option value={i} key={i}>
            {names[i]}
          </option>
        ))}
      </select>
      Corner name
      <input
        value={names[zone]}
        onChange={(e) =>
          onChange({
            ...track,
            names: names.map((v, i) => (i === zone ? e.target.value : v)),
          })
        }
      />
      <GateMap track={track} zone={zone} />
      {["Entry", "Exit"].map((label, j) => (
        <GateSlider
          key={label}
          index={zone + j}
          label={label}
          color={TRACE_COLORS[j]}
          track={track}
          onMove={(i, value) =>
            onChange({ ...track, cuts: cuts.map((v, l) => (i === l ? value : v)) })
          }
        />
      ))}
      <p>
        Neighbouring corners share a gate. Saving recalculates every session and
        speed model for this layout. Automatic angle labels describe the
        original detection.
      </p>
    </>
  );
}
