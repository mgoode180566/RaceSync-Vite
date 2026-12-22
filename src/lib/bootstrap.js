import { openDB, decode, disableStorage } from "./storage";

// Loads the saved library; an empty list means nothing has been imported yet.
export async function loadLibrary() {
  let tracks = [],
    warning = "Local library · Back up regularly";
  try {
    const saved = await openDB();
    if (saved) tracks = await decode(saved);
  } catch (e) {
    warning = "Storage error · " + e.message + " · Showing an empty library";
    disableStorage();
  }
  return { tracks, warning };
}
