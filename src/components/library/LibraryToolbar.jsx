import { FileButton } from "./FileButton";

export function LibraryToolbar({ canBackup, onImport, onBackup, onRestore, onClear }) {
  return (
    <nav>
      <FileButton multiple accept=".vbo" onFiles={onImport}>
        + Import VBO
      </FileButton>
      <button onClick={onBackup} disabled={!canBackup}>
        Backup
      </button>
      <FileButton accept=".json" onFiles={([file]) => onRestore(file)}>
        Restore
      </FileButton>
      <button onClick={onClear}>Clear stored data</button>
    </nav>
  );
}
