import { useState } from "react";
import { PAGES } from "../../lib/constants";
import { downloadBackup, storageAvailable } from "../../lib/storage";
import { useLibrary } from "../../hooks/useLibrary";
import { useImportFlow } from "../../hooks/useImportFlow";
import { AppHeader } from "../layout/AppHeader";
import { TabBar } from "../layout/TabBar";
import { Analysis } from "../analysis/Analysis";
import { CircuitSelect } from "./CircuitSelect";
import { DraftEditor } from "./DraftEditor";
import { LibraryToolbar } from "./LibraryToolbar";
import { SessionManager } from "./SessionManager";

export function Library({ initialTracks, warning }) {
  const [page, setPage] = useState(PAGES.DASHBOARD);
  const library = useLibrary(initialTracks, warning);
  const { tracks, track, index, busy, message, revision } = library;
  const flow = useImportFlow(library);
  const { draft } = flow;
  const onLibraryPage = page === PAGES.LIBRARY;
  const empty = !track;
  // With nothing imported yet, the import tools are shown on every tab.
  const showTools = onLibraryPage || empty;

  return (
    <>
      <fieldset disabled={busy}>
        <AppHeader />
        {!draft && (
          <>
            <TabBar page={page} onChange={setPage} />
            {showTools && (
              <LibraryToolbar
                canBackup={!empty}
                onImport={(files) => library.run(() => flow.review(files))}
                onBackup={() => downloadBackup(tracks)}
                onRestore={library.restore}
                onClear={library.clearData}
              />
            )}
            {!empty && (
              <CircuitSelect
                tracks={tracks}
                value={index}
                onChange={library.selectTrack}
              />
            )}
          </>
        )}
        <p hidden={!showTools && !draft && storageAvailable()} role="status">
          {busy ? "Processing…" : message}
        </p>
        {draft ? (
          <DraftEditor
            draft={draft}
            tracks={tracks}
            remaining={flow.queue.length}
            onChange={flow.patch}
            onSave={() => library.run(flow.submit)}
            onDiscard={flow.discard}
            onCancelRemaining={flow.cancelRemaining}
          />
        ) : empty ? (
          <p>No sessions yet. Import a VBO recording or restore a backup to begin.</p>
        ) : (
          <>
            {onLibraryPage && (
              <SessionManager
                files={track.files}
                onEditCircuit={flow.editCircuit}
                onEditSession={flow.editSession}
                onDelete={library.removeSession}
              />
            )}
            {!onLibraryPage &&
              (track.files.length ? (
                <Analysis
                  key={index + "-" + revision}
                  track={track}
                  page={page}
                  onNavigate={setPage}
                />
              ) : (
                <p>Import a recording to analyse this layout.</p>
              ))}
          </>
        )}
      </fieldset>
      {showTools && (
        <p>
          Stored in this browser profile. Back up before clearing browser data,
          switching devices or moving the HTML. Backups include GPS data, notes,
          gates and models. Keep original VBO files separately.
        </p>
      )}
    </>
  );
}
