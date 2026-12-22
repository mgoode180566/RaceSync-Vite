export function ImportReview({ draft, tracks, remaining, onChange }) {
  const { info, source, target, title } = draft;
  return (
    <>
      <p>
        {source} ·{" "}
        {info.match < 0
          ? "Unrecognised route"
          : "Suggested match · " + tracks[info.match].title}{" "}
        · {remaining} remaining
      </p>
      Circuit and layout
      <select
        value={target}
        onChange={(e) => onChange({ target: +e.target.value })}
      >
        <option value="-1">Create new layout</option>
        {tracks.map((t, i) => (
          <option value={i} key={i}>
            {t.title}
          </option>
        ))}
      </select>
      {target < 0 && (
        <input
          placeholder="Circuit and layout"
          value={title}
          onChange={(e) => onChange({ title: e.target.value })}
        />
      )}
    </>
  );
}
