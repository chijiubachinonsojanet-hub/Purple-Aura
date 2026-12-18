import { Mail } from "lucide-react";
import type { Route } from "./+types/contact";
import { site } from "~/config/site";
import { pageMeta } from "~/lib/seo";
import { ContactExperience } from "~/components/contact/ContactExperience";
import { SocialLinks } from "~/components/layout/SocialLinks";
import { Container } from "~/components/ui/Container";
import { Eyebrow } from "~/components/ui/Eyebrow";
import { PageHeader } from "~/components/ui/PageHeader";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: "Contact Us",
    path: "/contact",
    description: `Contact ${site.name} about a new website, an e-commerce store, SEO or a technical review of your existing site. Send your enquiry and we’ll reply by email.`,
  });

/** DRAFT copy for review: reassurance only, no promised response times. */
const NEXT_STEPS = [
  {
    title: "We review your enquiry",
    body: "We read every message carefully to understand your business and the problem you want solved.",
  },
  {
    title: "We reply by email",
    body: "We’ll come back to you with any questions, or suggest a short call if that’s the quickest way forward.",
  },
  {
    title: "You get a clear recommendation",
    body: "We recommend a practical way forward before any work begins.",
  },
];

/**
 * CONTACT — structure
 *  1. Page header
 *  2. Introduction step ("What brings you here today?") → enquiry form
 *     (→ Brevo), beside "What happens next" and direct contact
 */
export default function Contact() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title={
          <>
            Let’s Talk About <em className="text-aura-700">Your Business.</em>
          </>
        }
        intro="Whether you need a new website, an online store or help with a site that isn’t performing, share a few details below. We’ll review your message and reply by email with clear next steps."
      />

      <section aria-label="Send an enquiry" className="bg-ivory-100 pb-24 md:pb-32">
        <Container className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="-mt-6 lg:col-span-7 md:-mt-10">
            <ContactExperience />
          </div>

          <aside className="space-y-8 lg:col-span-5 lg:pt-10">
            <div>
              <Eyebrow>What happens next</Eyebrow>
              <ol className="mt-7 space-y-7">
                {NEXT_STEPS.map((step, i) => (
                  <li key={step.title} className="flex gap-5">
                    <span
                      aria-hidden
                      className="flex size-10 shrink-0 items-center justify-center rounded-full border border-aura-200 bg-white font-display text-lg text-aura-700"
                    >
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="font-display text-xl text-ink-900">{step.title}</h3>
                      <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-500">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-lg bg-aura-900 p-7 text-ivory-50">
              <h2 className="font-display text-2xl text-ivory-50">Prefer to email?</h2>
              <p className="mt-2 text-sm leading-relaxed text-aura-200">
                Write to us directly and we’ll reply from the same address.
              </p>
              <a
                href={`mailto:${site.contact.email}`}
                className="mt-5 inline-flex max-w-full items-center gap-2.5 text-[0.9375rem] font-semibold break-all text-gold-200 underline-offset-4 hover:underline"
              >
                <Mail aria-hidden className="size-4 shrink-0" />
                {site.contact.email}
              </a>
              <div className="mt-6 border-t border-line-dark pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-aura-300">Follow Purple Aura</p>
                <SocialLinks className="mt-3" inverse />
              </div>
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
