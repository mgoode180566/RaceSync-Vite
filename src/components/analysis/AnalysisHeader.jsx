import { TABS } from "../../lib/constants";

export function AnalysisHeader({ page, unit, onToggleUnit }) {
  return (
    <header>
      <h2>{TABS[page]}</h2>
      <button onClick={onToggleUnit}>{unit} ⇄</button>
    </header>
  );
}
