#!/usr/bin/env node
/**
 * Purple Aura API: the contact form endpoint, run in its own container
 * behind nginx (see docker-compose.yml).
 *
 *   POST /api/contact   enquiry → Brevo (and the admin inbox)
 *        /api/admin/*   admin API (server/admin.mjs)
 *   GET  /api/health    liveness check
 */
import { createServer } from "node:http";
import { handleAdmin } from "./admin.mjs";
import { handleContact } from "./contact.mjs";
import { initSite, isSiteReady } from "./content.mjs";

const port = Number(process.env.PORT ?? 3000);

const server = createServer((req, res) => {
  const path = new URL(req.url ?? "/", "http://x").pathname;
  if (path === "/api/contact") return void handleContact(req, res).catch((err) => {
    console.error(JSON.stringify({ level: "error", msg: "contact: unhandled", reason: err?.message }));
    if (!res.headersSent) { res.writeHead(500, { "Content-Type": "application/json" }); res.end('{"error":"Server error."}'); }
  });
  if (path === "/api/admin" || path.startsWith("/api/admin/")) return void handleAdmin(req, res).catch((err) => {
    console.error(JSON.stringify({ level: "error", msg: "admin: unhandled", reason: err?.message }));
    if (!res.headersSent) { res.writeHead(500, { "Content-Type": "application/json" }); res.end('{"error":"Server error."}'); }
  });
  // Healthy once the site is in place (Docker: nginx waits for this before starting).
  if (path === "/api/health") {
    const ok = isSiteReady();
    res.writeHead(ok ? 200 : 503, { "Content-Type": "application/json" });
    return void res.end(JSON.stringify({ ok }));
  }
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end('{"error":"Not found."}');
});

server.listen(port, () => console.log(JSON.stringify({ level: "info", msg: `API listening on :${port}` })));
void initSite();
for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => server.close(() => process.exit(0)));
