import { TABS } from "../../lib/constants";

export function TabBar({ page, onChange }) {
  return (
    <nav className="tabs">
      {TABS.map((label, i) => (
        <button
          className={page === i ? "primary" : ""}
          key={label}
          onClick={() => onChange(i)}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}
