import type { Route } from "./+types/about";
import { site } from "~/config/site";
import { pageMeta } from "~/lib/seo";
import {
  aboutMission, aboutPrinciples, foundedYear, aboutStory, capabilityGroups, founderBio, founderExpertise,
} from "~/content/about";
import { CtaBand } from "~/components/cta/CtaBand";
import { SocialLinks } from "~/components/layout/SocialLinks";
import { Badge } from "~/components/ui/Badge";
import { Button } from "~/components/ui/Button";
import { MediaFrame } from "~/components/ui/MediaFrame";
import { PageHeader } from "~/components/ui/PageHeader";
import { Reveal } from "~/components/ui/Reveal";
import { Section } from "~/components/ui/Section";
import { SectionHeading } from "~/components/ui/SectionHeading";
import { Eyebrow } from "~/components/ui/Eyebrow";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: "About Us",
    path: "/about",
    description: `About ${site.name}: ${aboutMission.split(". ")[0]}.`,
  });

/**
 * ABOUT
 *  1. Page header: who we are
 *  2. Our story + mission
 *  3. Founder profile
 *  4. Principles (numbered cards)
 *  5. Capabilities & tools
 *  6. CTA band
 */
export default function About() {
  const { founder } = site;
  const linkedin = site.social.linkedin;

  return (
    <>
      <PageHeader
        eyebrow="About Purple Aura"
        title="A digital solutions partner focused on business outcomes."
        intro={site.description}
      />

      {/* Our story */}
      <Section tone="white" aria-labelledby="story-title">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-5">
            <Eyebrow>Our story</Eyebrow>
            <h2 id="story-title" className="sr-only">Our story</h2>
            <blockquote className="mt-6 border-l-2 border-gold-400 pl-6 font-display text-display-3 text-aura-800 italic">
              “{aboutStory.pullQuote}”
            </blockquote>
            <p className="mt-8 flex items-center gap-3 pl-6 text-sm text-ink-500">
              <span className="font-display text-display-4 text-gold-500 tabular-nums">{foundedYear}</span>
              <span>Purple Aura founded</span>
            </p>
          </Reveal>
          <Reveal delay={90} className="space-y-6 text-lead text-ink-500 lg:col-span-6 lg:col-start-7 lg:pt-12">
            {aboutStory.paragraphs.map((p) => <p key={p}>{p}</p>)}
            <div className="rounded-lg border border-line bg-ivory-100 p-6 md:p-7">
              <p className="text-eyebrow font-semibold uppercase text-gold-700">Our mission</p>
              <p className="mt-3 text-base text-ink-700">{aboutMission}</p>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* Founder profile */}
      <Section tone="ivory" aria-labelledby="founder-title">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-10">
          <Reveal className="relative mr-4 max-w-sm sm:mx-auto sm:w-full lg:col-span-4 lg:mr-0 lg:max-w-none">
            <div aria-hidden className="absolute inset-0 translate-x-4 translate-y-4 rounded-lg border border-gold-400" />
            <MediaFrame
              image={founder.photo}
              ratio="3/4"
              sizes="(min-width: 1024px) 26vw, (min-width: 640px) 24rem, calc(100vw - 3.5rem)"
              placeholderLabel="Founder photograph"
              className="relative shadow-lift"
            />
          </Reveal>
          <Reveal delay={90} className="lg:col-span-7 lg:col-start-6">
            <Eyebrow>{founder.role || "The founder"}</Eyebrow>
            <h2 id="founder-title" className="mt-5 text-display-2 text-ink-900">
              {founder.name || "The person behind Purple Aura."}
            </h2>
            <div className="mt-6 space-y-5 text-ink-500">
              {founderBio.map((p) => <p key={p}>{p}</p>)}
            </div>
            <h3 className="mt-9 text-eyebrow font-semibold uppercase text-gold-700">Areas of expertise</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {founderExpertise.map((e) => <li key={e}><Badge>{e}</Badge></li>)}
            </ul>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              {linkedin && (
                <Button href={linkedin} variant="secondary" arrow>
                  Connect on LinkedIn
                </Button>
              )}
              <SocialLinks />
            </div>
          </Reveal>
        </div>
      </Section>

      {/* Principles */}
      <Section tone="lavender" aria-labelledby="principles-title">
        <SectionHeading
          eyebrow="How we work"
          title={<span id="principles-title">The principles behind every project.</span>}
        />
        <ol className="mt-14 grid gap-6 md:grid-cols-2">
          {aboutPrinciples.map((p, i) => (
            <li key={p.title}>
              <Reveal delay={i * 70} className="h-full rounded-lg border border-line bg-ivory-50 p-7 shadow-soft md:p-9">
                <span className="font-display text-display-3 text-gold-500 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-5 text-display-4 text-ink-900">{p.title}</h3>
                <p className="mt-3 text-ink-500">{p.description}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </Section>

      {/* Capabilities & tools */}
      <Section tone="white" aria-labelledby="tools-title">
        <SectionHeading
          eyebrow="Capabilities & tools"
          title={<span id="tools-title">The technology we work with.</span>}
        />
        <div className="mt-14 grid gap-x-10 gap-y-10 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {capabilityGroups.map((g, i) => (
            <Reveal key={g.name} delay={i * 70}>
              <h3 className="font-display text-xl text-aura-800">{g.name}</h3>
              <ul className="mt-5 flex flex-wrap gap-2">
                {g.items.map((t) => <li key={t}><Badge tone="outline">{t}</Badge></li>)}
              </ul>
            </Reveal>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
