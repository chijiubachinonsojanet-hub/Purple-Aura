import { useMemo, type ReactNode } from "react";
import { Link } from "react-router";
import {
  ArrowRight, CalendarDays, CheckCheck, CircleCheck, Circle, Inbox, MailWarning, Sparkles, TriangleAlert,
} from "lucide-react";
import { initials, timeAgo, topicLabel, type Enquiry } from "~/components/admin/api";
import { BreakdownBars, weeklyBuckets, WeeklyBarChart } from "~/components/admin/charts";
import { launchChecklist } from "~/components/admin/checklist";
import { useAdmin } from "~/components/admin/context";
import { AdminLinkButton, AdminPageHeader, EmptyState, ErrorNotice, LoadingBlock, Panel, StatTile, StatusBadge } from "~/components/admin/ui";
import { CONTACT_TOPICS } from "~/lib/contact-form";
import { cn } from "~/lib/cn";

const DAY = 86_400_000;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function AdminOverview() {
  const { enquiries, status, loadError } = useAdmin();

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Overview"
        title={greeting()}
        description="Here is what has come in through the website, and what needs your attention."
        actions={<AdminLinkButton to="/admin/enquiries" variant="primary" icon={Inbox}>Open inbox</AdminLinkButton>}
      />
      {loadError && !enquiries && <ErrorNotice message={loadError} />}
      {!enquiries ? <LoadingBlock label="Loading enquiries…" /> : <Dashboard enquiries={enquiries} dryRun={status?.brevo.dryRun} brevoReady={status ? status.brevo.apiKey && status.brevo.senderEmail && !!status.brevo.recipient : undefined} />}
    </div>
  );
}

function Dashboard({ enquiries, dryRun, brevoReady }: { enquiries: Enquiry[]; dryRun?: boolean; brevoReady?: boolean }) {
  const stats = useMemo(() => {
    const now = Date.now();
    const age = (e: Enquiry) => now - new Date(e.createdAt).getTime();
    const last30 = enquiries.filter((e) => age(e) < 30 * DAY).length;
    const prev30 = enquiries.filter((e) => age(e) >= 30 * DAY && age(e) < 60 * DAY).length;
    const active = enquiries.filter((e) => e.status !== "archived");
    const replied = active.filter((e) => e.status === "replied").length;
    return {
      newCount: enquiries.filter((e) => e.status === "new").length,
      inProgress: enquiries.filter((e) => e.status === "in-progress").length,
      last30,
      delta: last30 - prev30,
      total: enquiries.length,
      first: enquiries.at(-1)?.createdAt,
      replyRate: active.length ? Math.round((replied / active.length) * 100) : null,
      replied,
      undelivered: enquiries.filter((e) => e.delivery === "failed" && e.status === "new").length,
      weeks: weeklyBuckets(enquiries.map((e) => e.createdAt)),
      topics: [...CONTACT_TOPICS.map((t) => ({ label: t.label, count: enquiries.filter((e) => e.topic === t.key).length })),
        { label: "Not specified", count: enquiries.filter((e) => !e.topic).length }]
        .filter((r, i, all) => r.count > 0 || i < all.length - 1)
        .sort((a, b) => b.count - a.count),
    };
  }, [enquiries]);

  const checklist = launchChecklist();
  const required = checklist.filter((c) => !c.optional);
  const done = required.filter((c) => c.done).length;

  return (
    <>
      <div className="space-y-3">
        {stats.undelivered > 0 && (
          <Notice tone="error" icon={MailWarning} to="/admin/enquiries?status=new">
            <strong>{stats.undelivered} new {stats.undelivered === 1 ? "enquiry was" : "enquiries were"} not emailed to you.</strong>{" "}
            They are safe here: open the inbox to reply.
          </Notice>
        )}
        {dryRun && (
          <Notice tone="warn" icon={TriangleAlert} to="/admin/system">
            <strong>Dry run is on.</strong> Enquiries are saved here but not emailed. Turn off CONTACT_DRY_RUN before launch.
          </Notice>
        )}
        {brevoReady === false && !dryRun && (
          <Notice tone="warn" icon={TriangleAlert} to="/admin/system">
            <strong>Email delivery is not set up.</strong> Enquiries are saved here only. See System to connect Brevo.
          </Notice>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile accent icon={Sparkles} label="Awaiting reply" value={stats.newCount}
          detail={stats.inProgress ? `${stats.inProgress} more in progress` : "New enquiries not yet handled"} />
        <StatTile icon={CalendarDays} label="Last 30 days" value={stats.last30}
          detail={stats.delta === 0 ? "Same as the 30 days before" : `${stats.delta > 0 ? "+" : "−"}${Math.abs(stats.delta)} on the 30 days before`} />
        <StatTile icon={Inbox} label="All enquiries" value={stats.total}
          detail={stats.first ? `Since ${new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date(stats.first))}` : "None yet"} />
        <StatTile icon={CheckCheck} label="Reply rate" value={stats.replyRate === null ? "–" : `${stats.replyRate}%`}
          detail={`${stats.replied} marked replied · archived excluded`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel className="xl:col-span-2" title="Enquiries per week" description="Last 12 weeks, by date received">
          <WeeklyBarChart data={stats.weeks} label="Enquiries per week, last 12 weeks" />
        </Panel>
        <Panel title="What people ask for" description="Topic chosen on the contact form">
          {stats.total ? <BreakdownBars rows={stats.topics} total={stats.total} /> : (
            <p className="text-sm text-ink-500">Topics appear once enquiries arrive.</p>
          )}
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel
          className="xl:col-span-2"
          title="Latest enquiries"
          action={<Link to="/admin/enquiries" className="inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-aura-700 hover:text-aura-900">View all <ArrowRight aria-hidden className="size-3.5" /></Link>}
          bodyClassName="p-0 md:p-0"
        >
          {enquiries.length === 0 ? (
            <EmptyState icon={Inbox} title="No enquiries yet">
              When someone sends the contact form, it appears here.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-line">
              {enquiries.slice(0, 6).map((e) => (
                <li key={e.id}>
                  <Link to={`/admin/enquiries?id=${e.id}`} className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-aura-50/60 md:px-6">
                    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-aura-100 text-xs font-bold text-aura-800">{initials(e.name)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={cn("truncate text-sm text-ink-900", e.status === "new" ? "font-bold" : "font-semibold")}>{e.name}</span>
                        <span className="truncate text-sm text-ink-500">· {e.company}</span>
                      </span>
                      <span className="block truncate text-[0.8125rem] text-ink-500">{topicLabel(e.topic)} — {e.message}</span>
                    </span>
                    <span className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                      <StatusBadge status={e.status} />
                      <span className="text-xs text-ink-500">{timeAgo(e.createdAt)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Launch readiness"
          description={`${done} of ${required.length} essentials in place`}
          action={<Link to="/admin/content" className="inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-aura-700 hover:text-aura-900">Details <ArrowRight aria-hidden className="size-3.5" /></Link>}
        >
          <div aria-hidden className="mb-5 h-1.5 rounded-full bg-ivory-200">
            <div className="h-full rounded-full bg-gold-500" style={{ width: `${(done / required.length) * 100}%` }} />
          </div>
          <ul className="space-y-2.5">
            {required.map((c) => (
              <li key={c.id} className="flex items-center gap-2.5 text-[0.8125rem]">
                {c.done
                  ? <CircleCheck aria-hidden className="size-4 shrink-0 text-success" />
                  : <Circle aria-hidden className="size-4 shrink-0 text-ink-300" />}
                <span className={c.done ? "text-ink-500" : "font-medium text-ink-900"}>{c.label}</span>
                <span className="sr-only">{c.done ? "(done)" : "(to do)"}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}

function Notice({ tone, icon: Icon, to, children }: { tone: "warn" | "error"; icon: typeof Inbox; to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className={cn(
        "group flex items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors",
        tone === "error" ? "border-error/25 bg-error/5 text-error hover:bg-error/10" : "border-gold-300 bg-gold-200/50 text-gold-700 hover:bg-gold-200",
      )}
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      <span className="flex-1">{children}</span>
      <ArrowRight aria-hidden className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

