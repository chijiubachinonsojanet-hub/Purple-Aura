import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { NavLink, Outlet, useBlocker } from "react-router";
import {
  CircleAlert, CircleCheck, CloudUpload, LoaderCircle, RotateCcw, Save, ScrollText, TriangleAlert, X,
} from "lucide-react";
import { adminApi, ApiError, formatDate, type ContentState } from "~/components/admin/api";
import {
  ContentEditorContext, effectiveContent, sameContent, type ContentEditor,
} from "~/components/admin/content-editor";
import { useAdmin } from "~/components/admin/context";
import { AdminButton, AdminPageHeader, ErrorNotice, LoadingBlock } from "~/components/admin/ui";
import { sanitizeOverrides, type ContentOverrides } from "~/lib/content-overrides";
import { cn } from "~/lib/cn";

const TABS = [
  { to: "/admin/content", label: "Overview", end: true },
  { to: "/admin/content/site", label: "Site details" },
  { to: "/admin/content/services", label: "Services" },
  { to: "/admin/content/pricing", label: "Pricing" },
  { to: "/admin/content/projects", label: "Projects" },
  { to: "/admin/content/history", label: "History" },
];

const SECTIONS: { key: keyof ContentOverrides; label: string }[] = [
  { key: "site", label: "Site details" },
  { key: "services", label: "Services" },
  { key: "rateCard", label: "Pricing" },
  { key: "projects", label: "Projects" },
];

export default function ContentLayout() {
  const { notify } = useAdmin();
  const [state, setState] = useState<ContentState | null>(null);
  const [working, setWorking] = useState<ContentOverrides>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const s = await adminApi.content();
      setState(s);
      setWorking(s.draft.overrides);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not load content.");
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const effective = useMemo(() => effectiveContent(working), [working]);
  const errors = useMemo(() => sanitizeOverrides(working).errors, [working]);
  const dirty = !!state && !sameContent(working, state.draft.overrides);
  const unpublished = !!state && !sameContent(state.draft.overrides, state.published.overrides);
  const building = state?.build.state === "building";

  // Follow a publish until it finishes.
  const wasBuilding = useRef(false);
  useEffect(() => {
    if (!building) return;
    wasBuilding.current = true;
    const t = setInterval(async () => {
      try {
        const s = await adminApi.content();
        setState(s);
        if (s.build.state !== "building" && wasBuilding.current) {
          wasBuilding.current = false;
          if (s.build.state === "succeeded") notify("Published. The live website is updated.");
          else notify("Publishing failed. The live website was not changed.", "error");
        }
      } catch { /* keep polling */ }
    }, 2000);
    return () => clearInterval(t);
  }, [building, notify]);

  // Unsaved work: warn before closing the tab or leaving the content section.
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [dirty]);
  const blocker = useBlocker(({ nextLocation }) => dirty && !nextLocation.pathname.startsWith("/admin/content"));

  const save = useCallback(async (): Promise<ContentState | null> => {
    if (!state) return null;
    if (errors.length) { setServerErrors(errors); notify("Fix the highlighted problems before saving.", "error"); return null; }
    setSaving(true);
    try {
      const draft = await adminApi.saveDraft(state.draft.revision, working);
      const next = { ...state, draft };
      setState(next);
      setWorking(draft.overrides);
      setServerErrors([]);
      return next;
    } catch (err) {
      if (err instanceof ApiError && err.details.length) setServerErrors(err.details);
      notify(err instanceof Error ? err.message : "Could not save.", "error");
      return null;
    } finally {
      setSaving(false);
    }
  }, [state, working, errors, notify]);

  async function publishNow() {
    const current = dirty ? await save() : state;
    if (!current) return;
    try {
      const { build } = await adminApi.publish(current.draft.revision);
      setState({ ...current, build });
      setConfirmOpen(false);
    } catch (err) {
      if (err instanceof ApiError && err.details.length) setServerErrors(err.details);
      notify(err instanceof Error ? err.message : "Could not publish.", "error");
    }
  }

  const restore = useCallback(async (id: string) => {
    try {
      const draft = await adminApi.restore(id);
      setState((s) => (s ? { ...s, draft } : s));
      setWorking(draft.overrides);
      notify("Copied into the draft. Review it, then publish.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not restore.", "error");
    }
  }, [notify]);

  const value = useMemo<ContentEditor | null>(
    () => (state ? { state, working, effective, update: (fn) => setWorking((w) => fn(w)), errors, dirty, restore } : null),
    [state, working, effective, errors, dirty, restore],
  );

  const changedSections = state
    ? SECTIONS.filter((s) => JSON.stringify(working[s.key] ?? null) !== JSON.stringify(state.published.overrides[s.key] ?? null))
    : [];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Website"
        title="Content"
        description="Edit what the public website shows. Changes are saved as a draft and go live only when you publish."
      />

      <nav aria-label="Content sections" className="-mx-1 flex gap-1 overflow-x-auto px-1">
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              cn(
                "inline-flex h-9 shrink-0 items-center rounded-full px-4 text-[0.8125rem] font-semibold transition-colors",
                isActive ? "bg-aura-900 text-ivory-50" : "text-ink-500 hover:bg-aura-50 hover:text-aura-800",
              )
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>

      {loadError && !state && <ErrorNotice message={loadError} />}
      {!state || !value ? (!loadError && <LoadingBlock label="Loading content…" />) : (
        <ContentEditorContext.Provider value={value}>
          <StatusBar
            state={state}
            dirty={dirty}
            unpublished={unpublished}
            saving={saving}
            errorCount={errors.length}
            onSave={() => void save().then((s) => s && notify("Draft saved. It is not live until you publish."))}
            onDiscard={() => { setWorking(state.draft.overrides); setServerErrors([]); }}
            onPublish={() => setConfirmOpen(true)}
            onShowLog={() => setLogOpen((o) => !o)}
          />

          {(serverErrors.length > 0 || (errors.length > 0 && dirty)) && (
            <div role="alert" className="rounded-lg border border-error/25 bg-error/5 px-5 py-4 text-sm text-error">
              <p className="flex items-center gap-2 font-semibold"><TriangleAlert aria-hidden className="size-4" /> Some fields need attention</p>
              <ul className="mt-2 list-disc space-y-0.5 pl-6">
                {(serverErrors.length ? serverErrors : errors).slice(0, 12).map((e) => <li key={e}>{e}</li>)}
              </ul>
            </div>
          )}

          {logOpen && (
            <div className="rounded-lg border border-line bg-aura-950 text-aura-100">
              <div className="flex items-center justify-between border-b border-line-dark px-4 py-2.5 text-xs font-semibold">
                <span>Build log {state.build.startedAt && `· ${formatDate(state.build.startedAt, true)}`}</span>
                <button type="button" onClick={() => setLogOpen(false)} aria-label="Close build log" className="text-aura-300 hover:text-ivory-50"><X aria-hidden className="size-4" /></button>
              </div>
              <pre className="max-h-72 overflow-auto p-4 text-[0.6875rem] leading-relaxed whitespace-pre-wrap">{state.build.log.join("\n") || "No output yet."}</pre>
            </div>
          )}

          <Outlet />

          <PublishDialog
            open={confirmOpen}
            sections={changedSections.map((s) => s.label)}
            busy={saving || building}
            onCancel={() => setConfirmOpen(false)}
            onConfirm={() => void publishNow()}
          />
          <LeaveDialog
            open={blocker.state === "blocked"}
            onStay={() => blocker.reset?.()}
            onLeave={() => blocker.proceed?.()}
          />
        </ContentEditorContext.Provider>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ status bar */

function StatusBar({ state, dirty, unpublished, saving, errorCount, onSave, onDiscard, onPublish, onShowLog }: {
  state: ContentState; dirty: boolean; unpublished: boolean; saving: boolean; errorCount: number;
  onSave: () => void; onDiscard: () => void; onPublish: () => void; onShowLog: () => void;
}) {
  const b = state.build;
  let tone: "neutral" | "warn" | "busy" | "bad" | "good" = "neutral";
  let icon: ReactNode = <CircleCheck aria-hidden className="size-4" />;
  let message: ReactNode;

  if (b.state === "building") {
    tone = "busy";
    icon = <LoaderCircle aria-hidden className="size-4 animate-spin" />;
    message = <><strong>Publishing…</strong> Rebuilding the website. This usually takes under a minute; the current site stays up meanwhile.</>;
  } else if (dirty) {
    tone = "warn";
    icon = <CircleAlert aria-hidden className="size-4" />;
    message = <><strong>Unsaved changes.</strong> {errorCount ? `${errorCount} ${errorCount === 1 ? "problem" : "problems"} to fix.` : "Save them as a draft, or publish them."}</>;
  } else if (b.state === "failed") {
    tone = "bad";
    icon = <TriangleAlert aria-hidden className="size-4" />;
    message = <><strong>The last publish failed.</strong> The live website was not changed. {b.error}</>;
  } else if (unpublished) {
    tone = "warn";
    icon = <CloudUpload aria-hidden className="size-4" />;
    message = <><strong>Draft saved, not live yet.</strong> Publish to update the website.</>;
  } else {
    tone = "good";
    message = state.published.publishedAt
      ? <>Everything is live. Last published {formatDate(state.published.publishedAt, true)}.</>
      : <>The website shows the content from the code. No edits published yet.</>;
  }

  const tones = {
    neutral: "border-line bg-ivory-50 text-ink-700",
    good: "border-line bg-ivory-50 text-ink-700 [&_svg]:text-success",
    warn: "border-gold-300 bg-gold-200/60 text-gold-700",
    busy: "border-aura-200 bg-aura-50 text-aura-800",
    bad: "border-error/25 bg-error/5 text-error",
  };

  return (
    <div className={cn("sticky top-16 z-20 flex flex-col gap-3 rounded-lg border px-4 py-3 shadow-soft backdrop-blur sm:flex-row sm:items-center", tones[tone])}>
      <p className="flex min-w-0 flex-1 items-start gap-2.5 text-sm">
        <span className="mt-0.5 shrink-0">{icon}</span>
        <span>{message}</span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {(b.state === "building" || b.log.length > 0) && (
          <AdminButton size="sm" variant="ghost" icon={ScrollText} onClick={onShowLog}>Log</AdminButton>
        )}
        {dirty && <AdminButton size="sm" variant="ghost" icon={RotateCcw} onClick={onDiscard} disabled={saving}>Discard</AdminButton>}
        {dirty && <AdminButton size="sm" icon={Save} onClick={onSave} loading={saving} disabled={errorCount > 0}>Save draft</AdminButton>}
        <AdminButton
          size="sm"
          variant="primary"
          icon={CloudUpload}
          onClick={onPublish}
          disabled={b.state === "building" || errorCount > 0 || (!dirty && !unpublished) || !state.publishing.available}
          title={!state.publishing.available ? "Publishing is not available on this server" : undefined}
        >
          Publish
        </AdminButton>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- dialogs */

function Modal({ open, onClose, labelledBy, children }: { open: boolean; onClose: () => void; labelledBy: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-xl bg-ivory-50 p-0 text-ink-900 shadow-lift backdrop:bg-aura-950/50 backdrop:backdrop-blur-[2px]"
    >
      {children}
    </dialog>
  );
}

function PublishDialog({ open, sections, busy, onCancel, onConfirm }: {
  open: boolean; sections: string[]; busy: boolean; onCancel: () => void; onConfirm: () => void;
}) {
  const [checked, setChecked] = useState(false);
  useEffect(() => { if (open) setChecked(false); }, [open]);
  return (
    <Modal open={open} onClose={() => !busy && onCancel()} labelledBy="publish-title">
      <div className="p-6">
        <span className="grid size-10 place-items-center rounded-full bg-aura-100 text-aura-700"><CloudUpload aria-hidden className="size-5" /></span>
        <h2 id="publish-title" className="mt-4 text-display-4">Publish to the live website?</h2>
        <p className="mt-2 text-sm text-ink-500">
          Everyone visiting the website will see these changes in about a minute. The previous version stays in History if you need to go back.
        </p>
        {sections.length > 0 && (
          <div className="mt-4 rounded-md bg-ivory-100 px-4 py-3 text-sm">
            <p className="text-xs font-semibold text-ink-500">Changed since the last publish</p>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {sections.map((s) => <li key={s} className="rounded-full bg-aura-100 px-2.5 py-0.5 text-xs font-semibold text-aura-800">{s}</li>)}
            </ul>
          </div>
        )}
        <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm text-ink-700">
          <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 size-4 accent-aura-700" />
          <span>I have checked the spelling, prices and links, and these changes are approved to go live.</span>
        </label>
      </div>
      <div className="flex justify-end gap-2 border-t border-line bg-ivory-100 px-6 py-4">
        <AdminButton onClick={onCancel} disabled={busy}>Cancel</AdminButton>
        <AdminButton variant="primary" icon={CloudUpload} loading={busy} disabled={!checked} onClick={onConfirm}>Publish now</AdminButton>
      </div>
    </Modal>
  );
}

function LeaveDialog({ open, onStay, onLeave }: { open: boolean; onStay: () => void; onLeave: () => void }) {
  return (
    <Modal open={open} onClose={onStay} labelledBy="leave-title">
      <div className="p-6">
        <h2 id="leave-title" className="text-display-4">Leave without saving?</h2>
        <p className="mt-2 text-sm text-ink-500">Your content changes have not been saved. If you leave now, they will be lost.</p>
      </div>
      <div className="flex justify-end gap-2 border-t border-line bg-ivory-100 px-6 py-4">
        <AdminButton onClick={onLeave}>Leave</AdminButton>
        <AdminButton variant="primary" onClick={onStay} autoFocus>Stay and save</AdminButton>
      </div>
    </Modal>
  );
}
