import { Compass, Cpu, Wrench } from "lucide-react";
import { Button } from "~/components/ui/Button";
import { Eyebrow } from "~/components/ui/Eyebrow";
import { Reveal } from "~/components/ui/Reveal";
import { Section } from "~/components/ui/Section";

const pillars = [
  { icon: Cpu, title: "Technology", text: "Modern, dependable tools applied where they make a measurable difference." },
  { icon: Compass, title: "Strategic thinking", text: "Solutions shaped by your goals, your customers and how your business runs." },
  { icon: Wrench, title: "Practical execution", text: "Clear plans, careful builds and systems that work in everyday use." },
];

/** "More Than Digital Presence" — what Purple Aura brings and how. */
export function IntroSection() {
  return (
    <Section tone="white" spacing="lg" aria-labelledby="intro-title">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-5">
          <Eyebrow>Who we are</Eyebrow>
          <h2 id="intro-title" className="mt-5 text-display-2">
            More Than Digital Presence. <em className="text-aura-700">Solutions That Work.</em>
          </h2>
        </Reveal>

        <Reveal delay={100} className="lg:col-span-6 lg:col-start-7">
          <p className="text-lead text-ink-700">
            Purple Aura combines technology, strategic thinking and practical execution to help
            businesses improve how they operate and serve their customers.
          </p>
          <p className="mt-5 text-ink-500">
            A strong online presence matters, but it is only part of the picture. We look at the
            processes, tools and customer journeys behind your business, then design and build
            digital solutions that make them work better.
          </p>
          <Button href="/about" variant="text" arrow className="mt-8">
            About Purple Aura
          </Button>
        </Reveal>
      </div>

      <ul className="mt-20 grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
        {pillars.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="bg-ivory-50">
            <Reveal delay={i * 90} className="h-full p-8 md:p-9">
              <Icon aria-hidden className="size-6 text-gold-500" strokeWidth={1.5} />
              <h3 className="mt-6 text-display-4">{title}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-500">{text}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
