import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { categoryByKey } from "~/content/projects";
import type { Project } from "~/types/content";
import { Button } from "~/components/ui/Button";
import { Reveal } from "~/components/ui/Reveal";

/**
 * Building blocks for /work/:slug. Each block hides itself when its data is
 * absent, so a project page can launch with only the facts that exist.
 */

/** Key facts: category, sector, year, technology, live website. */
export function ProjectFacts({ project }: { project: Project }) {
  const rows: [string, ReactNode][] = [["Category", categoryByKey[project.category].name]];
  if (project.client) rows.push(["Client", project.client]);
  if (project.industry) rows.push(["Sector", project.industry]);
  if (project.year) rows.push(["Year", project.year]);
  if (project.stack?.length) rows.push(["Technology", project.stack.join(", ")]);

  return (
    <aside aria-label="Project facts" className="rounded-lg border border-line bg-ivory-50 p-7">
      <dl className="space-y-5 text-sm">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-eyebrow font-semibold uppercase text-gold-700">{label}</dt>
            <dd className="mt-1.5 text-ink-900">{value}</dd>
          </div>
        ))}
      </dl>
      {project.liveUrl && (
        <Button href={project.liveUrl} variant="primary" className="mt-7 w-full" arrow>
          Visit live website
        </Button>
      )}
    </aside>
  );
}

/** A titled block in the project narrative column. */
export function ProjectBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Reveal as="section" className="grid gap-4 md:grid-cols-12 md:gap-10">
      <h2 className="text-display-4 md:col-span-4">{title}</h2>
      <div className="md:col-span-8">{children}</div>
    </Reveal>
  );
}

/** Bulleted list with gold check marks. */
export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3.5">
      {items.map((item) => (
        <li key={item} className="flex gap-3.5 text-lg leading-relaxed text-ink-700">
          <Check aria-hidden className="mt-1.5 size-4 shrink-0 text-gold-500" strokeWidth={2.25} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Services delivered, as a two-column list of tiles. */
export function DeliverablesList({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item, i) => (
        <li key={item} className="flex items-baseline gap-3 rounded-md border border-line bg-white px-4 py-3.5 text-[0.9375rem] text-ink-900">
          <span aria-hidden className="font-display text-sm text-gold-700 tabular-nums">
            {String(i + 1).padStart(2, "0")}
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Previous / next project navigation at the foot of a project page. */
export function ProjectPager({ previous, next }: { previous?: Project; next?: Project }) {
  if (!previous && !next) return null;
  return (
    <nav aria-label="More projects" className="grid gap-8 border-t border-line pt-10 sm:grid-cols-2">
      {previous ? (
        <Link to={`/work/${previous.slug}`} className="group">
          <span className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-ink-500">
            <ArrowLeft aria-hidden className="size-3.5" /> Previous project
          </span>
          <span className="mt-2 block font-display text-display-4 group-hover:text-aura-700">{previous.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link to={`/work/${next.slug}`} className="group sm:text-right">
          <span className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-ink-500 sm:justify-end">
            Next project <ArrowRight aria-hidden className="size-3.5" />
          </span>
          <span className="mt-2 block font-display text-display-4 group-hover:text-aura-700">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
