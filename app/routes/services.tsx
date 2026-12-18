import type { Route } from "./+types/services";
import { primaryCta } from "~/config/site";
import { rateCard, services } from "~/content/services";
import { pageMeta } from "~/lib/seo";
import { CtaBand } from "~/components/cta/CtaBand";
import { RateCardItemCard } from "~/components/services/RateCardItemCard";
import { Button } from "~/components/ui/Button";
import { PageHeader } from "~/components/ui/PageHeader";
import { PlannedSection } from "~/components/ui/PlannedSection";
import { Reveal } from "~/components/ui/Reveal";
import { Section } from "~/components/ui/Section";
import { SectionHeading } from "~/components/ui/SectionHeading";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: "Services & Rate Card",
    path: "/services",
    description:
      "Website development, custom software, AI-powered products, technical optimisation and business automation, with clear pricing.",
  });

/**
 * SERVICES & RATE CARD — structure
 *  1. Page header + anchor index of services
 *  2. One detailed block per service (anchor: #<service-key>)
 *  3. Rate card (#rates), grouped by service
 *  4. Engagement & payment terms        (planned)
 *  5. FAQ                               (planned)
 *  6. CTA band
 */
export default function Services() {
  return (
    <>
      <PageHeader
        eyebrow="Services & rate card"
        title="Clear services. Transparent pricing."
        intro="Everything we offer, what each service includes and what it costs."
        actions={
          <>
            <Button href="#rates" size="lg">View the rate card</Button>
            <Button href={primaryCta.to} size="lg" variant="secondary">
              {primaryCta.label}
            </Button>
          </>
        }
      />

      {/* 2 — Service detail blocks */}
      <Section tone="white" spacing="lg">
        <div className="divide-y divide-line border-y border-line">
          {services.map((service, i) => (
            <Reveal key={service.key}>
              <article id={service.key} className="grid gap-6 py-14 md:grid-cols-12 md:gap-10">
                <p className="font-display text-display-4 text-gold-700 tabular-nums md:col-span-1">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <div className="md:col-span-5">
                  <h2 className="text-display-3">{service.name}</h2>
                  <p className="mt-4 text-lead text-ink-500">{service.summary}</p>
                </div>
                <div className="md:col-span-5 md:col-start-8">
                  {service.deliverables.length > 0 ? (
                    <ul className="space-y-3 text-ink-700">
                      {service.deliverables.map((d) => (
                        <li key={d} className="flex gap-3">
                          <span aria-hidden className="mt-3 h-px w-4 shrink-0 bg-gold-500" />
                          {d}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-md border border-dashed border-aura-300 bg-aura-50/60 p-5 text-sm text-aura-700">
                      Planned: deliverables, typical use cases and the problems this service solves.
                    </p>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 3 — Rate card */}
      <Section id="rates" spacing="lg">
        <SectionHeading
          eyebrow="Rate card"
          title="Pricing."
          intro="What each engagement costs and what it includes."
        />
        {rateCard.length > 0 ? (
          <div className="mt-16 space-y-20">
            {services
              .filter((s) => rateCard.some((r) => r.service === s.key))
              .map((s) => (
                <div key={s.key}>
                  <h3 className="border-b border-line pb-4 font-sans text-eyebrow font-semibold uppercase text-gold-700">
                    {s.name}
                  </h3>
                  <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {rateCard
                      .filter((r) => r.service === s.key)
                      .map((item) => (
                        <li key={item.id}>
                          <RateCardItemCard item={item} />
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
          </div>
        ) : (
          <div className="-mx-5 mt-10 sm:-mx-8 lg:-mx-10">
            <PlannedSection
              name="Rate card"
              purpose="Packages and rates grouped by service, each showing price, basis (fixed / from / hourly / monthly), inclusions and typical timeline. Up to one package per service can be highlighted."
              components={["RateCardItemCard", "formatPrice", "content/services.ts → rateCard"]}
              needs={["Packages per service", "Prices, currency and pricing basis", "Inclusions and typical timelines"]}
            />
          </div>
        )}
      </Section>

      <div className="py-10">
        <PlannedSection
          name="Engagement & payment terms"
          purpose="How projects are scoped, quoted and paid for (deposit, milestones, retainers), plus what is excluded from prices."
          components={["Section tone=lavender", "Card"]}
          needs={["Payment terms", "Deposit / milestone structure", "Currencies accepted"]}
        />
        <PlannedSection
          name="Frequently asked questions"
          purpose="Accessible accordion answering common pricing and process questions."
          components={["Accordion (to build, native <details>)"]}
          needs={["The questions prospective clients actually ask"]}
        />
      </div>

      <CtaBand
        title="Not sure which service fits?"
        body="Book a discovery call to talk through your requirements and the options available."
      />
    </>
  );
}
