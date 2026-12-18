import { useState } from "react";
import { History, RotateCcw } from "lucide-react";
import { formatDate } from "~/components/admin/api";
import { useContentEditor } from "~/components/admin/content-editor";
import { AdminButton, EmptyState, Panel, Pill } from "~/components/admin/ui";

export default function ContentHistory() {
  const { state, restore, dirty } = useContentEditor();
  const [busy, setBusy] = useState<string | null>(null);

  async function run(id: string, what: string) {
    if (dirty && !window.confirm("You have unsaved changes. Replace them with this version?")) return;
    if (!dirty && !window.confirm(`Copy ${what} into the draft? The live site does not change until you publish.`)) return;
    setBusy(id);
    await restore(id);
    setBusy(null);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <Panel title="Published versions" description="Every publish is kept (the last 25). Restoring copies a version into the draft; publish it to make it live." bodyClassName="p-0 md:p-0">
        {state.history.length === 0 ? (
          <EmptyState icon={History} title="Nothing published yet">The live site shows the content from the code.</EmptyState>
        ) : (
          <ol className="divide-y divide-line">
            {state.history.map((v) => {
              const live = v.id === state.published.id;
              return (
                <li key={v.id} className="flex flex-wrap items-center gap-4 px-5 py-4 md:px-6">
                  <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${live ? "bg-success" : "bg-ink-300"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                      {formatDate(v.publishedAt, true)}
                      {live && <Pill tone="good">Live now</Pill>}
                    </p>
                    <p className="mt-0.5 text-[0.8125rem] text-ink-500">{v.summary}</p>
                  </div>
                  <AdminButton size="sm" icon={RotateCcw} loading={busy === v.id} onClick={() => void run(v.id, "this version")}>
                    Restore to draft
                  </AdminButton>
                </li>
              );
            })}
          </ol>
        )}
      </Panel>

      <div className="space-y-4">
        <Panel title="Start over">
          <p className="text-sm text-ink-500">Discard every edit and go back to the content in the code. The live site changes only when you publish.</p>
          <AdminButton className="mt-4" size="sm" variant="danger" icon={RotateCcw} loading={busy === "defaults"}
            onClick={() => void run("defaults", "the code defaults (no edits)")}>
            Reset draft to code defaults
          </AdminButton>
        </Panel>
        <Panel title="Undo draft changes">
          <p className="text-sm text-ink-500">Throw away saved draft changes and match what is live now.</p>
          <AdminButton className="mt-4" size="sm" icon={RotateCcw} loading={busy === "published"}
            onClick={() => void run("published", "the live version")}>
            Match the live site
          </AdminButton>
        </Panel>
      </div>
    </div>
  );
}
