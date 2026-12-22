// A label styled as a button that opens the native file picker.
export function FileButton({ children, accept, multiple, onFiles }) {
  return (
    <label>
      {children}
      <input
        hidden
        type="file"
        multiple={multiple}
        accept={accept}
        onChange={(e) => {
          const files = [...e.target.files];
          e.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
    </label>
  );
}
