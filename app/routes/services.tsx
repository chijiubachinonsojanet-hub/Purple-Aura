import { Check, Info } from "lucide-react";
import type { Route } from "./+types/services";
import { primaryCta } from "~/config/site";
import { processStages } from "~/content/approach";
import {
  projectTerms,
  rateCard,
  servicePriceSummary,
  services,
  servicesIntro,
} from "~/content/services";
import { cn } from "~/lib/cn";
import { formatPrice } from "~/lib/format";
import { pageMeta } from "~/lib/seo";
import type { Service } from "~/types/content";
import { CtaBand } from "~/components/cta/CtaBand";
import { ProcessTimeline } from "~/components/sections/ProcessTimeline";
import { RateCardItemCard } from "~/components/services/RateCardItemCard";
import { serviceIcons } from "~/components/services/serviceIcons";
import { Button } from "~/components/ui/Button";
import { Container } from "~/components/ui/Container";
import { Eyebrow } from "~/components/ui/Eyebrow";
import { PageHeader } from "~/components/ui/PageHeader";
import { Reveal } from "~/components/ui/Reveal";
import { Section } from "~/components/ui/Section";
import { SectionHeading } from "~/components/ui/SectionHeading";

// Built from the rate card, so search snippets follow price edits made in the admin.
const pricedPackages = rateCard
  .filter((r) => r.price)
  .slice(0, 4)
  .map((r) => `${r.name} ${formatPrice(r.price).replace(/^From /, "from ")}`);

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: "Services & Rate Card",
    path: "/services",
    description: pricedPackages.length
      ? `Purple Aura services and pricing: ${pricedPackages.join(", ")}, plus custom applications and business automation.`
      : "Purple Aura services: website development, custom applications, technical audits and business automation.",
  });

const contactHref = (service: Service) =>
  service.contactTopic ? `/contact?topic=${service.contactTopic}` : primaryCta.to;
const num = (i: number) => String(i + 1).padStart(2, "0");

/**
 * SERVICES & RATE CARD — structure
 *  1. Page header
 *  2. Pricing at a glance (jump links to each service)
 *  3. 01–05 one section per service (#<service-key>): packages or scope
 *  4. Our project process (#process)
 *  5. Payment & project terms (#terms)
 *  6. CTA band
 */
export default function Services() {
  return (
    <>
      <PageHeader
        eyebrow="Our services & rate card"
        title={
          <>
            Services &amp; <em className="text-aura-700">Rate Card.</em>
          </>
        }
        intro={servicesIntro.join(" ")}
        actions={
          <>
            <Button href="#website-development" size="lg">View pricing</Button>
            <Button href={primaryCta.to} size="lg" variant="secondary">{primaryCta.label}</Button>
          </>
        }
      />

      {/* 2 — Pricing at a glance */}
      <section aria-labelledby="glance-title" className="border-b border-line bg-white">
        <Container className="py-10 md:py-12">
          <h2 id="glance-title" className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-700">
            Pricing at a glance
          </h2>
          <ul className="mt-6 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
            {services.map((s, i) => (
              <li key={s.key} className="bg-white">
                <a
                  href={`#${s.key}`}
                  className="group flex h-full flex-col p-5 transition-colors hover:bg-aura-50 focus-visible:outline-offset-[-2px]"
                >
                  <span className="font-display text-sm text-gold-700 tabular-nums">{num(i)}</span>
                  <span className="mt-1.5 text-sm font-semibold leading-snug text-ink-900 group-hover:text-aura-700">{s.name}</span>
                  <span className="mt-auto pt-4 font-display text-xl text-aura-800">{servicePriceSummary(s)}</span>
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* 3 — Services */}
      {services.map((service, i) => {
        const packages = rateCard.filter((r) => r.service === service.key);
        const Icon = serviceIcons[service.key];
        return (
          <section
            key={service.key}
            id={service.key}
            aria-labelledby={`${service.key}-title`}
            className={cn("scroll-mt-24 border-b border-line py-20 md:py-28", i % 2 === 0 ? "bg-ivory-100" : "bg-white")}
          >
            <Container>
              <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
                <div className="lg:col-span-8">
                  <div className="flex items-center gap-4">
                    <span className="font-display text-display-4 text-gold-700 tabular-nums">{num(i)}</span>
                    <span aria-hidden className="h-px w-10 bg-gold-400" />
                    {Icon && (
                      <span aria-hidden className="inline-flex size-10 items-center justify-center rounded-full bg-aura-50 text-aura-700">
                        <Icon className="size-5" strokeWidth={1.5} />
                      </span>
                    )}
                  </div>
                  <h2 id={`${service.key}-title`} className="mt-5 text-display-2">{service.name}</h2>
                  <p className="mt-5 max-w-2xl text-lead text-ink-500">{service.summary}</p>
                </div>
                {packages.length === 0 && (
                  <div className="lg:col-span-4 lg:text-right">
                    <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-ink-500">Pricing</p>
                    <p className="mt-1 font-display text-display-3 text-aura-800">{service.pricing ?? "Priced on request"}</p>
                  </div>
                )}
              </Reveal>

              {packages.length > 0 && (
                <ul className="mt-14 grid gap-6 lg:grid-cols-12 lg:gap-8">
                  {packages.map((item, j) => (
                    <li
                      key={item.id}
                      className={cn(
                        // A featured package is wider, with its long list in two columns.
                        packages.some((p) => p.highlighted)
                          ? item.highlighted ? "lg:col-span-7" : "lg:col-span-5"
                          : "lg:col-span-6",
                      )}
                    >
                      <Reveal delay={j * 90} className="h-full">
                        <RateCardItemCard item={item} ctaHref={contactHref(service)} columns={item.highlighted ? 2 : 1} />
                      </Reveal>
                    </li>
                  ))}
                </ul>
              )}

              {packages.length === 0 && service.deliverables.length > 0 && (
                <Reveal className="mt-14 grid gap-8 rounded-xl border border-line bg-white p-7 shadow-soft sm:p-10 lg:grid-cols-12 lg:gap-10">
                  <div className="lg:col-span-8">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-700">Services include</h3>
                    <ul className="mt-6 grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
                      {service.deliverables.map((d) => (
                        <li key={d} className="flex gap-3 text-[0.9375rem] text-ink-700">
                          <Check aria-hidden strokeWidth={2.25} className="mt-1 size-4 shrink-0 text-gold-500" />
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col justify-between gap-6 lg:col-span-4 lg:border-l lg:border-line lg:pl-10">
                    {service.pricingNote && (
                      <p className="text-[0.9375rem] leading-relaxed text-ink-700">{service.pricingNote}</p>
                    )}
                    <Button href={contactHref(service)} arrow className="w-full sm:w-auto lg:w-full">
                      Request a quotation<span className="sr-only">: {service.name}</span>
                    </Button>
                  </div>
                </Reveal>
              )}

              {service.notes && service.notes.length > 0 && (
                <Reveal className="mt-8 rounded-lg border border-gold-200 bg-gold-200/15 p-5 sm:p-6">
                  <ul className="space-y-2 text-sm leading-relaxed text-ink-700">
                    {service.notes.map((n) => (
                      <li key={n} className="flex gap-3">
                        <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-gold-700" />
                        <span>{n}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </Container>
          </section>
        );
      })}

      {/* 4 — Process */}
      <Section id="process" spacing="lg" tone="white" aria-labelledby="process-title" className="scroll-mt-24">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Our project process"
            title={<span id="process-title">A structured path from idea to launch.</span>}
            intro="We follow a structured process to ensure every project is properly planned and executed."
          />
        </Reveal>
        <div className="mt-16 lg:mt-20">
          <ProcessTimeline stages={processStages} />
        </div>
      </Section>

      {/* 5 — Payment & project terms */}
      <Section id="terms" spacing="lg" tone="lavender" aria-labelledby="terms-title" className="scroll-mt-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <Eyebrow>Payment &amp; project terms</Eyebrow>
            <h2 id="terms-title" className="mt-6 text-display-2">Clear terms from the start.</h2>
            <div className="mt-10">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-ink-500">Payment schedule</p>
              <div
                className="mt-3 flex h-14 overflow-hidden rounded-lg text-sm font-semibold"
                role="img"
                aria-label={`${projectTerms.deposit}% deposit before commencement, ${projectTerms.balance}% before handover or launch`}
              >
                <span className="flex items-center bg-aura-800 px-4 text-ivory-50" style={{ width: `${projectTerms.deposit}%` }}>
                  {projectTerms.deposit}% deposit
                </span>
                <span className="flex items-center bg-gold-300 px-4 text-aura-950" style={{ width: `${projectTerms.balance}%` }}>
                  {projectTerms.balance}%
                </span>
              </div>
              <div aria-hidden className="mt-2 flex text-xs text-ink-500">
                <span style={{ width: `${projectTerms.deposit}%` }}>Before commencement</span>
                <span style={{ width: `${projectTerms.balance}%` }}>Before handover</span>
              </div>
            </div>
          </Reveal>
          <Reveal delay={90} className="lg:col-span-7">
            <ol className="divide-y divide-aura-200 rounded-xl border border-aura-200 bg-white">
              {projectTerms.items.map((term, i) => (
                <li key={term} className="flex gap-5 p-5 sm:p-6">
                  <span className="font-display text-lg text-gold-700 tabular-nums">{num(i)}</span>
                  <span className="text-[0.9375rem] leading-relaxed text-ink-700">{term}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </Section>

      <CtaBand
        eyebrow="Start a project"
        title="Let’s Build Something That Works."
        body="Whether you need a professional website, a custom application, technical website auditing or smarter business workflows, Purple Aura can help you move from ideas to functional digital solutions."
      />
    </>
  );
}
