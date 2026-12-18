import type { Route } from "./+types/work";
import { getAllProjects } from "~/content/projects";
import { pageMeta } from "~/lib/seo";
import { CtaBand } from "~/components/cta/CtaBand";
import { ProjectGrid } from "~/components/portfolio/ProjectGrid";
import { PageHeader } from "~/components/ui/PageHeader";
import { Section } from "~/components/ui/Section";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: "Our Work",
    path: "/work",
    description:
      "Selected Purple Aura projects: business website design and development, e-commerce websites, SEO, and blog technical SEO and website optimisation.",
  });

/**
 * OUR WORK — structure
 *  1. Page header
 *  2. Category filters + project grid → /work/:slug project pages
 *  3. CTA band
 */
export default function Work() {
  const projects = getAllProjects();
  return (
    <>
      <PageHeader
        eyebrow="Our work"
        title={
          <>
            Digital Solutions <em className="text-aura-700">Built With Purpose.</em>
          </>
        }
        intro="Explore selected projects where we’ve helped businesses establish their digital presence, develop online platforms and improve website performance."
      />
      <Section tone="white" spacing="lg" aria-label="Projects">
        <ProjectGrid projects={projects} filterable />
      </Section>
      <CtaBand
        eyebrow="Start a project"
        title="Have a project in mind?"
        body="Tell us what you need, whether that’s a new website, an online store or a technical review of an existing site."
      />
    </>
  );
}
