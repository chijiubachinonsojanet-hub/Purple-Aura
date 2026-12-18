import { Container } from "./Container";

interface PlannedSectionProps {
  /** Section name, e.g. "Services overview". */
  name: string;
  /** What the section will contain. */
  purpose: string;
  /** Reusable components this section will be built from. */
  components?: string[];
  /** Content or assets required from Purple Aura before it can be built. */
  needs?: string[];
}

/**
 * FOUNDATION-STAGE SCAFFOLD — remove before launch.
 *
 * Marks where a planned section will go, so the structure of each page
 * can be reviewed in the browser before the real content exists.
 */
export function PlannedSection({ name, purpose, components, needs }: PlannedSectionProps) {
  return (
    <section className="py-6">
      <Container>
        <div className="rounded-lg border border-dashed border-aura-300 bg-aura-50/60 p-6 md:p-8">
          <p className="text-eyebrow font-semibold uppercase text-aura-500">Planned section</p>
          <h2 className="mt-3 font-display text-display-4 text-aura-900">{name}</h2>
          <p className="mt-2 max-w-3xl text-ink-500">{purpose}</p>
          {Boolean(components?.length || needs?.length) && (
            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              {components && components.length > 0 && (
                <div>
                  <dt className="font-semibold text-ink-700">Built from</dt>
                  <dd className="mt-1 font-mono text-xs leading-relaxed text-aura-700">
                    {components.join(" · ")}
                  </dd>
                </div>
              )}
              {needs && needs.length > 0 && (
                <div>
                  <dt className="font-semibold text-ink-700">Needs from Purple Aura</dt>
                  <dd className="mt-1 text-ink-500">{needs.join(" · ")}</dd>
                </div>
              )}
            </dl>
          )}
        </div>
      </Container>
    </section>
  );
}
