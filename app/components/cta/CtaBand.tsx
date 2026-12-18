import type { ReactNode } from "react";
import { primaryCta } from "~/config/site";
import { Button } from "~/components/ui/Button";
import { Container } from "~/components/ui/Container";
import { Eyebrow } from "~/components/ui/Eyebrow";
import { Reveal } from "~/components/ui/Reveal";

interface CtaLink {
  label: string;
  href?: string;
  to?: string;
}

interface CtaBandProps {
  eyebrow?: string;
  title?: ReactNode;
  body?: ReactNode;
  /** Defaults to the site's primary CTA ("Start a Project"). */
  primary?: CtaLink;
  secondary?: CtaLink;
}

const hrefOf = (l: CtaLink) => l.href ?? l.to ?? "/contact";

/** Closing call-to-action band used at the foot of pages. */
export function CtaBand({
  eyebrow = "Start a project",
  title = "Let’s Build Something That Works.",
  body = "Tell us what you need and we’ll help you move from idea to a functional digital solution.",
  primary = primaryCta,
  secondary,
}: CtaBandProps) {
  return (
    <section className="bg-ivory-100 py-16 md:py-24">
      <Container>
        <Reveal className="relative overflow-hidden rounded-xl bg-aura-900 px-7 py-14 md:px-16 md:py-20">
          {/* Fine gold rule along the top edge: the band's only ornament */}
          <span aria-hidden className="absolute inset-x-7 top-0 h-px bg-linear-to-r from-transparent via-gold-400 to-transparent md:inset-x-16" />
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <Eyebrow inverse>{eyebrow}</Eyebrow>
              <h2 className="mt-5 text-display-2 text-ivory-50">{title}</h2>
              <p className="mt-6 max-w-2xl text-lead text-aura-200">{body}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:ml-auto lg:w-full lg:max-w-64 lg:flex-col">
              <Button href={hrefOf(primary)} variant="inverse" size="lg" arrow>
                {primary.label}
              </Button>
              {secondary && (
                <Button href={hrefOf(secondary)} variant="inverse-outline" size="lg">
                  {secondary.label}
                </Button>
              )}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
