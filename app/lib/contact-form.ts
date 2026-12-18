/**
 * Contact form: fields, normalisation and validation.
 *
 * Shared by the browser (app/components/contact/ContactForm.tsx) and the
 * server (server/contact.mjs, which runs this file directly with Node's
 * TypeScript support). Keep it dependency-free and use only erasable
 * TypeScript syntax (no enums, no imports).
 */

export const CONTACT_FIELDS = ["name", "email", "phone", "company", "website", "message"] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];
/** Form fields plus the topic chosen in the introduction step ("" = not chosen). */
export type ContactInput = Record<ContactField, string> & { topic: string };

/**
 * "What brings you here today?": options in the introduction step.
 * `label` appears in the enquiry email and Brevo; `prompt` guides the concern field.
 */
export const CONTACT_TOPICS = [
  { key: "new-website", label: "A new website", detail: "A professional website for your business or brand.",
    prompt: "Tell us about your business and what you’d like the website to do." },
  { key: "online-store", label: "An online store", detail: "Sell products online, with ordering built in.",
    prompt: "Tell us what you sell and how you’d like customers to order." },
  { key: "improve-website", label: "Improve my existing website", detail: "SEO, visibility, performance or AdSense issues.",
    prompt: "Tell us what isn’t working: search visibility, speed, ads or something else." },
  { key: "custom-solution", label: "A custom application or automation", detail: "Software or systems that streamline how you work.",
    prompt: "Tell us about the process or problem you’d like to solve." },
  { key: "something-else", label: "Something else", detail: "Not sure yet? Tell us what you have in mind.",
    prompt: "Tell us what you need help with, or the problem you’d like solved." },
] as const;
export type ContactTopicKey = (typeof CONTACT_TOPICS)[number]["key"];
export const topicByKey = (key: string) => CONTACT_TOPICS.find((t) => t.key === key);
export type ContactErrors = Partial<Record<ContactField, string>>;

export const LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  phone: { minDigits: 7, maxDigits: 15, max: 30 },
  company: { min: 2, max: 120 },
  website: { max: 200 },
  message: { min: 15, max: 5000 },
} as const;

/** Visitors who finish faster than this are almost certainly bots. */
export const MIN_FILL_MS = 3000;

export const emptyContact = (): ContactInput => ({
  name: "", email: "", phone: "", company: "", website: "", message: "", topic: "",
});

/** Trim fields; collapse whitespace in single-line fields; keep message line breaks. */
export function normaliseContact(raw: Record<string, unknown>): ContactInput {
  const text = (v: unknown) => (typeof v === "string" ? v : "");
  const line = (v: unknown) => text(v).replace(/\s+/g, " ").trim();
  return {
    name: line(raw.name),
    email: line(raw.email).toLowerCase(),
    phone: line(raw.phone),
    company: line(raw.company),
    website: line(raw.website),
    message: text(raw.message).replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim(),
    // Only accept a known topic; anything else is treated as "not chosen".
    topic: topicByKey(text(raw.topic)) ? text(raw.topic) : "",
  };
}

/** "example.com" → "https://example.com". Returns "" when not a usable web address. */
export function normaliseWebsite(value: string): string {
  const v = value.trim();
  if (!v) return "";
  const withProtocol = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const url = new URL(withProtocol);
    if (!/^https?:$/.test(url.protocol)) return "";
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(url.hostname)) return "";
    return url.toString().replace(/\/$/, "");
  } catch {
    return "";
  }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS = /^\+?[\d\s().-]+$/;

/** Returns one friendly message per invalid field (empty object when valid). */
export function validateContact(input: ContactInput): ContactErrors {
  const e: ContactErrors = {};
  const { name, email, phone, company, website, message } = input;

  if (!name) e.name = "Please enter your name.";
  else if (name.length < LIMITS.name.min) e.name = "Please enter your full name.";
  else if (name.length > LIMITS.name.max) e.name = `Please keep your name under ${LIMITS.name.max} characters.`;

  if (!email) e.email = "Please enter your email address.";
  else if (email.length > LIMITS.email.max || !EMAIL.test(email))
    e.email = "Please enter a valid email address, like name@company.com.";

  const digits = phone.replace(/\D/g, "").length;
  if (!phone) e.phone = "Please enter your phone number.";
  else if (phone.length > LIMITS.phone.max || !PHONE_CHARS.test(phone) ||
    digits < LIMITS.phone.minDigits || digits > LIMITS.phone.maxDigits)
    e.phone = "Please enter a valid phone number (7 to 15 digits; spaces, brackets and + are fine).";

  if (!company) e.company = "Please enter your company or business name.";
  else if (company.length < LIMITS.company.min) e.company = "Please enter your company or business name.";
  else if (company.length > LIMITS.company.max) e.company = `Please keep this under ${LIMITS.company.max} characters.`;

  if (website && (website.length > LIMITS.website.max || !normaliseWebsite(website)))
    e.website = "Please enter a valid web address, like yourbusiness.com, or leave this blank.";

  if (!message) e.message = "Please tell us what you need help with.";
  else if (message.length < LIMITS.message.min) e.message = "Please add a little more detail so we can help.";
  else if (message.length > LIMITS.message.max) e.message = `Please keep your message under ${LIMITS.message.max} characters.`;

  return e;
}
