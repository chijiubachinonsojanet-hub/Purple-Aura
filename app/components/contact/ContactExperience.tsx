import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { site } from "~/config/site";
import { CONTACT_TOPICS, topicByKey } from "~/lib/contact-form";
import { cn } from "~/lib/cn";
import { ContactForm } from "./ContactForm";

type Step = "intro" | "form";

/**
 * Two-step contact card.
 *
 *  1. Introduction: a short welcome and "What brings you here today?".
 *     The form is not rendered until the visitor engages.
 *  2. Enquiry form, with the chosen topic shown (and sent with the enquiry).
 *     Links such as /contact?topic=new-website open this step directly.
 *
 * Once opened, the form stays mounted while hidden, so going back to change
 * the topic never loses what the visitor has typed. Focus moves to each
 * step's heading so keyboard and screen-reader users follow the change.
 */
export function ContactExperience() {
  const [step, setStep] = useState<Step>("intro");
  const [topic, setTopic] = useState("");
  const [formOpened, setFormOpened] = useState(false);
  const [moved, setMoved] = useState(false); // only manage focus after a visitor action
  const [sent, setSent] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const introHeading = useRef<HTMLHeadingElement>(null);
  const formHeading = useRef<HTMLHeadingElement>(null);

  // Arriving from a "Get started" link (/contact?topic=new-website): the
  // visitor has already chosen, so open the form with that topic. Read after
  // hydration so the prerendered HTML (introduction) always matches.
  useEffect(() => {
    const preset = new URLSearchParams(window.location.search).get("topic");
    if (preset && topicByKey(preset)) {
      setTopic(preset);
      setFormOpened(true);
      setStep("form");
    }
  }, []);

  useEffect(() => {
    if (!moved) return;
    (step === "form" ? formHeading : introHeading).current?.focus({ preventScroll: true });
    const card = cardRef.current;
    if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step, moved]);

  const choose = (key: string) => {
    setTopic(key);
    setFormOpened(true);
    setStep("form");
    setMoved(true);
  };

  const chosen = topicByKey(topic);

  return (
    <div ref={cardRef} className="relative scroll-mt-28 rounded-xl border border-line bg-white p-6 shadow-lift sm:p-10">
      <span aria-hidden className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold-400 to-transparent" />

      {step === "intro" && (
        <div className={cn(moved && "animate-fade-in")}>
          <div className="flex items-center gap-4">
            {site.founder.photo && (
            <img
              src={site.founder.photo.src}
              srcSet={site.founder.photo.srcSet}
              sizes="64px"
              alt=""
              width={64}
              height={64}
              loading="lazy"
              decoding="async"
              className="size-16 shrink-0 rounded-full object-cover object-top ring-2 ring-gold-200 ring-offset-2"
            />
            )}
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-700">Before we begin</p>
              <p className="mt-1 text-sm text-ink-500">
                {site.founder.name ? `${site.founder.name}, ${site.founder.role || "Founder"}` : `Founder, ${site.name}`}
              </p>
            </div>
          </div>

          <h2 ref={introHeading} tabIndex={-1} className="mt-7 text-display-3 focus:outline-none">
            It’s nice to meet you.
          </h2>
          <p className="mt-3 max-w-lg text-[0.9375rem] leading-relaxed text-ink-500">
            We’d love to learn a little about you before we get into the details.
            So we can point your enquiry in the right direction:
          </p>

          <fieldset className="mt-8">
            <legend className="font-display text-xl text-ink-900">What brings you here today?</legend>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {CONTACT_TOPICS.map((t, i) => (
                <li key={t.key} className={cn(i === CONTACT_TOPICS.length - 1 && CONTACT_TOPICS.length % 2 === 1 && "sm:col-span-2")}>
                  <button
                    type="button"
                    onClick={() => choose(t.key)}
                    aria-pressed={topic === t.key}
                    className={cn(
                      "group flex h-full w-full items-start justify-between gap-4 rounded-lg border bg-ivory-50 p-4 text-left transition-[border-color,background-color,box-shadow] duration-200 hover:border-aura-300 hover:bg-white hover:shadow-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aura-600",
                      topic === t.key ? "border-aura-500 bg-white" : "border-line",
                    )}
                  >
                    <span>
                      <span className="block text-[0.9375rem] font-semibold text-ink-900">{t.label}</span>
                      <span className="mt-1 block text-sm leading-snug text-ink-500">{t.detail}</span>
                    </span>
                    <ArrowRight
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0 text-aura-400 transition-transform duration-300 ease-aura group-hover:translate-x-0.5 group-hover:text-aura-700"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </fieldset>
        </div>
      )}

      {formOpened && (
        <div hidden={step !== "form"} className={cn(step === "form" && "animate-fade-in")}>
          <div hidden={sent} className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 ref={formHeading} tabIndex={-1} className="text-display-4 focus:outline-none">
                Tell us a little more
              </h2>
              <p className="mt-2 text-[0.9375rem] text-ink-500">It takes about two minutes.</p>
            </div>
            <button
              type="button"
              onClick={() => { setStep("intro"); setMoved(true); }}
              className="inline-flex items-center gap-1 rounded-full text-sm font-medium text-ink-500 transition-colors hover:text-aura-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-aura-600"
            >
              <ChevronLeft aria-hidden className="size-4" /> Back
            </button>
          </div>

          {chosen && !sent && (
            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-aura-50 px-4 py-3 text-sm">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-aura-700">You’re looking for</span>
              <span className="font-semibold text-ink-900">{chosen.label}</span>
              <button
                type="button"
                onClick={() => { setStep("intro"); setMoved(true); }}
                className="ml-auto text-sm font-medium text-aura-700 underline underline-offset-4 hover:text-aura-900"
              >
                Change<span className="sr-only"> what you’re looking for</span>
              </button>
            </p>
          )}

          <div className={cn(!sent && "mt-8")}>
            <ContactForm
              topic={topic}
              onSent={() => setSent(true)}
              onReset={() => { setSent(false); setTopic(""); setStep("intro"); setMoved(true); }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
