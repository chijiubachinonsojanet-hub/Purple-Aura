import { processStages } from "~/content/approach";
import { ProcessTimeline } from "~/components/sections/ProcessTimeline";
import { Reveal } from "~/components/ui/Reveal";
import { Section } from "~/components/ui/Section";
import { SectionHeading } from "~/components/ui/SectionHeading";

/** Six-stage delivery process, as a timeline. */
export function OurProcess() {
  return (
    <Section spacing="lg" aria-labelledby="process-title">
      <Reveal>
        <SectionHeading
          align="center"
          eyebrow="Our process"
          title={<span id="process-title">A clear path from idea to launch.</span>}
          intro="Six stages that keep every project structured, transparent and on track."
        />
      </Reveal>
      <div className="mt-16 lg:mt-20">
        <ProcessTimeline stages={processStages} />
      </div>
    </Section>
  );
}
