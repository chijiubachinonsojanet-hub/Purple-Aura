import { services } from "~/content/services";
import { cn } from "~/lib/cn";
import { ServiceCard } from "~/components/services/ServiceCard";
import { Button } from "~/components/ui/Button";
import { Reveal } from "~/components/ui/Reveal";
import { Section } from "~/components/ui/Section";
import { SectionHeading } from "~/components/ui/SectionHeading";

/**
 * Five service cards. Layout: 3 + 2 on desktop (the last two cards are
 * wider), 2 columns on tablet with the fifth spanning, 1 column on mobile.
 */
export function ServicesOverview() {
  return (
    <Section spacing="lg" aria-labelledby="services-title">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <Reveal>
          <SectionHeading
            eyebrow="Our services"
            title={<span id="services-title">Services built around how your business works.</span>}
            intro="From your first website to the systems that run your operations behind the scenes."
          />
        </Reveal>
        <Button href="/services" variant="text" arrow className="shrink-0">
          View all services
        </Button>
      </div>

      <ul className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
        {services.map((service, i) => (
          <li
            key={service.key}
            className={cn(
              i < 3 ? "lg:col-span-2" : "lg:col-span-3",
              i === services.length - 1 && services.length % 2 === 1 && "md:col-span-2 lg:col-span-3",
            )}
          >
            <Reveal delay={(i % 3) * 90} className="h-full">
              <ServiceCard service={service} index={i} />
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
