import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { PROJECT_CATEGORIES, categoryByKey } from "~/content/projects";
import { cn } from "~/lib/cn";
import type { Project, ProjectCategoryKey } from "~/types/content";
import { ProjectCard } from "./ProjectCard";

interface ProjectGridProps {
  projects: Project[];
  /** Show category filters (All Projects + one per category). */
  filterable?: boolean;
}

type Filter = ProjectCategoryKey | "all";

const isCategory = (value: string | null): value is ProjectCategoryKey =>
  value !== null && value in categoryByKey;

/**
 * Portfolio grid with category filters.
 *
 * The active filter lives in the URL (?category=ecommerce) so filtered views
 * can be shared and survive reloads. It is read only after hydration: the
 * prerendered HTML always shows every project, so there is no mismatch.
 */
export function ProjectGrid({ projects, filterable = false }: ProjectGridProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const param = hydrated ? searchParams.get("category") : null;
  const active: Filter = isCategory(param) ? param : "all";
  const visible = active === "all" ? projects : projects.filter((p) => p.category === active);

  const filters: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: "All Projects", count: projects.length },
    ...PROJECT_CATEGORIES.map((c) => ({
      key: c.key,
      label: c.label,
      count: projects.filter((p) => p.category === c.key).length,
    })),
  ];

  const select = (key: Filter) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (key === "all") next.delete("category");
        else next.set("category", key);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );

  if (projects.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-aura-200 bg-ivory-50 px-8 py-16 text-center">
        <p className="font-display text-display-4 text-aura-800">Case studies are being prepared.</p>
        <p className="mx-auto mt-3 max-w-md text-ink-500">
          Our completed projects will be published here shortly.
        </p>
      </div>
    );
  }

  const summary =
    active === "all"
      ? `Showing all ${visible.length} projects`
      : `Showing ${visible.length} ${visible.length === 1 ? "project" : "projects"} in ${categoryByKey[active].label}`;

  return (
    <div>
      {filterable && (
        <div className="mb-14 flex flex-col gap-5 border-b border-line pb-8 md:flex-row md:items-center md:justify-between">
          <div
            role="group"
            aria-label="Filter projects by category"
            className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          >
            {filters.map((f) => {
              const pressed = active === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => select(f.key)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-full border px-4.5 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aura-600",
                    pressed
                      ? "border-aura-800 bg-aura-800 text-ivory-50"
                      : "border-line bg-white text-ink-700 hover:border-aura-300 hover:text-aura-700",
                  )}
                >
                  {f.label}
                  <span
                    aria-hidden
                    className={cn(
                      "min-w-5 rounded-full px-1.5 text-center text-xs tabular-nums",
                      pressed ? "bg-aura-600 text-ivory-50" : "bg-aura-50 text-aura-700",
                    )}
                  >
                    {f.count}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-sm text-ink-500" aria-live="polite">{summary}</p>
        </div>
      )}

      <ul key={active} className="grid gap-x-10 gap-y-16 md:grid-cols-2">
        {visible.map((project, i) => (
          <li key={project.slug} className="animate-fade-in" style={{ animationDelay: `${(i % 2) * 70}ms`, animationFillMode: "both" }}>
            <ProjectCard
              project={project}
              size="lg"
              headingLevel={2}
              priority={i < 2}
              sizes="(min-width: 1280px) 588px, (min-width: 768px) 50vw, 100vw"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
