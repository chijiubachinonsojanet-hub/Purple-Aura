import { useMemo } from "react";
import { Link } from "react-router";
import { ArrowRight, ArrowUpRight, Circle, CircleCheck, ExternalLink, Pencil, Star } from "lucide-react";
import { launchChecklist, type ChecklistItem } from "~/components/admin/checklist";
import { effectiveContent, useContentEditor } from "~/components/admin/content-editor";
import { Panel, Pill } from "~/components/admin/ui";
import { primaryNav } from "~/config/site";
import { categoryByKey } from "~/content/projects";
import { formatPrice } from "~/lib/format";

const SECTION_PATH: Record<ChecklistItem["section"], string> = {
  "Site details": "/admin/content/site",
  Services: "/admin/content/services",
  Pricing: "/admin/content/pricing",
  Projects: "/admin/content/projects",
};

const editLink = (to: string, label = "Edit") => (
  <Link to={to} className="inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-aura-700 hover:text-aura-900">
    <Pencil aria-hidden className="size-3.5" /> {label}
  </Link>
);

/** What the live website shows right now (published content). */
export default function ContentOverview() {
  const { state } = useContentEditor();
  const live = useMemo(() => effectiveContent(state.published.overrides), [state.published.overrides]);
  const checklist = launchChecklist(live);
  const projects = [...live.projects].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  const required = checklist.filter((c) => !c.optional);
  const done = required.filter((c) => c.done).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <Panel title="Launch checklist" description={`${done} of ${required.length} essentials complete on the live site`} bodyClassName="p-0 md:p-0">
          <div aria-hidden className="h-1 bg-ivory-200">
            <div className="h-full bg-gold-500" style={{ width: `${(done / required.length) * 100}%` }} />
          </div>
          <ul className="divide-y divide-line">
            {checklist.map((c) => (
              <li key={c.id} className="flex items-start gap-3 px-5 py-3.5 md:px-6">
                {c.done
                  ? <CircleCheck aria-hidden className="mt-0.5 size-[1.125rem] shrink-0 text-success" />
                  : <Circle aria-hidden className="mt-0.5 size-[1.125rem] shrink-0 text-ink-300" />}
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink-900">
                    {c.label}
                    {c.optional && <Pill>Optional</Pill>}
                    {!c.done && !c.optional && <Pill tone="warn">To do</Pill>}
                    {c.done && <span className="sr-only">(done)</span>}
                  </p>
                  <p className="mt-0.5 truncate text-[0.8125rem] text-ink-500">{c.detail}</p>
                </div>
                <Link to={SECTION_PATH[c.section]} className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-aura-700 hover:bg-aura-50 hover:text-aura-900">
                  {c.done ? "Edit" : "Add"}<span className="sr-only"> {c.label.toLowerCase()}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Pages" description="Live pages on the public site">
          <ul className="space-y-1">
            {primaryNav.map((p) => (
              <li key={p.to}>
                <a href={p.to} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between rounded-md px-3 py-2 text-sm text-ink-700 hover:bg-aura-50 hover:text-aura-800">
                  <span className="font-medium">{p.label}</span>
                  <span className="flex items-center gap-2 text-xs text-ink-500 group-hover:text-aura-700">
                    {p.to}
                    <ArrowUpRight aria-hidden className="size-3.5" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-line pt-5 text-center">
            {([["Projects", live.projects.length], ["Services", live.services.length], ["Packages", live.rateCard.length]] as const).map(([label, n]) => (
              <div key={label} className="rounded-md bg-ivory-100 px-2 py-3">
                <p className="font-display text-2xl leading-none text-ink-900 tabular-nums">{n}</p>
                <p className="mt-1.5 text-[0.6875rem] font-semibold tracking-wide text-ink-500 uppercase">{label}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Pricing" description="Packages on the Services page" action={editLink("/admin/content/pricing")} bodyClassName="p-0 md:p-0">
        <ul className="divide-y divide-line">
          {live.rateCard.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm md:px-6">
              <span className="min-w-0">
                <span className="font-semibold text-ink-900">{r.name}</span>
                <span className="ml-2 text-xs text-ink-500">{live.services.find((s) => s.key === r.service)?.name}</span>
              </span>
              <span className="shrink-0 font-semibold text-aura-800 tabular-nums">{formatPrice(r.price)}</span>
            </li>
          ))}
          {live.rateCard.length === 0 && <li className="px-6 py-4 text-sm text-ink-500">No packages. Services show their pricing label instead.</li>}
        </ul>
      </Panel>

      <Panel title="Portfolio" description={`${projects.length} projects · ${projects.filter((p) => p.featured).length} featured on the home page`} action={editLink("/admin/content/projects")}>
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <li key={p.slug} className="group overflow-hidden rounded-lg border border-line bg-ivory-50 transition-shadow hover:shadow-soft">
              <div className="relative aspect-video overflow-hidden bg-ivory-200">
                <img src={p.cover.src} srcSet={p.cover.srcSet} sizes="(min-width: 1280px) 24rem, (min-width: 640px) 45vw, 90vw"
                  alt="" loading="lazy" className="size-full object-cover object-top transition-transform duration-700 ease-aura group-hover:scale-[1.03]" />
                {p.featured && (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-aura-950/80 px-2.5 py-1 text-[0.6875rem] font-semibold text-gold-200 backdrop-blur">
                    <Star aria-hidden className="size-3 fill-current" /> Featured
                  </span>
                )}
              </div>
              <div className="p-4">
                <p className="text-xs font-semibold text-gold-700">{categoryByKey[p.category]?.label}{p.year ? ` · ${p.year}` : ""}</p>
                <h3 className="mt-1 font-display text-lg leading-snug">{p.title}</h3>
                <p className="mt-1 line-clamp-2 text-[0.8125rem] text-ink-500">{p.summary}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] font-semibold">
                  <Link to={`/admin/content/projects#${p.slug}`} className="inline-flex items-center gap-1 text-aura-700 hover:text-aura-900">
                    <Pencil aria-hidden className="size-3.5" /> Edit
                  </Link>
                  <a href={`/work/${p.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ink-500 hover:text-aura-800">
                    View <ArrowUpRight aria-hidden className="size-3.5" />
                  </a>
                  {p.liveUrl && (
                    <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ink-500 hover:text-aura-800">
                      Live site <ExternalLink aria-hidden className="size-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <p className="flex items-center gap-2 text-xs text-ink-500">
        <ArrowRight aria-hidden className="size-3.5" />
        Page layouts, images and longer page copy (home, about) are still changed in the code.
      </p>
    </div>
  );
}
