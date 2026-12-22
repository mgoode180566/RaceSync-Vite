function SessionRow({ file, onEdit, onDelete }) {
  const details = [file.bike, file.rider, file.type, file.weather, file.tyres, file.notes]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="row">
      <span>
        {file.label}
        <br />
        <small>{details}</small>
      </span>
      <button onClick={onEdit}>Edit</button>
      <button onClick={onDelete}>Delete</button>
    </div>
  );
}

export function SessionManager({ files, onEditCircuit, onEditSession, onDelete }) {
  return (
    <details open>
      <summary>Manage sessions & circuit</summary>
      <nav>
        <button onClick={onEditCircuit}>Edit circuit & gates</button>
      </nav>
      {files.map((file, j) => (
        <SessionRow
          key={j}
          file={file}
          onEdit={() => onEditSession(file, j)}
          onDelete={() => onDelete(file)}
        />
      ))}
    </details>
  );
}
