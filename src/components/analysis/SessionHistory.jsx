import { fmt } from "../../lib/format";
import { exitSpeed, med, spread } from "../../lib/passes";

function SessionEntry({ label, passes, times, index, fmtSpeed, unit, onSelect }) {
  const gap = times[index] - Math.min(...times);
  const range = Math.max(...times) - Math.min(...times) || 1;
  return (
    <article>
      <button onClick={onSelect}>{label} ↗</button>
      &#x3000;{fmt(times[index])} s · +{fmt(gap)} s
      <div className="meter" style={{ width: (100 * gap) / range + "%" }} />
      <p>
        {passes.length} passes · spread {fmt(spread(passes))} s · median minimum{" "}
        {fmtSpeed(med(passes, (o) => o.min))} · exit{" "}
        {fmtSpeed(med(passes, exitSpeed))} {unit}
      </p>
    </article>
  );
}

export function SessionHistory({ runs, files, zone, fmtSpeed, unit, onSelect }) {
  const times = runs.map((q) => med(q[zone]));
  return (
    <section>
      <h2>Session history</h2>
      <p>
        Library order · bars show median time relative to the quickest session
        median.
      </p>
      {runs.map((run, i) => (
        <SessionEntry
          key={i}
          label={files[i].label}
          passes={run[zone]}
          times={times}
          index={i}
          fmtSpeed={fmtSpeed}
          unit={unit}
          onSelect={() => onSelect(i)}
        />
      ))}
    </section>
  );
}
