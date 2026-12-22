import { useState } from "react";
import { fmt, signed } from "../../../lib/format";
import { buildProfiles } from "../../../lib/profiles";
import { ComparisonTable } from "./ComparisonTable";
import { PassPicker } from "./PassPicker";
import { ProfileCharts } from "./ProfileCharts";
import { RouteComparison } from "./RouteComparison";

export function Traces({ chosen, passes, onChoose, fmtSpeed, unit, factor }) {
  const [cursor, setCursor] = useState(50);
  const { grid, len } = buildProfiles(chosen, factor);

  return (
    <section>
      <PassPicker chosen={chosen} passes={passes} onChange={onChoose} />
      <h2>{signed(chosen[0].t - chosen[1].t)} s · A − B</h2>
      <ComparisonTable chosen={chosen} unit={unit} fmtSpeed={fmtSpeed} />
      <div className="grid">
        <RouteComparison chosen={chosen} cursors={grid.map((z) => z[cursor])} />
        <ProfileCharts
          grid={grid}
          unit={unit}
          cursor={cursor}
          onCursor={setCursor}
        />
      </div>
      Distance from entry · {fmt((cursor * len) / 100)} / {fmt(len)} m
      <input
        aria-label="Distance"
        type="range"
        value={cursor}
        onChange={(e) => setCursor(+e.target.value)}
      />
      <p>
        Curves align by distance travelled up to the shorter pass. Different
        lines can shift position. Gate times cover each full pass. Acceleration
        is estimated from GPS speed. Downstream speeds may include another bend.
      </p>
    </section>
  );
}
