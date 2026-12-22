import { bounds, fmt, heatColor, polyline } from "../../lib/format";
import { OVERLAYS, overlayValues } from "../../lib/overlay";
import { Legend } from "./Legend";

function toggleExpanded(e) {
  const section = e.currentTarget.closest("section");
  if (document.fullscreenElement) document.exitFullscreen();
  else if (section.requestFullscreen)
    section.requestFullscreen().catch(() => section.classList.toggle("zoom"));
  else section.classList.toggle("zoom");
}

function overlayColor(mode, value, lo, hi) {
  return mode
    ? "hsl(" + (200 - (170 * (value - lo)) / (hi - lo || 1)) + " 85% 68%)"
    : heatColor(value);
}

function ZoneMarker({ track, zone, rank, color, scale, title, onSelect }) {
  const { ref, cuts } = track;
  const [x, y] = ref[Math.floor((cuts[zone] + cuts[zone + 1]) / 2)];
  return (
    <g onClick={onSelect}>
      <title>{title}</title>
      <polyline
        stroke={color}
        strokeWidth={14 * scale}
        fill="none"
        points={polyline(ref.slice(cuts[zone], cuts[zone + 1] + 1))}
      />
      <circle
        cx={x}
        cy={-y}
        r={21 * scale}
        fill="#0a1118"
        stroke={color}
        strokeWidth={3 * scale}
      />
      <text
        x={x}
        y={-y + 7 * scale}
        fontSize={21 * scale}
        textAnchor="middle"
        fill="white"
      >
        {rank}
      </text>
    </g>
  );
}

export function TrackMap({
  track,
  passes,
  mode,
  onModeChange,
  diff,
  factor,
  unit,
  onSelectZone,
}) {
  const { map, order, names, ref, cuts } = track;
  const { s, viewBox } = bounds(map);
  const values = overlayValues(mode, { passes, order, ref, cuts, factor, diff });
  const lo = Math.min(...values),
    hi = Math.max(...values);
  const overlay = OVERLAYS[mode];

  return (
    <section className="map">
      <header>
        <h2>Track map</h2>
        <button onClick={toggleExpanded}>⛶ Expand</button>
      </header>
      <select
        aria-label="Map overlay"
        value={mode}
        onChange={(e) => onModeChange(+e.target.value)}
      >
        {OVERLAYS.map((o, i) => (
          <option key={i} value={i}>
            {o.label}
          </option>
        ))}
      </select>
      <svg viewBox={viewBox}>
        <polyline
          points={polyline(map)}
          fill="none"
          stroke="#45505c"
          strokeWidth={s * 14}
        />
        {order.map((zone, j) => (
          <ZoneMarker
            key={zone}
            track={track}
            zone={zone}
            rank={j + 1}
            scale={s}
            color={overlayColor(mode, values[j], lo, hi)}
            title={names[zone] + " · " + fmt(values[j])}
            onSelect={() => onSelectZone(zone)}
          />
        ))}
      </svg>
      {mode ? (
        <p>
          Blue {fmt(lo)} → orange {fmt(hi)} {overlay.unit ?? unit} · {overlay.note}
        </p>
      ) : (
        <Legend />
      )}
    </section>
  );
}
