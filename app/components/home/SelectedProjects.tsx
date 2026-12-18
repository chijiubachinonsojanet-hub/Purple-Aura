import { getFeaturedProjects } from "~/content/projects";
import { cn } from "~/lib/cn";
import { ProjectCard, ProjectCardPlaceholder } from "~/components/portfolio/ProjectCard";
import { Button } from "~/components/ui/Button";
import { Reveal } from "~/components/ui/Reveal";
import { Section } from "~/components/ui/Section";
import { SectionHeading } from "~/components/ui/SectionHeading";

/** Minimum number of cards; placeholders fill any gap until projects exist. */
const MIN_SLOTS = 6;

/**
 * Portfolio preview: every project marked `featured` in content/projects.ts.
 * When the count would leave a single card alone on the last row, that card
 * spans the full row in a horizontal "wide" layout instead.
 */
export function SelectedProjects() {
  const projects = getFeaturedProjects();
  const placeholders = Math.max(0, MIN_SLOTS - projects.length);
  const total = projects.length + placeholders;
  const lastIsWide = total % 3 === 1; // desktop: 3 columns

  return (
    <Section tone="white" spacing="lg" aria-labelledby="work-title">
      <Reveal>
        <SectionHeading
          eyebrow="Selected work"
          title={
            <span id="work-title">
              Our Work. <em className="text-aura-700">Built to Solve Real Problems.</em>
            </span>
          }
          intro="Business websites, e-commerce and technical SEO, delivered for real businesses."
        />
      </Reveal>

      <ul className="mt-16 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, i) => {
          const wide = lastIsWide && placeholders === 0 && i === projects.length - 1;
          return (
            <li
              key={project.slug}
              className={cn(
                wide && "md:col-span-2 lg:col-span-3 lg:mt-4 lg:border-t lg:border-line lg:pt-14",
                // Tablet (2 columns): stretch an odd last card across the row
                !wide && total % 2 === 1 && i === total - 1 && "md:col-span-2",
              )}
            >
              <Reveal delay={wide ? 0 : (i % 3) * 90} className="h-full">
                <ProjectCard project={project} variant={wide ? "wide" : "standard"} />
              </Reveal>
            </li>
          );
        })}
        {Array.from({ length: placeholders }, (_, i) => (
          <li key={`placeholder-${i}`}>
            <Reveal delay={((projects.length + i) % 3) * 90} className="h-full">
              <ProjectCardPlaceholder slot={projects.length + i + 1} />
            </Reveal>
          </li>
        ))}
      </ul>

      <div className="mt-16 flex justify-center">
        <Button href="/work" size="lg" variant="secondary" arrow>
          View All Projects
        </Button>
      </div>
    </Section>
  );
}
