export function SessionPicker({ files, session, reference, onSession, onReference }) {
  const pickers = [
    ["SESSION", "Session", session, onSession],
    ["REFERENCE", "Reference", reference, onReference],
  ];
  return (
    <div className="grid">
      {pickers.map(([caption, label, value, onChange]) => (
        <div key={label}>
          <small>{caption}</small>
          <select
            aria-label={label}
            value={value}
            onChange={(e) => onChange(+e.target.value)}
          >
            {files.map((f, i) => (
              <option value={i} key={i}>
                {f.label} {f.bike}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
