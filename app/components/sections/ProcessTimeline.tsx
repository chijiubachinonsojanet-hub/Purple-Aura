import type { ProcessStage } from "~/content/approach";
import { Reveal } from "~/components/ui/Reveal";

/**
 * Numbered process timeline.
 * Desktop: horizontal, six columns joined by one hairline.
 * Tablet: two-column grid, no connectors.
 * Mobile: vertical, each step joined to the next by a hairline.
 */
export function ProcessTimeline({ stages }: { stages: ProcessStage[] }) {
  return (
    <ol className="relative grid gap-10 md:grid-cols-2 md:gap-x-10 md:gap-y-12 lg:grid-cols-6 lg:gap-6">
      {/* Desktop: single horizontal rule through the step markers */}
      <span
        aria-hidden
        className="absolute top-6 right-[8%] left-[8%] hidden h-px bg-gold-300 lg:block"
      />
      {stages.map((stage, i) => (
        <li key={stage.title} className="relative">
          {/* Mobile: connector from this marker down to the next one */}
          {i < stages.length - 1 && (
            <span aria-hidden className="absolute top-12 -bottom-10 left-6 w-px bg-gold-300 md:hidden" />
          )}
          <Reveal delay={i * 80} className="group grid grid-cols-[3rem_1fr] gap-x-5 lg:block">
            <span className="relative z-10 inline-flex size-12 items-center justify-center rounded-full border border-gold-400 bg-ivory-100 font-display text-lg text-aura-800 tabular-nums transition-colors duration-500 ease-aura group-hover:border-aura-700 group-hover:bg-aura-700 group-hover:text-ivory-50 lg:mx-auto lg:flex">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="pt-2 lg:mt-6 lg:pt-0 lg:text-center">
              <h3 className="font-display text-display-4">{stage.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{stage.description}</p>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
