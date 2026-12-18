import { site } from "~/config/site";
import { Button } from "~/components/ui/Button";
import { Container } from "~/components/ui/Container";
import { Eyebrow } from "~/components/ui/Eyebrow";
import { MediaFrame } from "~/components/ui/MediaFrame";

/** Rendered width of the founder photo per breakpoint (shared with the preload hint). */
export const FOUNDER_PHOTO_SIZES = "(min-width: 1024px) 28vw, (min-width: 640px) 28rem, calc(100vw - 3.5rem)";

const capabilities = [
  { n: "01", label: "Build", detail: "Websites & applications" },
  { n: "02", label: "Optimise", detail: "Technical audits" },
  { n: "03", label: "Automate", detail: "Workflows & systems" },
];

/**
 * Home hero: brand promise, supporting statement, two primary routes into
 * the site, and a reserved frame for the founder's photograph.
 */
export function HomeHero() {
  const { founder } = site;

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b border-line">
      {/* Single soft lavender wash: the hero's only background ornament */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-56 -right-48 size-[48rem] rounded-full bg-aura-100 opacity-60 blur-3xl"
      />

      <Container className="relative grid gap-16 pt-14 pb-20 md:pt-20 md:pb-24 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-24 lg:pb-28">
        {/* Copy */}
        <div className="animate-fade-in lg:col-span-7">
          <Eyebrow className="text-[0.6875rem] tracking-[0.14em] sm:text-eyebrow sm:tracking-[0.18em]">
            Websites · Applications · Automation
          </Eyebrow>
          <h1 id="hero-title" className="mt-7 text-display-1">
            <span className="block">Digital Solutions.</span>
            <span className="block">
              <em className="text-aura-700">Smarter</em> Business Operations.
            </span>
          </h1>
          <p className="mt-8 max-w-xl text-lead text-ink-500">
            We help businesses and founders transform ideas into functional digital solutions
            through website development, custom applications, AI-powered products and business
            automation.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button href="/services" size="lg" arrow>
              Explore Our Services
            </Button>
            <Button href="/work" size="lg" variant="secondary">
              View Our Work
            </Button>
          </div>

          <dl className="mt-14 grid max-w-xl grid-cols-3 border-t border-line pt-7">
            {capabilities.map((c, i) => (
              <div key={c.label} className={i > 0 ? "border-l border-line pl-4 sm:pl-6" : "pr-4"}>
                <dt className="flex items-baseline gap-2">
                  <span className="font-display text-xs text-gold-700 tabular-nums">{c.n}</span>
                  <span className="font-display text-xl text-aura-800 sm:text-2xl">{c.label}</span>
                </dt>
                <dd className="mt-1 text-xs leading-snug text-ink-500 sm:text-sm">{c.detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Founder photograph */}
        {/* mr-4 on small screens leaves room for the offset frame */}
        <div className="relative mr-4 max-w-md animate-fade-in [animation-delay:150ms] sm:mx-auto sm:w-full lg:col-span-4 lg:col-start-9 lg:mr-0 lg:max-w-none">
          {/* Offset champagne-gold frame */}
          <div aria-hidden className="absolute inset-0 translate-x-4 translate-y-4 rounded-lg border border-gold-400 md:translate-x-5 md:translate-y-5" />
          <MediaFrame
            image={founder.photo}
            ratio="3/4"
            priority
            sizes={FOUNDER_PHOTO_SIZES}
            placeholderLabel="Founder photograph"
            className="relative shadow-lift"
          />
          {/* Caption card: shows name/title once confirmed in site.ts */}
          <div className="absolute -bottom-6 left-4 rounded-md border border-line bg-ivory-50 px-5 py-4 shadow-soft sm:-left-6 sm:min-w-56">
            <p className="text-eyebrow font-semibold uppercase text-gold-700">
              {founder.role || "Founder"}
            </p>
            <p className="mt-1.5 font-display text-lg text-ink-900">{founder.name || site.name}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
