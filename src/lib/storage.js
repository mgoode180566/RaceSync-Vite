import { rebuild } from "../telemetry";

let db;

export const storageAvailable = () => !!db;
export const disableStorage = () => {
  db = null;
};

export function openDB() {
  return new Promise((ok, no) => {
    const req = indexedDB.open("RaceSyncLibrary", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("library");
    req.onerror = () => no(req.error);
    req.onsuccess = () => {
      db = req.result;
      const r = db.transaction("library").objectStore("library").get("current");
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    };
  });
}

export function write(blob) {
  return new Promise((ok, no) => {
    const tx = db.transaction("library", "readwrite");
    tx.oncomplete = () => ok();
    tx.onabort = () => no(tx.error);
    tx.objectStore("library").put(blob, "current");
  });
}

export function clearStored() {
  return new Promise((ok, no) => {
    if (!db) return no(Error("Browser storage unavailable."));
    const tx = db.transaction("library", "readwrite");
    tx.oncomplete = () => ok();
    tx.onabort = () => no(tx.error);
    tx.objectStore("library").delete("current");
  });
}

export function encode(tracks) {
  return new Blob(
    [
      JSON.stringify({
        version: "RS1",
        tracks: tracks.map(({ runs, ...t }) => t),
      }),
    ],
    { type: "application/json" },
  );
}

export async function decode(blob) {
  const o = JSON.parse(await blob.text());
  if (o.version !== "RS1" || !o.tracks.length)
    throw Error("Choose a RaceSync backup");
  return o.tracks.map(rebuild);
}

export function downloadBackup(tracks) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(encode(tracks));
  a.download = "RaceSync-" + new Date().toISOString().slice(0, 10) + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
