import { useState } from "react";
import { rebuild } from "../telemetry";
import { storageAvailable, write, encode, decode, clearStored } from "../lib/storage";

// Owns the saved tracks, the selected circuit and the status/busy state.
export function useLibrary(initialTracks, initialMessage) {
  const [tracks, setTracks] = useState(initialTracks),
    [index, setIndex] = useState(0),
    [message, setMessage] = useState(initialMessage),
    [busy, setBusy] = useState(false),
    [revision, setRevision] = useState(0);
  const track = tracks[index];

  // `onSaved` runs in the same batch as the state updates so dependants never see a half-saved library.
  async function save(next, i = index, onSaved) {
    const compiled = next.map((a) => (tracks.includes(a) ? a : rebuild(a)));
    if (!storageAvailable())
      throw Error("Browser storage unavailable. Enable IndexedDB to save.");
    await write(encode(compiled));
    setTracks(compiled);
    setIndex(i);
    setRevision((r) => r + 1);
    onSaved?.();
    setMessage("Saved on this device");
  }

  async function run(fn, failure = "Could not save changes") {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setMessage(failure + " · " + e.message);
    } finally {
      setBusy(false);
    }
  }

  function removeSession(file) {
    if (!confirm("Delete " + file.label + " from this library?")) return;
    run(() =>
      save(
        tracks.map((t) =>
          t === track ? { ...t, files: t.files.filter((f) => f !== file) } : t,
        ),
      ),
    );
  }

  function restore(file) {
    return run(async () => {
      const restored = await decode(file);
      if (
        confirm(
          "Replace this library with " +
            restored.length +
            " layouts and " +
            restored.flatMap((t) => t.files).length +
            " sessions? Back up current changes first.",
        )
      )
        await save(restored, 0);
    });
  }

  // Reloading shows the empty library, since nothing is left in storage.
  function clearData() {
    if (
      !confirm(
        "Delete every stored session, circuit and gate edit from this browser? " +
          "This cannot be undone, so back up first.",
      )
    )
      return;
    run(async () => {
      await clearStored();
      location.reload();
    }, "Could not clear stored data");
  }

  return {
    tracks,
    track,
    index,
    selectTrack: setIndex,
    message,
    setMessage,
    busy,
    revision,
    save,
    run,
    removeSession,
    restore,
    clearData,
  };
}
