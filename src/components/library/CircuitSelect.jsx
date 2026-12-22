export function CircuitSelect({ tracks, value, onChange }) {
  return (
    <select
      aria-label="Circuit"
      style={{ fontSize: 20 }}
      value={value}
      onChange={(e) => onChange(+e.target.value)}
    >
      {tracks.map((t, i) => (
        <option key={i} value={i}>
          {t.title} · {t.files.length} sessions
        </option>
      ))}
    </select>
  );
}
