import { TRACE_COLORS } from "../../../lib/constants";
import { fmt } from "../../../lib/format";

export function PassPicker({ chosen, passes, onChange }) {
  return (
    <div className="grid">
      {chosen.map((o, i) => (
        <div key={i} style={{ color: TRACE_COLORS[i] }}>
          {i ? "B · Reference pass" : "A · Selected pass"}
          <select
            value={passes.indexOf(o)}
            onChange={(e) =>
              onChange(chosen.map((p, j) => (j === i ? passes[+e.target.value] : p)))
            }
          >
            {passes.map((q, j) => (
              <option key={j} value={j}>
                {q.id} · {fmt(q.t)} s
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
