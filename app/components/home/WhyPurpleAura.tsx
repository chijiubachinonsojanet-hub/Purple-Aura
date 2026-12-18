import { principles } from "~/content/approach";
import { PrinciplesList } from "~/components/sections/PrinciplesList";
import { Reveal } from "~/components/ui/Reveal";
import { Section } from "~/components/ui/Section";
import { SectionHeading } from "~/components/ui/SectionHeading";

/** Dark section presenting Purple Aura's five working principles. */
export function WhyPurpleAura() {
  return (
    <Section tone="aura" spacing="lg" aria-labelledby="why-title">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <Reveal className="lg:sticky lg:top-32">
            <SectionHeading
              inverse
              eyebrow="Why Purple Aura?"
              title={<span id="why-title">An approach built around your business.</span>}
              intro="How we think about every project, whatever its size."
            />
          </Reveal>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <PrinciplesList items={principles} inverse />
        </div>
      </div>
    </Section>
  );
}
