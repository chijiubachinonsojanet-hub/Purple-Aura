#!/usr/bin/env node
/**
 * Serves the production build (build/client) the way static hosts do:
 *   /about        → about/index.html   (clean URLs, with or without a slash)
 *   /missing      → __spa-fallback.html with a real 404 status
 *   /api/contact  → contact form handler (server/contact.mjs). Set
 *                   CONTACT_DRY_RUN=true to test without Brevo.
 *   /api/admin/*  admin API (server/admin.mjs). Needs ADMIN_PASSWORD.
 *
 *   node scripts/serve.mjs [port]
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { handleAdmin } from "../server/admin.mjs";
import { handleContact } from "../server/contact.mjs";

const root = resolve("build/client");
const port = Number(process.argv[2] ?? process.env.PORT ?? 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp",
  ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
  ".data": "text/x-script",
};

function resolveFile(urlPath) {
  const safe = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, "");
  const target = join(root, safe);
  if (!target.startsWith(root)) return null;
  if (existsSync(target) && statSync(target).isFile()) return target;
  const index = join(target, "index.html");
  if (existsSync(index)) return index;
  return null;
}

createServer((req, res) => {
  const path = new URL(req.url ?? "/", "http://x").pathname;
  if (path === "/api/contact") return void handleContact(req, res);
  if (path.startsWith("/api/admin/")) return void handleAdmin(req, res);
  let file = resolveFile(path);
  let status = 200;
  if (!file) {
    file = join(root, "__spa-fallback.html");
    status = 404;
  }
  const immutable = file.includes(`${join(root, "assets")}`);
  res.writeHead(status, {
    "Content-Type": types[extname(file)] ?? "application/octet-stream",
    "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
  });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`Serving build/client at http://localhost:${port}`));
