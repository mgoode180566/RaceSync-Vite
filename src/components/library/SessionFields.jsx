import { SESSION_FIELDS } from "../../lib/constants";

function Field({ spec, value, onChange }) {
  const props = { value: value || "", onChange: (e) => onChange(e.target.value) };
  if (!Array.isArray(spec))
    return (
      <div>
        {spec}
        <input aria-label={spec} {...props} />
      </div>
    );
  const [label, ...options] = spec;
  return (
    <div>
      {label}
      <select {...props}>
        <option value="">Unspecified</option>
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </div>
  );
}

export function SessionFields({ file, onChange }) {
  return (
    <div className="fields">
      {Object.entries(SESSION_FIELDS).map(([name, spec]) => (
        <Field
          key={name}
          spec={spec}
          value={file[name]}
          onChange={(value) => onChange({ ...file, [name]: value })}
        />
      ))}
    </div>
  );
}
