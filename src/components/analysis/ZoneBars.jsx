import { fmt, heatColor, signed } from "../../lib/format";
import { spread } from "../../lib/passes";

export function ZoneBars({ zones, order, names, diff, passes, onSelect }) {
  const maxAbs = Math.max(0.01, ...order.map((i) => Math.abs(diff(i))));
  const widest = order
    .slice()
    .sort((x, y) => spread(passes[y]) - spread(passes[x]))[0];
  return (
    <section>
      <b>MEDIAN Δ &nbsp; / &nbsp; SECONDS</b>
      <p>Session minus reference · select a corner</p>
      {zones.map((i) => (
        <button key={i} className="bar" onClick={() => onSelect(i)}>
          <span>
            {order.indexOf(i) + 1}&#x3000;{names[i]}
          </span>
          <i
            style={{
              width: (Math.abs(diff(i)) / maxAbs) * 26 + "%",
              background: heatColor(diff(i)),
            }}
          />
          <strong style={{ color: heatColor(diff(i)) }}>{signed(diff(i))}</strong>
        </button>
      ))}
      <p>
        Largest time spread · {names[widest]}. Spread uses median absolute
        deviation.
      </p>
    </section>
  );
}
