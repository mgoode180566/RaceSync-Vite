import { createRoot } from "react-dom/client";
import "./styles.css";
import { loadLibrary } from "./lib/bootstrap";
import { Library } from "./components/library/Library";

const root = document.getElementById("root");

loadLibrary()
  .then(({ tracks, warning }) =>
    createRoot(root).render(<Library initialTracks={tracks} warning={warning} />),
  )
  .catch((e) => (root.textContent = e.message));
