import type { Route } from "./+types/about";
import { site } from "~/config/site";
import { pageMeta } from "~/lib/seo";
import { CtaBand } from "~/components/cta/CtaBand";
import { PageHeader } from "~/components/ui/PageHeader";
import { PlannedSection } from "~/components/ui/PlannedSection";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: "About Us",
    path: "/about",
    description: `About ${site.name}: ${site.description}`,
  });

/**
 * ABOUT — structure
 *  1. Page header: who we are
 *  2. Our story                       (planned)
 *  3. Founder profile                 (planned)
 *  4. Mission, approach & principles  (planned)
 *  5. Capabilities & tools            (planned)
 *  6. CTA band
 */
export default function About() {
  return (
    <>
      <PageHeader
        eyebrow="About Purple Aura"
        title="A digital solutions partner focused on business outcomes."
        intro={site.description}
      />

      <div className="py-10">
        <PlannedSection
          name="Our story"
          purpose="Why Purple Aura exists and the problems it set out to solve, in a two-column editorial layout (large serif pull-quote beside body copy)."
          components={["Section", "SectionHeading", "Container size=prose"]}
          needs={["Origin story and founding year", "Your mission in your own words"]}
        />
        <PlannedSection
          name="Founder profile"
          purpose="Portrait, name, role, short biography, areas of expertise and professional links."
          components={["MediaFrame ratio=3/4", "Badge", "Button"]}
          needs={["Professional founder photograph", "Name, title, biography", "LinkedIn URL"]}
        />
        <PlannedSection
          name="Mission, approach & principles"
          purpose="Three or four working principles shown as numbered cards."
          components={["Section tone=lavender", "Card", "SectionHeading"]}
          needs={["The principles you actually work by"]}
        />
        <PlannedSection
          name="Capabilities & tools"
          purpose="The technologies and platforms Purple Aura works with, grouped by discipline."
          components={["Section", "Badge tone=outline"]}
          needs={["Technology stack and platforms you are comfortable committing to"]}
        />
      </div>

      <CtaBand />
    </>
  );
}
