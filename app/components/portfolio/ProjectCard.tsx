import { Link } from "react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { categoryByKey } from "~/content/projects";
import { cn } from "~/lib/cn";
import type { Project } from "~/types/content";
import { MediaFrame } from "~/components/ui/MediaFrame";
import { screenshotRatio } from "./ExpandableScreenshot";

interface ProjectCardProps {
  project: Project;
  /**
   * "standard": image above text (grid cells).
   * "wide": image beside text, for a card spanning a full row.
   */
  variant?: "standard" | "wide";
  /** Larger title, for two-column layouts. */
  size?: "md" | "lg";
  priority?: boolean;
  /** `sizes` hint for the cover image. */
  sizes?: string;
  /** Heading level: 3 under a section heading (Home), 2 on /work. */
  headingLevel?: 2 | 3;
}

/** Services delivered shown on a card before "+ n more". */
const MAX_DELIVERABLES = 3;

/**
 * Portfolio card: screenshot, category, title, description and services
 * delivered. The whole card opens the project page; "View Project" (only
 * when a live URL exists) opens the live site in a new tab.
 */
export function ProjectCard({
  project,
  variant = "standard",
  size = "md",
  priority,
  sizes,
  headingLevel = 3,
}: ProjectCardProps) {
  const wide = variant === "wide";
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const shown = project.deliverables.slice(0, MAX_DELIVERABLES);
  const more = project.deliverables.length - shown.length;
  const wideImage = screenshotRatio(project.cover) === "21/9";

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col",
        wide && "md:grid md:grid-cols-12 md:items-center md:gap-10",
      )}
    >
      <MediaFrame
        image={project.cover}
        ratio={wide ? "21/9" : "16/9"}
        fit={wideImage && !wide ? "contain" : "cover"}
        browser
        zoomOnHover
        priority={priority}
        sizes={sizes ?? (wide ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw")}
        placeholderLabel="Project screenshot"
        className={cn(
          "transition-shadow duration-500 ease-aura group-hover:shadow-lift",
          wide && "md:col-span-7",
        )}
      />
      <div className={cn("mt-6 flex flex-1 flex-col", wide && "md:col-span-5 md:mt-0")}>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-700">
          {categoryByKey[project.category].name}
        </p>
        <Heading className={cn("mt-2", wide || size === "lg" ? "text-display-3" : "text-display-4")}>
          {/* Stretched link: the whole card opens the project page */}
          <Link
            to={`/work/${project.slug}`}
            className="transition-colors duration-300 group-hover:text-aura-700 after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-aura-600"
          >
            {project.title}
          </Link>
        </Heading>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-500">{project.summary}</p>

        <div className="mt-5 border-t border-line pt-4">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-ink-500">
            Services delivered
          </p>
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {shown.map((d) => (
              <li key={d} className="rounded-full bg-aura-50 px-2.5 py-1 text-xs font-medium text-aura-800">
                {d}
              </li>
            ))}
            {more > 0 && (
              <li className="rounded-full px-1.5 py-1 text-xs font-medium text-ink-500">+ {more} more</li>
            )}
          </ul>
        </div>

        <div className={cn("flex flex-wrap items-center justify-between gap-4 pt-6", !wide && "mt-auto")}>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-aura-700">
            Project details
            <ArrowRight aria-hidden className="size-3.5 transition-transform duration-300 ease-aura group-hover:translate-x-0.5" />
          </span>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center gap-1.5 rounded-full border border-aura-200 px-4 py-2 text-sm font-semibold text-aura-800 transition-colors duration-300 hover:border-aura-700 hover:bg-aura-700 hover:text-ivory-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aura-600"
            >
              View Project
              <ArrowUpRight aria-hidden className="size-3.5" />
              <span className="sr-only">: {project.title} live website (opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/**
 * TEMPORARY slot for a project that has not been supplied yet.
 * Mirrors ProjectCard's layout so real projects drop in without layout shift.
 */
export function ProjectCardPlaceholder({ slot }: { slot: number }) {
  return (
    <article aria-label={`Project ${slot}: coming soon`} className="flex h-full flex-col">
      <MediaFrame browser ratio="16/9" placeholderLabel={`Project ${slot} screenshot`} />
      <div className="mt-6 flex flex-1 flex-col">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-300">Category</p>
        <h3 className="mt-2 text-display-4 text-ink-300">Project title</h3>
        <div aria-hidden className="mt-3 space-y-2">
          <span className="block h-2.5 w-full rounded-full bg-aura-100" />
          <span className="block h-2.5 w-4/5 rounded-full bg-aura-100" />
        </div>
        <div className="mt-auto flex items-center justify-between gap-4 pt-6 text-sm">
          <span className="font-medium text-ink-300">Case study coming soon</span>
        </div>
      </div>
    </article>
  );
}
