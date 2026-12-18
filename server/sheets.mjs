/**
 * Appends each enquiry to a Google Sheet through a Google Apps Script web app
 * (integrations/google-sheets/Code.gs). Optional: does nothing until
 * GOOGLE_SHEETS_WEBHOOK_URL and GOOGLE_SHEETS_SECRET are set.
 */
import { topicByKey } from "../app/lib/contact-form.ts";

export const sheetsConfig = () => ({
  url: (process.env.GOOGLE_SHEETS_WEBHOOK_URL ?? "").trim(),
  secret: (process.env.GOOGLE_SHEETS_SECRET ?? "").trim(),
});

export const sheetsEnabled = (cfg = sheetsConfig()) => Boolean(cfg.url && cfg.secret);

/** Resolves on success; throws with a short reason otherwise. */
export async function appendToSheet(contact, { id, receivedAt = new Date().toISOString() } = {}, cfg = sheetsConfig()) {
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      secret: cfg.secret,
      enquiry: {
        id: id ?? "",
        receivedAt,
        topic: topicByKey(contact.topic)?.label ?? "Not specified",
        name: contact.name, email: contact.email, phone: contact.phone,
        company: contact.company, website: contact.website || "", message: contact.message,
      },
    }),
    redirect: "follow", // Apps Script answers through a redirect to googleusercontent.com
    signal: AbortSignal.timeout(15_000),
  });
  const text = await res.text().catch(() => "");
  let body = null;
  try { body = JSON.parse(text); } catch { /* not JSON: wrong URL, or access not set to "Anyone" */ }
  if (!res.ok || !body?.ok) throw new Error(`Google Sheets → ${res.status} ${body?.error ?? text.slice(0, 120).replace(/\s+/g, " ")}`);
}
