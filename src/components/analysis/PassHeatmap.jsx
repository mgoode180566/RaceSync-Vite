import { fmtLap, heatColor, signed } from "../../lib/format";
import { groupPasses, lapTimes, med } from "../../lib/passes";
import { Legend } from "./Legend";

function LapTimeCell({ value, best }) {
  return <td>{value != null && value === best ? <em>{fmtLap(value)}</em> : fmtLap(value)}</td>;
}

const fastest = (values) => Math.min(...values.filter((x) => x != null));

function HeatCell({ pass, baseline, name, onSelect }) {
  if (!pass) return <td>—</td>;
  const d = pass.t - med(baseline);
  return (
    <td>
      <button
        title={name + " · " + pass.id}
        style={{ background: heatColor(d), color: "#10202a" }}
        onClick={onSelect}
      >
        {signed(d)}
      </button>
    </td>
  );
}

export function PassHeatmap({ passes, base, order, names, onSelect }) {
  const groups = groupPasses(passes, order),
    times = lapTimes(groups, order),
    bestLap = fastest(times.map((t) => t.lap)),
    bestCorners = fastest(times.map((t) => t.corners));
  return (
    <section>
      <h2>Pass heatmap</h2>
      <p>
        Seconds against each reference median. Rows follow recorded corner order
        and can include partial circuits. Select a cell to compare that pass.
        Lap time runs between consecutive crossings of the first corner's entry
        gate, so a session's last lap has none. Corner total adds the timed
        corners and leaves out the stretch between the last and first corner.
        Fastest laps are highlighted.
      </p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Lap</th>
              <th>Lap time</th>
              <th>Corner total</th>
              {order.map((i, j) => (
                <th key={i} title={names[i]}>
                  {j + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map((g, j) => (
              <tr key={j}>
                <td>{j + 1}</td>
                <LapTimeCell value={times[j].lap} best={bestLap} />
                <LapTimeCell value={times[j].corners} best={bestCorners} />
                {order.map((i) => (
                  <HeatCell
                    key={i}
                    pass={g[i]}
                    baseline={base[i]}
                    name={names[i]}
                    onSelect={() => onSelect(i, g[i])}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Legend />
    </section>
  );
}
