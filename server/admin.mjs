/**
 * Admin API for /admin: enquiry inbox and system status.
 *
 *   GET    /api/admin/session          { configured, authenticated }
 *   POST   /api/admin/login            { password }  → sets the session cookie
 *   POST   /api/admin/logout
 *   GET    /api/admin/enquiries        all stored enquiries, newest first
 *   PATCH  /api/admin/enquiries/:id    { status?, notes? }
 *   DELETE /api/admin/enquiries/:id
 *   GET    /api/admin/status           configuration checks (never secret values)
 *   GET    /api/admin/content          draft, published version, history, build status
 *   PUT    /api/admin/content/draft    { revision, overrides }  save the working copy
 *   POST   /api/admin/content/publish  { revision }  rebuild the site from the draft
 *   POST   /api/admin/content/restore  { id }  copy a version ("defaults", "published" or
 *                                      a history id) into the draft
 *
 * Access: a single password (ADMIN_PASSWORD). Without it the admin is
 * disabled. Sessions are signed, HttpOnly, SameSite=Strict cookies that
 * expire after 12 hours and become invalid when the password changes.
 * Failed logins are rate limited per IP; changes require same-origin JSON.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { config, originAllowed, readBody, send } from "./contact.mjs";
import { getContentState, publish, restoreToDraft, saveDraft } from "./content.mjs";
import { deleteEnquiry, listEnquiries, STATUSES, storePath, updateEnquiry } from "./store.mjs";

const COOKIE = "pa_admin";
const SESSION_MS = 12 * 60 * 60 * 1000;
const LOGIN = { windowMs: 15 * 60 * 1000, max: 5 };
const startedAt = Date.now();

const password = () => process.env.ADMIN_PASSWORD ?? "";
// Set ADMIN_SESSION_SECRET to keep sessions across restarts; otherwise a
// fresh secret per process (everyone signs in again after a restart).
const bootSecret = randomBytes(32).toString("hex");
const signingKey = () =>
  `${process.env.ADMIN_SESSION_SECRET?.trim() || bootSecret}:${createHash("sha256").update(password()).digest("hex")}`;

const b64 = (buf) => Buffer.from(buf).toString("base64url");
const sign = (payload) => b64(createHmac("sha256", signingKey()).update(payload).digest());

function safeEqual(a, b) {
  const x = createHash("sha256").update(String(a)).digest();
  const y = createHash("sha256").update(String(b)).digest();
  return timingSafeEqual(x, y);
}

function issueToken() {
  const payload = `${Date.now() + SESSION_MS}.${b64(randomBytes(12))}`;
  return `${payload}.${sign(payload)}`;
}

function tokenValid(token) {
  const parts = String(token ?? "").split(".");
  if (parts.length !== 3) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  if (!safeEqual(parts[2], sign(payload))) return false;
  return Number(parts[0]) > Date.now();
}

function readCookie(req, name) {
  for (const part of String(req.headers.cookie ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return "";
}

function isHttps(req, cfg) {
  return req.socket.encrypted || (cfg.trustProxy && String(req.headers["x-forwarded-proto"]).startsWith("https"));
}

function setSessionCookie(res, req, cfg, token, maxAgeSec) {
  const attrs = [`${COOKIE}=${token}`, "Path=/api/admin", "HttpOnly", "SameSite=Strict", `Max-Age=${maxAgeSec}`];
  if (isHttps(req, cfg)) attrs.push("Secure");
  res.setHeader("Set-Cookie", attrs.join("; "));
}

const clientIp = (req, cfg) =>
  (cfg.trustProxy && String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim()) || req.socket.remoteAddress || "unknown";

const failures = new Map(); // ip -> timestamps of failed logins
function loginBlocked(ip) {
  const now = Date.now();
  const recent = (failures.get(ip) ?? []).filter((t) => now - t < LOGIN.windowMs);
  failures.set(ip, recent);
  return recent.length >= LOGIN.max;
}
function recordFailure(ip) {
  failures.get(ip)?.push(Date.now()) ?? failures.set(ip, [Date.now()]);
  if (failures.size > 5000) failures.clear();
}

const log = (level, msg, extra = {}) => console[level](JSON.stringify({ time: new Date().toISOString(), level, msg, ...extra }));

async function jsonBody(req, max) {
  if (!String(req.headers["content-type"] ?? "").includes("application/json")) return null;
  try {
    const v = JSON.parse(await readBody(req, max));
    return v && typeof v === "object" ? v : null;
  } catch {
    return null;
  }
}

/** Shows only whether a value is set, plus a masked hint where useful. */
const mask = (email) => {
  if (!email) return "";
  const [user, domain] = email.split("@");
  return `${user.slice(0, 2)}${"•".repeat(Math.max(1, user.length - 2))}@${domain ?? ""}`;
};

function systemStatus(cfg, enquiries) {
  return {
    brevo: {
      apiKey: !!cfg.apiKey,
      senderEmail: !!cfg.senderEmail,
      recipient: mask(cfg.to),
      listId: cfg.listId ?? null,
      attributeMapping: !!cfg.attributeMap,
      sendConfirmation: cfg.sendConfirmation,
      dryRun: cfg.dryRun,
    },
    security: {
      sessionSecretPersistent: !!process.env.ADMIN_SESSION_SECRET?.trim(),
      allowedOrigins: cfg.allowedOrigins.length,
      trustProxy: cfg.trustProxy,
    },
    storage: { path: storePath(), enquiries: enquiries.length },
    runtime: { node: process.version, uptimeSec: Math.round((Date.now() - startedAt) / 1000) },
  };
}

/** Node http handler for /api/admin/*. */
export async function handleAdmin(req, res) {
  const cfg = config();
  const path = new URL(req.url ?? "/", "http://x").pathname.replace(/\/+$/, "");
  const route = path.slice("/api/admin".length) || "/";
  const configured = password().length > 0;

  if (req.method !== "GET" && req.method !== "HEAD" && !originAllowed(req, cfg.allowedOrigins)) {
    return send(res, 403, { error: "Forbidden." });
  }

  const authenticated = configured && tokenValid(readCookie(req, COOKIE));

  if (route === "/session" && req.method === "GET") return send(res, 200, { configured, authenticated });

  if (route === "/login" && req.method === "POST") {
    if (!configured) return send(res, 503, { error: "The admin is not set up. Add ADMIN_PASSWORD to the server environment." });
    const ip = clientIp(req, cfg);
    if (loginBlocked(ip)) return send(res, 429, { error: "Too many attempts. Please wait 15 minutes and try again." });
    const body = await jsonBody(req);
    if (!body || typeof body.password !== "string" || !safeEqual(body.password, password())) {
      recordFailure(ip);
      log("warn", "admin: failed sign-in", { ip });
      return send(res, 401, { error: "That password is not correct." });
    }
    failures.delete(ip);
    setSessionCookie(res, req, cfg, issueToken(), SESSION_MS / 1000);
    log("info", "admin: signed in", { ip });
    return send(res, 200, { ok: true });
  }

  if (route === "/logout" && req.method === "POST") {
    setSessionCookie(res, req, cfg, "", 0);
    return send(res, 200, { ok: true });
  }

  if (!configured) return send(res, 503, { error: "The admin is not set up." });
  if (!authenticated) return send(res, 401, { error: "Please sign in." });

  if (route === "/enquiries" && req.method === "GET") {
    return send(res, 200, { enquiries: await listEnquiries(), statuses: STATUSES });
  }

  const match = route.match(/^\/enquiries\/([0-9a-f-]{36})$/);
  if (match) {
    const id = match[1];
    if (req.method === "PATCH") {
      const body = await jsonBody(req);
      if (!body) return send(res, 400, { error: "Invalid request." });
      if (body.status !== undefined && !STATUSES.includes(body.status)) return send(res, 422, { error: "Unknown status." });
      const updated = await updateEnquiry(id, { status: body.status, notes: body.notes });
      return updated ? send(res, 200, { enquiry: updated }) : send(res, 404, { error: "Enquiry not found." });
    }
    if (req.method === "DELETE") {
      const removed = await deleteEnquiry(id);
      if (removed) log("info", "admin: enquiry deleted", { id });
      return removed ? send(res, 200, { ok: true }) : send(res, 404, { error: "Enquiry not found." });
    }
  }

  if (route === "/content" && req.method === "GET") return send(res, 200, await getContentState());

  if (route === "/content/draft" && req.method === "PUT") {
    const body = await jsonBody(req, 512 * 1024);
    if (!body || !Number.isInteger(body.revision)) return send(res, 400, { error: "Invalid request." });
    const r = await saveDraft(body.overrides, body.revision);
    if (r.status === 200) log("info", "admin: content draft saved", { revision: r.draft.revision });
    return send(res, r.status, r);
  }

  if (route === "/content/publish" && req.method === "POST") {
    const body = await jsonBody(req);
    if (!body || !Number.isInteger(body.revision)) return send(res, 400, { error: "Invalid request." });
    const r = await publish(body.revision);
    return send(res, r.status, r);
  }

  if (route === "/content/restore" && req.method === "POST") {
    const body = await jsonBody(req);
    if (!body || typeof body.id !== "string") return send(res, 400, { error: "Invalid request." });
    const r = await restoreToDraft(body.id);
    return send(res, r.status, r);
  }

  if (route === "/status" && req.method === "GET") {
    return send(res, 200, systemStatus(cfg, await listEnquiries()));
  }

  return send(res, 404, { error: "Not found." });
}
