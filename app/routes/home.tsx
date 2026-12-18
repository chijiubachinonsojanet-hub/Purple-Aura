import type { Route } from "./+types/home";
import { primaryCta, site } from "~/config/site";
import { organizationJsonLd, pageMeta } from "~/lib/seo";
import { CtaBand } from "~/components/cta/CtaBand";
import { FOUNDER_PHOTO_SIZES, HomeHero } from "~/components/home/HomeHero";
import { IntroSection } from "~/components/home/IntroSection";
import { OurProcess } from "~/components/home/OurProcess";
import { SelectedProjects } from "~/components/home/SelectedProjects";
import { ServicesOverview } from "~/components/home/ServicesOverview";
import { WhyPurpleAura } from "~/components/home/WhyPurpleAura";

/** Preload the hero portrait: it is the largest above-the-fold element (LCP). */
export const links: Route.LinksFunction = () => {
  const photo = site.founder.photo;
  if (!photo) return [];
  return [
    {
      rel: "preload",
      as: "image",
      href: photo.src,
      imageSrcSet: photo.srcSet,
      imageSizes: FOUNDER_PHOTO_SIZES,
      fetchPriority: "high",
    },
  ];
};

export const meta: Route.MetaFunction = () => [
  ...pageMeta({
    path: "/",
    description:
      "Purple Aura helps businesses and founders turn ideas into functional digital solutions: website development, custom applications, technical auditing and business automation.",
  }),
  organizationJsonLd(),
];

/**
 * HOME
 *  1. Hero              brand promise, routes to Services and Work, founder photo
 *  2. Introduction      "More Than Digital Presence. Solutions That Work."
 *  3. Services          five service cards → /services#<service>
 *  4. Selected work     six project slots → /work
 *  5. Why Purple Aura   five working principles
 *  6. Our process       six-stage timeline
 *  7. Call to action    "Let's Build Something That Works." → /contact
 */
export default function Home() {
  return (
    <>
      <HomeHero />
      <IntroSection />
      <ServicesOverview />
      <SelectedProjects />
      <WhyPurpleAura />
      <OurProcess />
      <CtaBand
        eyebrow="Start a project"
        title="Let’s Build Something That Works."
        body="Whether you need a professional website, a custom application, technical website auditing or smarter business workflows, Purple Aura can help you move from ideas to functional digital solutions."
        primary={primaryCta}
        secondary={
          site.contact.email ? { label: "Email us", href: `mailto:${site.contact.email}` } : undefined
        }
      />
    </>
  );
}
