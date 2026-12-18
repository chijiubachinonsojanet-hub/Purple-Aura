/**
 * POST /api/contact: receives an enquiry from the contact form and passes it
 * to Brevo.
 *
 *  1. Notification email to Purple Aura (Brevo transactional email), with
 *     Reply-To set to the visitor, so replying goes straight to them.
 *  2. Saves/updates the visitor as a Brevo contact (optionally in a list).
 *  3. Optional acknowledgement email to the visitor.
 *
 * Configuration comes from environment variables (see .env.example). The
 * Brevo API key is never sent to the browser or written to logs.
 *
 * Abuse protection: same-origin check, JSON-only, 16 KB body limit,
 * per-IP rate limit, hidden honeypot field and a minimum fill time.
 *
 * Every valid enquiry is also saved locally (server/store.mjs) for the admin
 * inbox at /admin, before anything is sent, so none is lost if Brevo fails.
 * When it is safely stored, the visitor sees success even if email delivery
 * fails; the admin shows the failed delivery so it can be followed up.
 *
 * When configured, every enquiry is also added as a row in a Google Sheet
 * (server/sheets.mjs). That runs alongside Brevo; either can fail alone.
 */
import { MIN_FILL_MS, normaliseContact, normaliseWebsite, topicByKey, validateContact } from "../app/lib/contact-form.ts";
import { randomUUID } from "node:crypto";
import { appendToSheet, sheetsEnabled } from "./sheets.mjs";
import { addEnquiry, updateEnquiry } from "./store.mjs";

const env = (k, d = "") => (process.env[k] ?? d).trim();
export const config = () => ({
  apiKey: env("BREVO_API_KEY"),
  apiUrl: env("BREVO_API_URL", "https://api.brevo.com").replace(/\/$/, ""),
  senderEmail: env("BREVO_SENDER_EMAIL"),
  senderName: env("BREVO_SENDER_NAME", "Purple Aura Website"),
  to: env("CONTACT_TO_EMAIL"),
  listId: Number(env("BREVO_LIST_ID")) || undefined,
  // e.g. "company:COMPANY,phone:PHONE,website:WEBSITE,topic:ENQUIRY_TOPIC" (attributes you created in Brevo)
  attributeMap: env("BREVO_CONTACT_ATTRIBUTES"),
  sendConfirmation: env("CONTACT_SEND_CONFIRMATION") === "true",
  dryRun: env("CONTACT_DRY_RUN") === "true",
  allowedOrigins: env("ALLOWED_ORIGINS").split(",").map((s) => s.trim()).filter(Boolean),
  // Vercel always sits in front of its functions and sets X-Forwarded-For itself.
  trustProxy: env("TRUST_PROXY") === "true" || !!process.env.VERCEL,
  // No writable disk on Vercel, so no local enquiry store (or admin inbox) there.
  useStore: !process.env.VERCEL,
});

const MAX_BODY = 16 * 1024;
const RATE = { windowMs: 10 * 60 * 1000, max: 5 };
const hits = new Map(); // ip -> timestamps

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE.windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v.at(-1) > RATE.windowMs) hits.delete(k);
  return recent.length > RATE.max;
}

export function send(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(JSON.stringify(body));
}

export function readBody(req, max = MAX_BODY) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    // Past the limit, keep draining (so a proper 413 can be sent) but stop storing.
    req.on("data", (c) => {
      size += c.length;
      if (size <= max) chunks.push(c);
    });
    req.on("end", () => {
      if (size > max) reject(Object.assign(new Error("too large"), { status: 413 }));
      else resolve(Buffer.concat(chunks).toString("utf8"));
    });
    req.on("error", reject);
  });
}

export function originAllowed(req, allowed) {
  const origin = req.headers.origin;
  if (!origin) return true; // same-origin form posts from some browsers omit it
  if (allowed.length) return allowed.includes(origin);
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function notificationEmail(c, cfg, meta) {
  const rows = [
    ["Looking for", topicByKey(c.topic)?.label ?? "Not specified"],
    ["Name", c.name], ["Email", c.email], ["Phone", c.phone], ["Company", c.company],
    ["Website", c.website || "Not provided"],
  ];
  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#1f1a24;line-height:1.5">
<h2 style="color:#432273;margin:0 0 16px">New enquiry from the Purple Aura website</h2>
<table cellpadding="8" style="border-collapse:collapse;font-size:14px">
${rows.map(([k, v]) => `<tr><td style="color:#7d602d;font-weight:bold;border-bottom:1px solid #e5dfe8">${k}</td><td style="border-bottom:1px solid #e5dfe8">${escapeHtml(v)}</td></tr>`).join("\n")}
</table>
<h3 style="color:#432273;margin:24px 0 8px">Concern</h3>
<p style="white-space:pre-wrap;font-size:14px;margin:0">${escapeHtml(c.message)}</p>
<p style="color:#6b6372;font-size:12px;margin-top:24px">Reply to this email to respond to ${escapeHtml(c.name)} directly. Sent ${escapeHtml(meta.time)}.</p>
</body></html>`;
  const text = `New enquiry from the Purple Aura website\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nConcern:\n${c.message}\n\nSent ${meta.time}`;
  return {
    sender: { name: cfg.senderName, email: cfg.senderEmail },
    to: [{ email: cfg.to }],
    replyTo: { email: c.email, name: c.name },
    subject: `New enquiry: ${c.name}, ${c.company}`,
    htmlContent: html,
    textContent: text,
    tags: ["website-enquiry"],
  };
}

function confirmationEmail(c, cfg) {
  const first = c.name.split(" ")[0];
  const text = `Hello ${first},\n\nThank you for contacting Purple Aura. We have received your enquiry and will review it and reply to you by email.\n\nFor reference, here is what you sent:\n\n${c.message}\n\nPurple Aura\nDigital Solutions. Smarter Business Operations.`;
  return {
    sender: { name: "Purple Aura", email: cfg.senderEmail },
    to: [{ email: c.email, name: c.name }],
    replyTo: { email: cfg.to, name: "Purple Aura" },
    subject: "We’ve received your enquiry | Purple Aura",
    htmlContent: `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#1f1a24;line-height:1.6;font-size:15px">${escapeHtml(text).replace(/\n/g, "<br>")}</body></html>`,
    textContent: text,
    tags: ["website-enquiry-confirmation"],
  };
}

function contactPayload(c, cfg) {
  const [first, ...rest] = c.name.split(" ");
  const attributes = { FIRSTNAME: first, LASTNAME: rest.join(" ") };
  for (const pair of cfg.attributeMap.split(",").map((s) => s.trim()).filter(Boolean)) {
    const [field, attr] = pair.split(":").map((s) => s.trim());
    const value = field === "topic" ? topicByKey(c.topic)?.label : c[field];
    if (field && attr && value) attributes[attr] = value;
  }
  return { email: c.email, attributes, updateEnabled: true, ...(cfg.listId && { listIds: [cfg.listId] }) };
}

async function brevo(cfg, path, body) {
  const res = await fetch(`${cfg.apiUrl}${path}`, {
    method: "POST",
    headers: { "api-key": cfg.apiKey, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok && res.status !== 204) {
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    throw new Error(`Brevo ${path} → ${res.status} ${detail}`);
  }
}

const log = (level, msg, extra = {}) => console[level](JSON.stringify({ time: new Date().toISOString(), level, msg, ...extra }));

/** Node http handler for POST /api/contact. */
export async function handleContact(req, res) {
  const cfg = config();
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return send(res, 405, { error: "Method not allowed." }); }
  if (!originAllowed(req, cfg.allowedOrigins)) return send(res, 403, { error: "Forbidden." });
  if (!String(req.headers["content-type"] ?? "").includes("application/json")) return send(res, 415, { error: "Expected JSON." });

  const ip = (cfg.trustProxy && String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim()) || req.socket.remoteAddress || "unknown";
  if (rateLimited(ip)) return send(res, 429, { error: "Too many enquiries from this connection. Please try again in a few minutes, or email us directly." });

  let raw;
  try { raw = JSON.parse(await readBody(req)); }
  catch (err) { return send(res, err.status ?? 400, { error: "Invalid request." }); }
  if (!raw || typeof raw !== "object") return send(res, 400, { error: "Invalid request." });

  // Bots: a filled honeypot or an instant submission gets a quiet "success".
  const elapsed = Date.now() - Number(raw.startedAt);
  if (raw.fax || !Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) {
    log("info", "contact: discarded likely bot", { honeypot: !!raw.fax, elapsed });
    return send(res, 200, { ok: true });
  }

  const contact = normaliseContact(raw);
  const errors = validateContact(contact);
  if (Object.keys(errors).length) return send(res, 422, { error: "Please check the highlighted fields.", errors });
  contact.website = normaliseWebsite(contact.website);

  // Saved first, so the enquiry reaches the admin inbox even if email fails.
  const stored = !cfg.useStore ? null : await addEnquiry(contact, cfg.dryRun ? "dry-run" : "pending")
    .catch((err) => { log("error", "contact: could not save enquiry", { reason: err.message }); return null; });
  const setDelivery = (delivery) => stored && updateEnquiry(stored.id, { delivery })
    .catch((err) => log("warn", "contact: could not update delivery status", { reason: err.message }));

  if (cfg.dryRun) {
    log("info", "contact: DRY RUN (not sent to Brevo or Google Sheets)", { company: contact.company, emailDomain: contact.email.split("@")[1] });
    return send(res, 200, { ok: true });
  }
  // Google Sheet row: started now, awaited before replying.
  const sheet = sheetsEnabled()
    ? appendToSheet(contact, { id: stored?.id ?? randomUUID(), receivedAt: stored?.createdAt })
        .then(() => true, (err) => { log("error", "contact: could not add row to Google Sheet", { reason: err.message }); return false; })
    : Promise.resolve(null);

  if (!cfg.apiKey || !cfg.senderEmail || !cfg.to) {
    log("error", "contact: Brevo is not configured (BREVO_API_KEY, BREVO_SENDER_EMAIL, CONTACT_TO_EMAIL)");
    await setDelivery("failed");
    const inSheet = await sheet;
    if (inSheet) log("info", "contact: enquiry added to Google Sheet");
    if (stored || inSheet) return send(res, 200, { ok: true });
    return send(res, 503, { error: "Our contact form is temporarily unavailable." });
  }

  const meta = { time: new Date().toUTCString() };
  const [notified, saved] = await Promise.allSettled([
    brevo(cfg, "/v3/smtp/email", notificationEmail(contact, cfg, meta)),
    brevo(cfg, "/v3/contacts", contactPayload(contact, cfg)),
  ]);
  if (saved.status === "rejected") log("warn", "contact: could not save Brevo contact", { reason: saved.reason.message });
  const inSheet = await sheet;
  if (notified.status === "rejected") {
    log("error", "contact: notification email failed", { reason: notified.reason.message });
    await setDelivery("failed");
    if (inSheet) log("info", "contact: enquiry added to Google Sheet");
    if (stored || inSheet) return send(res, 200, { ok: true });
    return send(res, 502, { error: "We couldn’t send your message just now." });
  }
  if (cfg.sendConfirmation) {
    await brevo(cfg, "/v3/smtp/email", confirmationEmail(contact, cfg))
      .catch((err) => log("warn", "contact: confirmation email failed", { reason: err.message }));
  }
  await setDelivery("sent");
  log("info", "contact: enquiry delivered", { contactSaved: saved.status === "fulfilled", sheetRow: inSheet });
  return send(res, 200, { ok: true });
}
