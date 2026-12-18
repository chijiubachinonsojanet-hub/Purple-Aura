import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { AlertCircle, ArrowRight, CheckCircle2, LoaderCircle, Lock } from "lucide-react";
import { site } from "~/config/site";
import {
  CONTACT_FIELDS,
  LIMITS,
  emptyContact,
  normaliseContact,
  topicByKey,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactInput,
} from "~/lib/contact-form";
import { TextAreaField, TextField } from "~/components/ui/Field";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; name: string; email: string }
  | { kind: "error"; message: string };

const ENDPOINT = "/api/contact";

/**
 * Enquiry form → POST /api/contact → Brevo (see server/contact.mjs).
 *
 * Validation runs as visitors leave each field and again on submit, using
 * the same rules as the server (app/lib/contact-form.ts). On submit errors,
 * focus moves to the first invalid field. A hidden honeypot and the time
 * taken to fill the form filter out bots without a CAPTCHA.
 */
interface ContactFormProps {
  /** Topic chosen in the introduction step (see CONTACT_TOPICS); "" if none. */
  topic?: string;
  /** Called once the enquiry has been accepted. */
  onSent?: () => void;
  /** Called when the visitor chooses "Send another enquiry". */
  onReset?: () => void;
}

export function ContactForm({ topic = "", onSent, onReset }: ContactFormProps) {
  const [values, setValues] = useState<ContactInput>(emptyContact);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const startedAt = useRef(0);

  useEffect(() => { startedAt.current = Date.now(); }, []);
  useEffect(() => { if (status.kind === "sent") successRef.current?.focus(); }, [status.kind]);

  const fieldError = (field: ContactField) => (touched[field] ? errors[field] : undefined);

  const update = (field: ContactField) => (e: { target: { value: string } }) => {
    const next = { ...values, [field]: e.target.value };
    setValues(next);
    // Once a field has shown an error, re-check it as the visitor types.
    if (touched[field]) setErrors(validateContact(normaliseContact(next)));
  };
  const blur = (field: ContactField) => () => {
    if (!values[field] && field === "website") return;
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validateContact(normaliseContact(values)));
  };

  const focusField = (field: ContactField) => {
    const el = formRef.current?.elements.namedItem(field);
    if (el instanceof HTMLElement) el.focus();
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status.kind === "sending") return;
    const input = normaliseContact({ ...values, topic });
    const found = validateContact(input);
    setErrors(found);
    setTouched(Object.fromEntries(CONTACT_FIELDS.map((f) => [f, true])));
    const first = CONTACT_FIELDS.find((f) => found[f]);
    if (first) { focusField(first); return; }

    setStatus({ kind: "sending" });
    try {
      const fax = (formRef.current?.elements.namedItem("fax") as HTMLInputElement | null)?.value ?? "";
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, fax, startedAt: startedAt.current }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; errors?: ContactErrors };
      if (res.ok) { setStatus({ kind: "sent", name: input.name, email: input.email }); onSent?.(); return; }
      if (res.status === 422 && body.errors) {
        setErrors(body.errors);
        setStatus({ kind: "idle" });
        const bad = CONTACT_FIELDS.find((f) => body.errors?.[f]);
        if (bad) focusField(bad);
        return;
      }
      setStatus({ kind: "error", message: body.error ?? "We couldn’t send your message just now." });
    } catch {
      setStatus({ kind: "error", message: "We couldn’t reach our server. Please check your connection and try again." });
    }
  }

  if (status.kind === "sent") {
    const first = status.name.split(" ")[0];
    return (
      <div className="animate-fade-in py-6 text-center sm:py-10" role="status">
        <CheckCircle2 aria-hidden className="mx-auto size-12 text-success" strokeWidth={1.5} />
        <h2 ref={successRef} tabIndex={-1} className="mt-6 text-display-3 focus:outline-none">
          Thank you, {first}.
        </h2>
        <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-ink-500">
          Your enquiry has reached Purple Aura. We’ll review it and reply to{" "}
          <span className="font-semibold text-ink-900">{status.email}</span>.
        </p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/work"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-aura-800 px-6 py-3 text-sm font-semibold text-ivory-50 transition-colors hover:bg-aura-700"
          >
            Explore our work <ArrowRight aria-hidden className="size-4" />
          </Link>
          <button
            type="button"
            onClick={() => { setValues(emptyContact()); setErrors({}); setTouched({}); startedAt.current = Date.now(); setStatus({ kind: "idle" }); onReset?.(); }}
            className="inline-flex items-center justify-center rounded-full border border-line px-6 py-3 text-sm font-semibold text-ink-700 transition-colors hover:border-aura-300 hover:text-aura-700"
          >
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  const sending = status.kind === "sending";
  const errorCount = CONTACT_FIELDS.filter((f) => fieldError(f)).length;

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} aria-describedby="contact-form-note" className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField label="Full name" name="name" required autoComplete="name"
          value={values.name} onChange={update("name")} onBlur={blur("name")} error={fieldError("name")}
          maxLength={LIMITS.name.max} />
        <TextField label="Email address" name="email" type="email" required autoComplete="email" inputMode="email"
          value={values.email} onChange={update("email")} onBlur={blur("email")} error={fieldError("email")}
          maxLength={LIMITS.email.max} spellCheck={false} />
        <TextField label="Phone number" name="phone" type="tel" required autoComplete="tel" inputMode="tel"
          value={values.phone} onChange={update("phone")} onBlur={blur("phone")} error={fieldError("phone")}
          maxLength={LIMITS.phone.max} />
        <TextField label="Company name" name="company" required autoComplete="organization"
          value={values.company} onChange={update("company")} onBlur={blur("company")} error={fieldError("company")}
          maxLength={LIMITS.company.max} />
      </div>
      <TextField label="Website URL" name="website" autoComplete="url" inputMode="url" spellCheck={false}
        hint="Optional. If you already have a website, add it here." placeholder="yourbusiness.com"
        value={values.website} onChange={update("website")} onBlur={blur("website")} error={fieldError("website")}
        maxLength={LIMITS.website.max} />
      <TextAreaField label="Your concern" name="message" required rows={6}
        hint={topicByKey(topic)?.prompt ?? "Tell us what you need help with, or the problem you’d like solved."}
        value={values.message} onChange={update("message")} onBlur={blur("message")} error={fieldError("message")}
        maxLength={LIMITS.message.max} />

      {/* Honeypot: hidden from people and assistive technology; bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label>Fax <input type="text" name="fax" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
      </div>

      <div aria-live="assertive" className="empty:hidden">
        {status.kind === "error" && (
          <div className="flex gap-3 rounded-md border border-error/30 bg-error/5 p-4 text-sm text-ink-900">
            <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-error" />
            <p>
              {status.message} You can also email us at{" "}
              <a href={`mailto:${site.contact.email}`} className="font-semibold text-aura-700 underline underline-offset-4">
                {site.contact.email}
              </a>.
            </p>
          </div>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {errorCount > 0 ? `${errorCount} ${errorCount === 1 ? "field needs" : "fields need"} attention.` : ""}
      </p>

      <div className="flex flex-col gap-5 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p id="contact-form-note" className="flex items-start gap-2 text-xs leading-relaxed text-ink-500 sm:max-w-xs">
          <Lock aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          We’ll use your details only to respond to your enquiry. Fields marked * are required.
        </p>
        <button
          type="submit"
          disabled={sending}
          aria-disabled={sending}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-aura-800 px-7 py-3.5 text-[0.9375rem] font-semibold text-ivory-50 shadow-soft transition-colors duration-300 hover:bg-aura-700 disabled:cursor-wait disabled:opacity-80"
        >
          {sending ? (
            <>
              <LoaderCircle aria-hidden className="size-4 animate-spin" /> Sending…
            </>
          ) : (
            <>
              Send enquiry <ArrowRight aria-hidden className="size-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
