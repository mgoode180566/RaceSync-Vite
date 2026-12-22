import { useEffect, useState } from "react";
import { parse, detect, prepare } from "../telemetry";

// Manages the draft being edited (import review, session metadata or circuit gates)
// and the queue of VBO files waiting for review.
export function useImportFlow({ tracks, track, index, save, run, setMessage }) {
  const [draft, setDraft] = useState(null),
    [queue, setQueue] = useState([]);

  async function review(files) {
    const rest = [...files];
    while (rest.length) {
      const file = rest.shift();
      try {
        const raw = parse(await file.text());
        if (raw.some((p) => !p.every(Number.isFinite)))
          throw Error("Invalid VBO columns");
        const info = prepare(raw, tracks);
        setDraft({
          file: { label: file.name },
          info,
          target: info.match,
          title: file.name.replace(/\.vbo$/i, ""),
          source: file.name,
        });
        setQueue(rest);
        setMessage("Review before saving");
        return;
      } catch (e) {
        alert(file.name + " · " + e.message);
      }
    }
    setQueue([]);
  }

  useEffect(() => {
    if (!draft && queue.length) run(() => review(queue));
  }, [draft]);

  const patch = (changes) => setDraft({ ...draft, ...changes });
  const commit = (next, i) => save(next, i, () => setDraft(null));

  async function submit() {
    const next = tracks.slice();
    if (draft.layout) {
      next[index] = draft.layout;
      return commit(next);
    }
    const { file, info, target, title } = draft;
    if (!file.label.trim()) throw Error("Enter a session name");
    if (!info) {
      next[index] = {
        ...track,
        files: track.files.map((a, j) => (j === draft.j ? file : a)),
      };
      return commit(next);
    }
    const layout =
      target < 0
        ? {
            ...detect(info.path),
            origin: info.origin,
            map: info.path,
            title: title.trim(),
            files: [],
          }
        : tracks[target];
    if (!layout.title) throw Error("Enter a layout name");
    const points = info.project(layout.origin);
    if (isDuplicate(tracks, points))
      throw Error("This recording is already included");
    const i = target < 0 ? next.length : target;
    next[i] = {
      ...layout,
      files: [...layout.files, { ...file, points, source: draft.source }],
    };
    return commit(next, i);
  }

  return {
    draft,
    queue,
    review,
    patch,
    submit,
    editCircuit: () => setDraft({ layout: track }),
    editSession: (file, j) => setDraft({ file, j }),
    discard() {
      setDraft(null);
      setMessage("Changes discarded");
    },
    cancelRemaining() {
      setQueue([]);
      setDraft(null);
      setMessage("Remaining imports cancelled");
    },
  };
}

// Compares first, middle and last samples against every stored recording.
function isDuplicate(tracks, points) {
  const probes = [0, Math.floor(points.length / 2), points.length - 1];
  return tracks.some((t) =>
    t.files.some(
      (f) =>
        f.points.length === points.length &&
        probes.every(
          (i) =>
            f.points[i][3] === points[i][3] &&
            Math.abs(f.points[i][2] - points[i][2]) < 0.01,
        ),
    ),
  );
}
