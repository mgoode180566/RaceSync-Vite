export function ZoneSelect({ order, names, value, onChange }) {
  return (
    <select
      aria-label="Corner"
      value={value}
      onChange={(e) => onChange(+e.target.value)}
    >
      {order.map((i) => (
        <option key={i} value={i}>
          {names[i]}
        </option>
      ))}
    </select>
  );
}
