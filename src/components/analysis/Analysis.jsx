import { useState } from "react";
import { PAGES } from "../../lib/constants";
import { fmt } from "../../lib/format";
import { med, nearestToMedian, spread } from "../../lib/passes";
import { median } from "../../telemetry";
import { AnalysisHeader } from "./AnalysisHeader";
import { PassHeatmap } from "./PassHeatmap";
import { RidingPatterns } from "./RidingPatterns";
import { SessionHistory } from "./SessionHistory";
import { SessionPicker } from "./SessionPicker";
import { StatsRow } from "./StatsRow";
import { TrackMap } from "./TrackMap";
import { ZoneBars } from "./ZoneBars";
import { ZoneSelect } from "./ZoneSelect";
import { Traces } from "./traces/Traces";

const KMH_TO_MPH = 0.621371;

export function Analysis({ track, page, onNavigate }) {
  const { runs, files, names, order, models } = track;
  const [session, setSession] = useState(runs.length - 1),
    [reference, setReference] = useState(0),
    [zone, setZone] = useState(order[0]),
    [pair, setPair] = useState(null),
    [overlay, setOverlay] = useState(0),
    [mph, setMph] = useState(true);

  const unit = mph ? "mph" : "km/h",
    factor = mph ? KMH_TO_MPH : 1,
    fmtSpeed = (x) => (Number.isFinite(x) ? (x * factor).toFixed(1) : "—"),
    passes = runs[session],
    base = runs[reference],
    zonePasses = runs.flatMap((z) => z[zone]),
    chosen = pair || [nearestToMedian(passes[zone]), nearestToMedian(base[zone])];

  const diff = (i) => med(passes[i]) - med(base[i]),
    rank = order.slice().sort((x, y) => diff(x) - diff(y));

  // Jumps to the Analysis tab for a zone, optionally pairing a specific pass with its reference.
  function openZone(i, pass) {
    setZone(i);
    if (pass) {
      const others = base[i].filter((q) => q !== pass);
      setPair([pass, nearestToMedian(others.length ? others : base[i])]);
    } else setPair(null);
    onNavigate(PAGES.ANALYSIS);
    window.scrollTo(0, 0);
  }

  const stats = [
    [
      "Peak " + unit,
      fmtSpeed(files[session].points.reduce((m, q) => Math.max(m, q[2]), 0)),
    ],
    ["Corner passes", passes.flat().length],
    [
      "Quicker corners",
      rank.filter((i) => diff(i) < -0.05).length + " / " + rank.length,
    ],
    ["Median spread", fmt(median(passes.map(spread))) + " s"],
  ];

  return (
    <>
      <AnalysisHeader page={page} unit={unit} onToggleUnit={() => setMph(!mph)} />
      <SessionPicker
        files={files}
        session={session}
        reference={reference}
        onSession={(i) => {
          setSession(i);
          setPair(null);
        }}
        onReference={(i) => {
          setReference(i);
          setPair(null);
        }}
      />
      {page === PAGES.DASHBOARD && <StatsRow stats={stats} />}
      {page < PAGES.ANALYSIS && (
        <>
          <div className={page ? "" : "split"}>
            <TrackMap
              track={track}
              passes={passes}
              mode={overlay}
              onModeChange={setOverlay}
              diff={diff}
              factor={factor}
              unit={unit}
              onSelectZone={openZone}
            />
            <ZoneBars
              zones={page ? order : rank.slice().reverse()}
              order={order}
              names={names}
              diff={diff}
              passes={passes}
              onSelect={openZone}
            />
          </div>
          <PassHeatmap
            passes={passes}
            base={base}
            order={order}
            names={names}
            onSelect={openZone}
          />
        </>
      )}
      {page >= PAGES.ANALYSIS && (
        <ZoneSelect
          order={order}
          names={names}
          value={zone}
          onChange={(i) => {
            setZone(i);
            setPair(null);
          }}
        />
      )}
      {page === PAGES.ANALYSIS && (
        <Traces
          key={zone}
          chosen={chosen}
          passes={zonePasses}
          onChoose={setPair}
          fmtSpeed={fmtSpeed}
          unit={unit}
          factor={factor}
        />
      )}
      {page === PAGES.INSIGHTS && (
        <RidingPatterns
          passes={zonePasses}
          groups={models[zone]}
          fmtSpeed={fmtSpeed}
          unit={unit}
          onSelect={(pass) => openZone(zone, pass)}
        />
      )}
      {page === PAGES.PROGRESS && (
        <SessionHistory
          runs={runs}
          files={files}
          zone={zone}
          fmtSpeed={fmtSpeed}
          unit={unit}
          onSelect={(i) => {
            setSession(i);
            openZone(zone);
          }}
        />
      )}
    </>
  );
}
