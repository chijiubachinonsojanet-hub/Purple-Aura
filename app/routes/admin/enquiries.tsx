import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import {
  ArrowLeft, Building2, CalendarClock, Check, Copy, Download, Globe, Inbox, Mail, MailCheck, Phone, Reply,
  Search, SearchX, Send, Trash2, X,
} from "lucide-react";
import {
  DELIVERY_LABEL, downloadFile, enquiriesToCsv, formatDate, initials, STATUS_META, STATUS_ORDER, timeAgo, topicLabel,
  type Enquiry, type EnquiryStatus,
} from "~/components/admin/api";
import { useAdmin } from "~/components/admin/context";
import {
  AdminButton, AdminPageHeader, EmptyState, ErrorNotice, LoadingBlock, Pill, StatusBadge, adminButtonClass,
} from "~/components/admin/ui";
import { CONTACT_TOPICS } from "~/lib/contact-form";
import { cn } from "~/lib/cn";

type Filter = "active" | EnquiryStatus;
const FILTERS: { key: Filter; label: string }[] = [
  { key: "active", label: "Active" },
  ...STATUS_ORDER.map((s) => ({ key: s, label: STATUS_META[s].label })),
];
const matchesFilter = (e: Enquiry, f: Filter) => (f === "active" ? e.status !== "archived" : e.status === f);

export default function AdminEnquiries() {
  const { enquiries, loadError, notify } = useAdmin();
  const [params, setParams] = useSearchParams();
  const filter = (FILTERS.some((f) => f.key === params.get("status")) ? params.get("status") : "active") as Filter;
  const query = params.get("q") ?? "";
  const topic = params.get("topic") ?? "";
  const selectedId = params.get("id");

  const setParam = (key: string, value: string | null) =>
    setParams((p) => { const n = new URLSearchParams(p); if (value) n.set(key, value); else n.delete(key); return n; }, { replace: true, preventScrollReset: true });

  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f.key, enquiries?.filter((e) => matchesFilter(e, f.key)).length ?? 0])), [enquiries]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (enquiries ?? []).filter((e) =>
      matchesFilter(e, filter) &&
      (!topic || e.topic === topic) &&
      (!q || [e.name, e.company, e.email, e.phone, e.message, e.notes].some((v) => v.toLowerCase().includes(q))));
  }, [enquiries, filter, query, topic]);

  const selected = enquiries?.find((e) => e.id === selectedId) ?? null;

  function exportCsv() {
    downloadFile(`purple-aura-enquiries-${new Date().toISOString().slice(0, 10)}.csv`, enquiriesToCsv(visible));
    notify(`Exported ${visible.length} ${visible.length === 1 ? "enquiry" : "enquiries"}.`);
  }

  return (
    <div className="space-y-6">
      <div className={cn(selected && "max-lg:hidden")}>
        <AdminPageHeader
          eyebrow="Inbox"
          title="Enquiries"
          description="Everything sent through the contact form. Track each one from new to replied."
          actions={<AdminButton icon={Download} onClick={exportCsv} disabled={!visible.length}>Export CSV</AdminButton>}
        />
      </div>

      {loadError && !enquiries && <ErrorNotice message={loadError} />}
      {!enquiries ? <LoadingBlock label="Loading enquiries…" /> : (
        <>
          {/* Toolbar */}
          <div className={cn("flex flex-col gap-3 xl:flex-row xl:items-center", selected && "max-lg:hidden")}>
            <div role="tablist" aria-label="Filter by status" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 xl:pb-0">
              {FILTERS.map((f) => {
                const on = f.key === filter;
                return (
                  <button
                    key={f.key}
                    role="tab"
                    aria-selected={on}
                    onClick={() => setParam("status", f.key === "active" ? null : f.key)}
                    className={cn(
                      "inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[0.8125rem] font-semibold transition-colors",
                      on ? "bg-aura-900 text-ivory-50" : "text-ink-500 hover:bg-aura-50 hover:text-aura-800",
                    )}
                  >
                    {f.label}
                    <span className={cn("rounded-full px-1.5 text-[0.6875rem] tabular-nums", on ? "bg-white/15" : "bg-ivory-200 text-ink-500")}>{counts[f.key]}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-1 gap-2 xl:justify-end">
              <label className="relative min-w-0 flex-1 xl:max-w-xs">
                <span className="sr-only">Search enquiries</span>
                <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-300" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setParam("q", e.target.value)}
                  placeholder="Search name, company, message…"
                  className="h-10 w-full rounded-md border border-line bg-ivory-50 pr-3 pl-9 text-sm text-ink-900 placeholder:text-ink-300 hover:border-aura-200 focus:border-aura-500 focus:ring-4 focus:ring-aura-100 focus:outline-none"
                />
              </label>
              <label className="shrink-0">
                <span className="sr-only">Filter by topic</span>
                <select
                  value={topic}
                  onChange={(e) => setParam("topic", e.target.value)}
                  className="h-10 max-w-[11rem] rounded-md border border-line bg-ivory-50 px-3 text-sm text-ink-700 hover:border-aura-200 focus:border-aura-500 focus:ring-4 focus:ring-aura-100 focus:outline-none"
                >
                  <option value="">All topics</option>
                  {CONTACT_TOPICS.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
                </select>
              </label>
            </div>
          </div>

          {enquiries.length === 0 ? (
            <div className="rounded-lg border border-line bg-ivory-50">
              <EmptyState icon={Inbox} title="Your inbox is empty">
                Enquiries sent through the contact form on the website will appear here.
              </EmptyState>
            </div>
          ) : (
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,27rem)_minmax(0,1fr)]">
              <EnquiryList
                items={visible}
                selectedId={selected?.id ?? null}
                onSelect={(id) => setParam("id", id)}
                className={cn(selected && "max-lg:hidden")}
                onClear={() => setParams(new URLSearchParams(), { replace: true })}
              />
              {selected ? (
                <EnquiryDetail key={selected.id} enquiry={selected} onClose={() => setParam("id", null)} />
              ) : (
                <div className="hidden rounded-lg border border-dashed border-aura-200 bg-ivory-50/60 lg:block">
                  <EmptyState icon={MailCheck} title="Select an enquiry">
                    Choose an enquiry from the list to read it, reply and track its progress.
                  </EmptyState>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------- list */

function EnquiryList({ items, selectedId, onSelect, onClear, className }: {
  items: Enquiry[]; selectedId: string | null; onSelect: (id: string) => void; onClear: () => void; className?: string;
}) {
  const listRef = useRef<HTMLUListElement>(null);

  function onKeyDown(e: ReactKeyboardEvent) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const buttons = [...(listRef.current?.querySelectorAll<HTMLButtonElement>("button[data-id]") ?? [])];
    const i = buttons.findIndex((b) => b === document.activeElement);
    const next = buttons[Math.max(0, Math.min(buttons.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
    next?.focus();
  }

  return (
    <div className={cn("overflow-hidden rounded-lg border border-line bg-ivory-50 shadow-hairline lg:sticky lg:top-24", className)}>
      <p className="border-b border-line px-4 py-2.5 text-xs font-semibold text-ink-500" aria-live="polite">
        {items.length} {items.length === 1 ? "enquiry" : "enquiries"}
      </p>
      {items.length === 0 ? (
        <EmptyState icon={SearchX} title="No matches">
          <button type="button" onClick={onClear} className="font-semibold text-aura-700 hover:text-aura-900">Clear filters</button>
        </EmptyState>
      ) : (
        <ul ref={listRef} onKeyDown={onKeyDown} className="divide-y divide-line lg:max-h-[calc(100dvh-14rem)] lg:overflow-y-auto">
          {items.map((e) => {
            const on = e.id === selectedId;
            const unread = e.status === "new";
            return (
              <li key={e.id}>
                <button
                  type="button"
                  data-id={e.id}
                  onClick={() => onSelect(e.id)}
                  aria-current={on || undefined}
                  className={cn(
                    "relative block w-full px-4 py-4 text-left transition-colors focus-visible:-outline-offset-2",
                    on ? "bg-aura-50" : "hover:bg-ivory-100",
                  )}
                >
                  <span aria-hidden className={cn("absolute inset-y-0 left-0 w-[3px] bg-gold-500 transition-opacity", on ? "opacity-100" : "opacity-0")} />
                  <span className="flex items-baseline gap-2">
                    {unread && <span className="size-2 shrink-0 translate-y-[-1px] rounded-full bg-aura-600"><span className="sr-only">Unread</span></span>}
                    <span className={cn("min-w-0 flex-1 truncate text-sm", unread ? "font-bold text-ink-900" : "font-semibold text-ink-700")}>{e.name}</span>
                    <span className="shrink-0 text-xs text-ink-500">{timeAgo(e.createdAt)}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-[0.8125rem] text-ink-500">{e.company}</span>
                  <span className="mt-1.5 line-clamp-2 text-[0.8125rem] leading-relaxed text-ink-700">{e.message}</span>
                  <span className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-gold-700">{topicLabel(e.topic)}</span>
                    <span className="flex items-center gap-1.5">
                      {e.delivery === "failed" && <Pill tone="bad">Not emailed</Pill>}
                      <StatusBadge status={e.status} />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- detail */

function EnquiryDetail({ enquiry: e, onClose }: { enquiry: Enquiry; onClose: () => void }) {
  const { update, remove, notify } = useAdmin();
  const [notes, setNotes] = useState(e.notes);
  const [savingNotes, setSavingNotes] = useState(false);
  const [busyStatus, setBusyStatus] = useState<EnquiryStatus | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const notesDirty = notes !== e.notes;

  const first = e.name.split(" ")[0] ?? e.name;
  const quoted = e.message.length > 1200 ? `${e.message.slice(0, 1200)}…` : e.message;
  const mailto = `mailto:${e.email}?subject=${encodeURIComponent("Re: Your enquiry to Purple Aura")}&body=${encodeURIComponent(
    `Hello ${first},\n\nThank you for getting in touch with Purple Aura.\n\n\n\n—\nYour message (${formatDate(e.createdAt)}):\n> ${quoted.replace(/\n/g, "\n> ")}`,
  )}`;

  async function setStatus(status: EnquiryStatus) {
    if (status === e.status) return;
    setBusyStatus(status);
    const ok = await update(e.id, { status });
    setBusyStatus(null);
    if (ok) notify(`Marked as ${STATUS_META[status].label.toLowerCase()}.`);
  }

  async function saveNotes() {
    setSavingNotes(true);
    const ok = await update(e.id, { notes });
    setSavingNotes(false);
    if (ok) notify("Notes saved.");
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(e.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      notify("Could not copy. Select the address and copy it manually.", "error");
    }
  }

  return (
    <article aria-labelledby="enquiry-title" className="overflow-hidden rounded-lg border border-line bg-ivory-50 shadow-soft">
      {/* Header */}
      <div className="relative overflow-hidden border-b border-line bg-gradient-to-br from-aura-50 via-ivory-50 to-ivory-50 px-5 pt-5 pb-6 md:px-8 md:pt-7">
        <span aria-hidden className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-aura-200/40 blur-3xl" />
        <div className="relative flex items-center justify-between gap-3">
          <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-aura-700 hover:text-aura-900 lg:hidden">
            <ArrowLeft aria-hidden className="size-4" /> All enquiries
          </button>
          <p className="hidden text-xs text-ink-500 lg:block">Received {formatDate(e.createdAt, true)}</p>
          <button type="button" onClick={onClose} aria-label="Close enquiry" className="hidden size-8 place-items-center rounded-md text-ink-500 hover:bg-aura-100 hover:text-aura-800 lg:grid">
            <X aria-hidden className="size-4" />
          </button>
        </div>
        <div className="relative mt-4 flex items-start gap-4">
          <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-aura-800 font-display text-xl text-ivory-50 shadow-soft">{initials(e.name)}</span>
          <div className="min-w-0">
            <h2 id="enquiry-title" className="text-display-4 break-words">{e.name}</h2>
            <p className="mt-1 text-sm text-ink-500">
              {e.company} <span aria-hidden className="text-ink-300">·</span> <span className="font-medium text-gold-700">{topicLabel(e.topic)}</span>
            </p>
          </div>
        </div>

        {/* Status */}
        <fieldset className="relative mt-6">
          <legend className="mb-2 text-xs font-semibold text-ink-500">Status</legend>
          <div className="inline-flex flex-wrap gap-1 rounded-lg border border-line bg-ivory-50 p-1">
            {STATUS_ORDER.map((s) => {
              const on = e.status === s;
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={on}
                  disabled={busyStatus !== null}
                  onClick={() => void setStatus(s)}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[0.8125rem] font-semibold transition-colors disabled:cursor-wait",
                    on ? "bg-aura-900 text-ivory-50 shadow-soft" : "text-ink-500 hover:bg-aura-50 hover:text-aura-800",
                  )}
                >
                  <span aria-hidden className={cn("size-1.5 rounded-full", on ? "bg-gold-300" : STATUS_META[s].dot)} />
                  {STATUS_META[s].label}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="space-y-8 px-5 py-6 md:px-8 md:py-8">
        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          <a href={mailto} className={adminButtonClass("primary")}>
            <Reply aria-hidden className="size-4" /> Reply by email
          </a>
          {e.phone && (
            <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className={adminButtonClass("secondary")}>
              <Phone aria-hidden className="size-4" /> Call
            </a>
          )}
          {e.status !== "replied" && (
            <AdminButton icon={Send} loading={busyStatus === "replied"} onClick={() => void setStatus("replied")}>Mark as replied</AdminButton>
          )}
        </div>

        {/* Details */}
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <Detail icon={Mail} label="Email">
            <span className="flex items-center gap-1.5">
              <a href={`mailto:${e.email}`} className="truncate font-medium text-aura-700 hover:text-aura-900">{e.email}</a>
              <button type="button" onClick={() => void copyEmail()} aria-label="Copy email address" className="grid size-7 shrink-0 place-items-center rounded-md text-ink-500 hover:bg-aura-50 hover:text-aura-800">
                {copied ? <Check aria-hidden className="size-3.5 text-success" /> : <Copy aria-hidden className="size-3.5" />}
              </button>
            </span>
          </Detail>
          <Detail icon={Phone} label="Phone">{e.phone || "—"}</Detail>
          <Detail icon={Building2} label="Company">{e.company}</Detail>
          <Detail icon={Globe} label="Website">
            {e.website ? (
              <a href={e.website} target="_blank" rel="noopener noreferrer nofollow" className="truncate font-medium text-aura-700 hover:text-aura-900">
                {e.website.replace(/^https?:\/\//, "")}
              </a>
            ) : "Not provided"}
          </Detail>
          <Detail icon={CalendarClock} label="Received">{formatDate(e.createdAt, true)}</Detail>
          <Detail icon={MailCheck} label="Email notification">
            <Pill tone={e.delivery === "sent" ? "good" : e.delivery === "failed" ? "bad" : e.delivery === "dry-run" ? "warn" : "neutral"}>
              {DELIVERY_LABEL[e.delivery]}
            </Pill>
          </Detail>
        </dl>

        {/* Message */}
        <section>
          <h3 className="font-sans text-xs font-semibold tracking-[0.12em] text-ink-500 uppercase">Message</h3>
          <div className="mt-3 rounded-lg border-l-2 border-gold-400 bg-ivory-100 px-5 py-4 text-[0.9375rem] leading-relaxed whitespace-pre-wrap text-ink-900">
            {e.message}
          </div>
        </section>

        {/* Notes */}
        <section>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="enquiry-notes" className="font-sans text-xs font-semibold tracking-[0.12em] text-ink-500 uppercase">Internal notes</label>
            <span className="text-xs text-ink-500">Only visible in the admin</span>
          </div>
          <textarea
            id="enquiry-notes"
            rows={4}
            value={notes}
            maxLength={5000}
            onChange={(ev) => setNotes(ev.target.value)}
            onKeyDown={(ev) => { if ((ev.metaKey || ev.ctrlKey) && ev.key === "Enter" && notesDirty) void saveNotes(); }}
            placeholder="Call scheduled, quote sent, budget, next steps…"
            className="mt-3 w-full resize-y rounded-md border border-line bg-ivory-50 px-4 py-3 text-sm text-ink-900 placeholder:text-ink-300 hover:border-aura-200 focus:border-aura-500 focus:ring-4 focus:ring-aura-100 focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-end gap-2">
            {notesDirty && (
              <>
                <span className="mr-auto text-xs text-ink-500">Unsaved changes · Ctrl + Enter to save</span>
                <AdminButton size="sm" variant="ghost" onClick={() => setNotes(e.notes)}>Discard</AdminButton>
              </>
            )}
            <AdminButton size="sm" variant="primary" loading={savingNotes} disabled={!notesDirty} onClick={() => void saveNotes()}>Save notes</AdminButton>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-xs text-ink-500">
          <span>Last updated {formatDate(e.updatedAt, true)}</span>
          <AdminButton size="sm" variant="danger" icon={Trash2} onClick={() => setConfirmOpen(true)}>Delete enquiry</AdminButton>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this enquiry?"
        body={`The enquiry from ${e.name} (${e.company}) will be removed from the admin permanently. Emails already sent are not affected.`}
        confirmLabel="Delete enquiry"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          const ok = await remove(e.id);
          setConfirmOpen(false);
          if (ok) { notify("Enquiry deleted."); onClose(); }
        }}
      />
    </article>
  );
}

function Detail({ icon: Icon, label, children }: { icon: typeof Mail; label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-md bg-aura-50 text-aura-600">
        <Icon aria-hidden className="size-4" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-ink-500">{label}</dt>
        <dd className="mt-0.5 min-w-0 text-sm text-ink-900">{children}</dd>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- confirm dialog */

function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onCancel }: {
  open: boolean; title: string; body: string; confirmLabel: string; onConfirm: () => Promise<void>; onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(ev) => { ev.preventDefault(); if (!busy) onCancel(); }}
      onClick={(ev) => { if (ev.target === ref.current && !busy) onCancel(); }}
      aria-labelledby="confirm-title"
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl bg-ivory-50 p-0 text-ink-900 shadow-lift backdrop:bg-aura-950/50 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6">
        <span className="grid size-10 place-items-center rounded-full bg-error/10 text-error">
          <Trash2 aria-hidden className="size-5" />
        </span>
        <h2 id="confirm-title" className="mt-4 text-display-4">{title}</h2>
        <p className="mt-2 text-sm text-ink-500">{body}</p>
      </div>
      <div className="flex justify-end gap-2 border-t border-line bg-ivory-100 px-6 py-4">
        <AdminButton onClick={onCancel} disabled={busy} autoFocus>Cancel</AdminButton>
        <AdminButton
          className="bg-error text-ivory-50 hover:bg-[#8a3030]"
          variant="primary"
          loading={busy}
          onClick={async () => { setBusy(true); await onConfirm(); setBusy(false); }}
        >
          {confirmLabel}
        </AdminButton>
      </div>
    </dialog>
  );
}
