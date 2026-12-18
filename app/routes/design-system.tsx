import type { ReactNode } from "react";
// Dev-only route: typegen does not see it, so use the generic type.
import type { MetaFunction } from "react-router";
import { pageMeta } from "~/lib/seo";
import type { Project, RateCardItem } from "~/types/content";
import { ProjectCard } from "~/components/portfolio/ProjectCard";
import { RateCardItemCard } from "~/components/services/RateCardItemCard";
import { ServiceCard } from "~/components/services/ServiceCard";
import { services } from "~/content/services";
import { Badge } from "~/components/ui/Badge";
import { Button } from "~/components/ui/Button";
import { Card } from "~/components/ui/Card";
import { Container } from "~/components/ui/Container";
import { Eyebrow } from "~/components/ui/Eyebrow";
import { SelectField, TextAreaField, TextField } from "~/components/ui/Field";
import { MediaFrame } from "~/components/ui/MediaFrame";
import { SectionHeading } from "~/components/ui/SectionHeading";

/**
 * INTERNAL DESIGN-SYSTEM REFERENCE — development builds only (see routes.ts).
 * Specimens below are clearly labelled and never appear on the public site.
 */
export const meta: MetaFunction = () =>
  pageMeta({ title: "Design system", path: "/design-system", noIndex: true });

const palette: { name: string; tokens: [string, string][] }[] = [
  {
    name: "Aura (royal purple → lavender)",
    tokens: [
      ["aura-950", "#160b26"], ["aura-900", "#22113c"], ["aura-800", "#321a58"],
      ["aura-700", "#432273"], ["aura-600", "#56318f"], ["aura-500", "#6f4bab"],
      ["aura-400", "#9277c4"], ["aura-300", "#b6a3dc"], ["aura-200", "#d6cbec"],
      ["aura-100", "#ebe5f5"], ["aura-50", "#f6f3fa"],
    ],
  },
  {
    name: "Ivory",
    tokens: [["ivory-50", "#fdfbf8"], ["ivory-100", "#faf7f2"], ["ivory-200", "#f3eee6"], ["ivory-300", "#e8e1d5"]],
  },
  {
    name: "Champagne gold",
    tokens: [["gold-200", "#efe4cd"], ["gold-300", "#e2cfa6"], ["gold-400", "#cfb27c"], ["gold-500", "#b99456"], ["gold-700", "#7d602d"]],
  },
  {
    name: "Ink & lines",
    tokens: [["ink-900", "#1b1624"], ["ink-700", "#3d3647"], ["ink-500", "#615a6c"], ["ink-300", "#a49dad"], ["line", "#e5dfe8"]],
  },
];

const specimenProject: Project = {
  slug: "specimen",
  title: "Specimen project title",
  summary: "Specimen summary. Shows how a real project card will render.",
  category: "business-websites",
  services: ["website-development", "business-automation"],
  deliverables: ["Website design", "Website development", "SEO"],
  cover: undefined as unknown as Project["cover"],
};

const specimenRates: RateCardItem[] = [
  {
    id: "a", service: "website-development", name: "Specimen package",
    description: "Specimen description of a package.", inclusions: ["Inclusion one", "Inclusion two"], price: null,
  },
  {
    id: "b", service: "website-development", name: "Highlighted specimen",
    description: "Specimen of a highlighted package.", inclusions: ["Inclusion one", "Inclusion two"], price: null, highlighted: true,
  },
];

export default function DesignSystem() {
  return (
    <Container className="space-y-24 py-20">
      <header>
        <Eyebrow>Internal reference</Eyebrow>
        <h1 className="mt-5 text-display-1">Purple Aura design system</h1>
        <p className="mt-5 max-w-2xl text-lead text-ink-500">
          Tokens and components. Not published: this route exists only in development builds.
        </p>
      </header>

      <Block title="Colour">
        <div className="space-y-10">
          {palette.map((group) => (
            <div key={group.name}>
              <h3 className="font-sans text-sm font-semibold text-ink-700">{group.name}</h3>
              <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-11">
                {group.tokens.map(([token, hex]) => (
                  <li key={token}>
                    <div className="h-16 rounded-md border border-line" style={{ background: hex }} />
                    <p className="mt-2 text-xs font-semibold text-ink-700">{token}</p>
                    <p className="text-xs text-ink-500 uppercase">{hex}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Typography">
        <div className="space-y-6">
          <p className="text-display-1 font-display">Display 1 — Newsreader</p>
          <p className="text-display-2 font-display">Display 2 — Section titles</p>
          <p className="text-display-3 font-display">Display 3 — Sub-sections</p>
          <p className="text-display-4 font-display">Display 4 — Card titles</p>
          <p className="text-display-3 font-display italic text-aura-700">Italic accent for emphasis</p>
          <p className="max-w-2xl text-lead text-ink-500">Lead — Manrope. Introductory paragraphs beneath headings.</p>
          <p className="max-w-2xl">Body — Manrope 16px / 1.65. Used for all running text, lists and interface copy.</p>
          <Eyebrow>Eyebrow label</Eyebrow>
        </div>
      </Block>

      <Block title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button arrow>Primary with arrow</Button>
          <Button variant="secondary">Secondary</Button>
          <Button href="/work" variant="text" arrow>Text link</Button>
          <Button size="lg">Large</Button>
        </div>
        <div className="mt-6 flex flex-wrap gap-3 rounded-lg bg-aura-900 p-8">
          <Button variant="inverse" arrow>Inverse</Button>
          <Button variant="inverse-outline">Inverse outline</Button>
        </div>
      </Block>

      <Block title="Badges">
        <div className="flex flex-wrap gap-2">
          <Badge>Lavender</Badge>
          <Badge tone="gold">Gold</Badge>
          <Badge tone="outline">Outline</Badge>
        </div>
      </Block>

      <Block title="Section heading">
        <SectionHeading eyebrow="Eyebrow" title="Section title." intro="Optional introduction paragraph." />
      </Block>

      <Block title="Cards">
        <div className="grid gap-5 md:grid-cols-3">
          <Card>Static card</Card>
          <Card interactive>Interactive card (hover)</Card>
          {services[0] && <ServiceCard service={services[0]} index={0} linked={false} />}
        </div>
      </Block>

      <Block title="Media frame (asset placeholders)">
        <div className="grid gap-6 md:grid-cols-3">
          <MediaFrame placeholderLabel="Project screenshot" browser />
          <MediaFrame ratio="3/4" placeholderLabel="Founder photograph" />
          <MediaFrame ratio="1/1" placeholderLabel="Client logo" />
        </div>
      </Block>

      <Block title="Project card (specimen)">
        <div className="grid gap-10 md:grid-cols-2">
          <ProjectCard project={specimenProject} />
        </div>
      </Block>

      <Block title="Rate card items (specimen)">
        <div className="grid gap-5 md:grid-cols-3">
          {specimenRates.map((r) => <RateCardItemCard key={r.id} item={r} />)}
        </div>
      </Block>

      <Block title="Form fields">
        <form className="grid max-w-2xl gap-6 md:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
          <TextField label="Full name" required autoComplete="name" />
          <TextField label="Email" type="email" required hint="We’ll only use this to reply." />
          <SelectField
            label="Service"
            options={services.map((s) => ({ value: s.key, label: s.name }))}
            className="md:col-span-2"
          />
          <TextAreaField label="Project details" className="md:col-span-2" error="Example error message." />
        </form>
      </Block>
    </Container>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-8 border-b border-line pb-4 font-sans text-eyebrow font-semibold uppercase text-gold-700">
        {title}
      </h2>
      {children}
    </section>
  );
}
