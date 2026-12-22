import { GateEditor } from "./GateEditor";
import { ImportReview } from "./ImportReview";
import { SessionFields } from "./SessionFields";

function heading({ layout, info }) {
  return layout ? "Edit circuit" : info ? "Review import" : "Edit session";
}

export function DraftEditor({
  draft,
  tracks,
  remaining,
  onChange,
  onSave,
  onDiscard,
  onCancelRemaining,
}) {
  return (
    <section>
      <h2>{heading(draft)}</h2>
      {draft.layout ? (
        <GateEditor track={draft.layout} onChange={(layout) => onChange({ layout })} />
      ) : (
        <>
          {draft.info && (
            <ImportReview
              draft={draft}
              tracks={tracks}
              remaining={remaining}
              onChange={onChange}
            />
          )}
          <SessionFields
            file={draft.file}
            onChange={(file) => onChange({ file })}
          />
        </>
      )}
      <nav>
        <button className="primary" onClick={onSave}>
          Save {draft.layout ? "circuit" : "session"}
        </button>
        <button onClick={onDiscard}>{remaining ? "Skip file" : "Cancel"}</button>
        {remaining > 0 && (
          <button onClick={onCancelRemaining}>Cancel remaining</button>
        )}
      </nav>
    </section>
  );
}
