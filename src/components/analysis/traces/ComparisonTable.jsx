import { TRACE_COLORS } from "../../../lib/constants";
import { fmt } from "../../../lib/format";
import { entrySpeed, exitSpeed } from "../../../lib/passes";

export function ComparisonTable({ chosen, unit, fmtSpeed }) {
  const headings = [unit, "Entry", "Min", "Exit", "+50 m", "+100 m", "Time (s)"];
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {headings.map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {chosen.map((o, i) => (
            <tr key={i} style={{ color: TRACE_COLORS[i] }}>
              <td>{i ? "B" : "A"}</td>
              {[entrySpeed(o), o.min, exitSpeed(o), o.after[0], o.after[1]].map(
                (x, j) => (
                  <td key={j}>{fmtSpeed(x)}</td>
                ),
              )}
              <td>{fmt(o.t)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
