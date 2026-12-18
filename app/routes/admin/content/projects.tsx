import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { ChevronDown, ImageOff, RotateCcw, Star } from "lucide-react";
import {
  LinesInput, SelectInput, TextArea, TextInput, Toggle, useContentEditor, withProjects,
} from "~/components/admin/content-editor";
import { AdminButton, Pill } from "~/components/admin/ui";
import { defaultProjects, PROJECT_CATEGORIES } from "~/content/projects";
import { cn } from "~/lib/cn";
import type { Project, ProjectCategoryKey } from "~/types/content";

export default function EditProjects() {
  const { effective, update } = useContentEditor();
  const { hash } = useLocation();
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const slug = hash.slice(1);
    if (slug && effective.projects.some((p) => p.slug === slug)) {
      setOpen(slug);
      requestAnimationFrame(() => document.getElementById(slug)?.scrollIntoView({ block: "start" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash]);

  const list = [...effective.projects].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  const setProject = (slug: string, patch: Partial<Project>) =>
    update((o) => withProjects(o, effective.projects.map((p) => (p.slug === slug ? { ...p, ...patch } : p))));

  return (
    <div className="space-y-3">
      <p className="flex items-start gap-2 text-sm text-ink-500">
        <ImageOff aria-hidden className="mt-0.5 size-4 shrink-0" />
        Edit each project’s text and settings here. Adding a project or changing screenshots is done in the code, because images need processing first.
      </p>
      {list.map((p) => {
        const base = defaultProjects.find((d) => d.slug === p.slug)!;
        const isOpen = open === p.slug;
        const diff = <K extends keyof Project>(k: K) => JSON.stringify(p[k] ?? "") !== JSON.stringify(base[k] ?? "");
        const edited = (["title", "client", "summary", "year", "category", "industry", "overview", "deliverables", "objectives", "workCompleted", "stack", "liveUrl", "featured", "order"] as const).some(diff);
        return (
          <section key={p.slug} id={p.slug} className="scroll-mt-40 overflow-hidden rounded-lg border border-line bg-ivory-50 shadow-hairline">
            <h2>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : p.slug)}
                className="flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-ivory-100 md:px-5">
                <img src={p.cover.srcSet?.split(" ")[0] ?? p.cover.src} alt="" loading="lazy" className="h-12 w-20 shrink-0 rounded-md border border-line object-cover object-top" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-sans text-[0.9375rem] font-semibold text-ink-900">{p.title}</span>
                    {p.featured && <Star aria-label="Featured" className="size-3.5 shrink-0 fill-gold-400 text-gold-500" />}
                  </span>
                  <span className="block truncate text-[0.8125rem] text-ink-500">{p.summary}</span>
                </span>
                {edited && <Pill tone="warn">Edited</Pill>}
                <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-ink-500 transition-transform", isOpen && "rotate-180")} />
              </button>
            </h2>
            {isOpen && (
              <div className="grid gap-5 border-t border-line px-5 py-6 md:px-6">
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextInput label="Title" value={p.title} onChange={(v) => setProject(p.slug, { title: v })} changed={diff("title")} />
                  <TextInput label="Client" value={p.client ?? ""} onChange={(v) => setProject(p.slug, { client: v })}
                    hint="Leave empty if confidential." changed={diff("client")} />
                </div>
                <TextArea label="Summary" value={p.summary} onChange={(v) => setProject(p.slug, { summary: v })} rows={2} maxLength={400}
                  hint="One sentence. Shown on project cards and in search results." changed={diff("summary")} />
                <div className="grid gap-5 sm:grid-cols-3">
                  <SelectInput<ProjectCategoryKey> label="Category" value={p.category} onChange={(v) => setProject(p.slug, { category: v })}
                    options={PROJECT_CATEGORIES.map((c) => ({ value: c.key, label: c.label }))} changed={diff("category")} />
                  <TextInput label="Industry" value={p.industry ?? ""} onChange={(v) => setProject(p.slug, { industry: v })} changed={diff("industry")} />
                  <TextInput label="Year" type="number" value={p.year ? String(p.year) : ""}
                    onChange={(v) => setProject(p.slug, { year: v ? Number(v) : undefined })} changed={diff("year")} />
                </div>
                <TextArea label="Overview" value={p.overview ?? ""} onChange={(v) => setProject(p.slug, { overview: v })} rows={5} maxLength={2000} changed={diff("overview")} />
                <LinesInput label="Objectives" value={p.objectives ?? []} onChange={(v) => setProject(p.slug, { objectives: v })} rows={4} changed={diff("objectives")} />
                <LinesInput label="Work completed" value={p.workCompleted ?? []} onChange={(v) => setProject(p.slug, { workCompleted: v })} rows={5} changed={diff("workCompleted")} />
                <div className="grid gap-5 sm:grid-cols-2">
                  <LinesInput label="Services delivered" value={p.deliverables} onChange={(v) => setProject(p.slug, { deliverables: v })} rows={4} changed={diff("deliverables")} />
                  <LinesInput label="Technologies" value={p.stack ?? []} onChange={(v) => setProject(p.slug, { stack: v })} rows={4} changed={diff("stack")} />
                </div>
                <TextInput label="Live site" type="url" value={p.liveUrl ?? ""} placeholder="https://…"
                  onChange={(v) => setProject(p.slug, { liveUrl: v })} changed={diff("liveUrl")} />
                <div className="grid items-end gap-5 rounded-lg border border-line p-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
                  <Toggle label="Feature on the home page" checked={!!p.featured} onChange={(v) => setProject(p.slug, { featured: v })} />
                  <TextInput label="Display order" type="number" value={p.order === undefined ? "" : String(p.order)}
                    onChange={(v) => setProject(p.slug, { order: v === "" ? undefined : Number(v) })} hint="Lower shows first." changed={diff("order")} />
                </div>
                {edited && (
                  <div className="flex justify-end">
                    <AdminButton size="sm" variant="ghost" icon={RotateCcw}
                      onClick={() => update((o) => withProjects(o, effective.projects.map((x) => (x.slug === p.slug ? base : x))))}>
                      Reset this project to the code default
                    </AdminButton>
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
