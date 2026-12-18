/**
 * Content editing for the admin: drafts, publishing and version history.
 *
 *   DATA_DIR/content/draft.json        working copy ({ revision, overrides })
 *   DATA_DIR/content/published.json    what the live site was built from
 *   DATA_DIR/content/history/<id>.json every published version (last 25)
 *
 * Publishing rebuilds the static site with the published overrides
 * (CONTENT_OVERRIDES, see vite.config.ts) from SOURCE_DIR into a scratch
 * folder (SOURCE_DIR/.publish/<id>). SOURCE_DIR/build/client is never written
 * by a publish in Docker: it stays the image's pristine code-default build.
 * The live site only changes if the build succeeds:
 *
 *   SITE_DIR set (Docker)  the build is copied to SITE_DIR/releases/<id> and
 *                          SITE_DIR/current is switched to it in one rename.
 *                          nginx serves SITE_DIR/current. Last 3 releases kept.
 *   SITE_DIR unset (local) the build replaces SOURCE_DIR/build/client.
 *
 * One build at a time; builds time out after 5 minutes. Secrets in the
 * environment are not passed to the build.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { cp, lstat, mkdir, readdir, readFile, readlink, rename, rm, symlink, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { sanitizeOverrides } from "../app/lib/content-overrides.ts";

const HISTORY_KEEP = 25;
const RELEASES_KEEP = 3;
const BUILD_TIMEOUT_MS = 5 * 60 * 1000;

const contentDir = () => join(resolve(process.env.DATA_DIR?.trim() || "data"), "content");
const sourceDir = () => resolve(process.env.SOURCE_DIR?.trim() || ".");
const siteDir = () => (process.env.SITE_DIR?.trim() ? resolve(process.env.SITE_DIR.trim()) : null);
const cliPath = () => join(sourceDir(), "node_modules", "@react-router", "dev", "bin.cjs");

const log = (level, msg, extra = {}) => console[level](JSON.stringify({ time: new Date().toISOString(), level, msg, ...extra }));

/* ---------------------------------------------------------------- files */

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return fallback;
    throw err;
  }
}

async function writeJson(file, value) {
  await mkdir(join(file, ".."), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(value, null, 2), "utf8");
  await rename(tmp, file);
}

const files = {
  draft: () => join(contentDir(), "draft.json"),
  published: () => join(contentDir(), "published.json"),
  history: () => join(contentDir(), "history"),
};

let queue = Promise.resolve();
function exclusive(fn) {
  const run = queue.then(fn);
  queue = run.catch(() => {});
  return run;
}

const EMPTY_PUBLISHED = { id: null, publishedAt: null, overrides: {} };

async function readDraft() {
  const published = await readJson(files.published(), EMPTY_PUBLISHED);
  return readJson(files.draft(), { revision: 0, updatedAt: null, overrides: published.overrides });
}

/** Short description of what a set of overrides changes, for the history list. */
export function summarize(o) {
  const parts = [];
  if (o.site) parts.push("site details");
  const s = Object.keys(o.services ?? {}).length;
  if (s) parts.push(`${s} ${s === 1 ? "service" : "services"}`);
  if (o.rateCard) parts.push(`rate card (${o.rateCard.length} packages)`);
  const p = Object.keys(o.projects ?? {}).length;
  if (p) parts.push(`${p} ${p === 1 ? "project" : "projects"}`);
  return parts.length ? `Edited: ${parts.join(", ")}` : "Code defaults (no edits)";
}

async function listHistory() {
  const dir = files.history();
  const names = existsSync(dir) ? (await readdir(dir)).filter((n) => n.endsWith(".json")).sort().reverse() : [];
  const items = await Promise.all(names.slice(0, HISTORY_KEEP).map((n) => readJson(join(dir, n), null)));
  return items.filter(Boolean).map(({ id, publishedAt, summary }) => ({ id, publishedAt, summary }));
}

/* ---------------------------------------------------------------- state */

const build = { state: "idle", startedAt: null, finishedAt: null, error: null, versionId: null, log: [] };
let siteReady = siteDir() === null;
export const isSiteReady = () => siteReady;

export function publishingAvailable() {
  return existsSync(cliPath());
}

export async function getContentState() {
  const [draft, published, history] = await Promise.all([readDraft(), readJson(files.published(), EMPTY_PUBLISHED), listHistory()]);
  return {
    draft,
    published,
    history,
    build: { ...build, log: build.log.slice(-40) },
    publishing: { available: publishingAvailable(), mode: siteDir() ? "release" : "in-place" },
  };
}

/** Saves the working copy. `revision` must match the stored one (no silent overwrites). */
export function saveDraft(input, revision) {
  return exclusive(async () => {
    const current = await readDraft();
    if (revision !== current.revision) {
      return { status: 409, error: "Someone else saved changes since you loaded this page. Reload to see them, then make your edits again." };
    }
    const { value, errors } = sanitizeOverrides(input);
    if (errors.length) return { status: 422, error: "Some fields need attention.", errors };
    const draft = { revision: current.revision + 1, updatedAt: new Date().toISOString(), overrides: value };
    await writeJson(files.draft(), draft);
    return { status: 200, draft };
  });
}

/** Replaces the draft with a published version (or the code defaults when id is "defaults"). */
export function restoreToDraft(id) {
  return exclusive(async () => {
    let overrides;
    if (id === "defaults") overrides = {};
    else if (id === "published") overrides = (await readJson(files.published(), EMPTY_PUBLISHED)).overrides;
    else {
      if (!/^[\w-]+$/.test(id)) return { status: 400, error: "Unknown version." };
      const v = await readJson(join(files.history(), `${id}.json`), null);
      if (!v) return { status: 404, error: "That version no longer exists." };
      overrides = v.overrides;
    }
    const current = await readDraft();
    const draft = { revision: current.revision + 1, updatedAt: new Date().toISOString(), overrides: sanitizeOverrides(overrides).value };
    await writeJson(files.draft(), draft);
    return { status: 200, draft };
  });
}

/* ---------------------------------------------------------------- build */

/** Environment for the build, minus anything secret. */
function buildEnv(overridesFile, buildDir) {
  const env = {};
  for (const [k, v] of Object.entries(process.env)) if (!/KEY|SECRET|PASSWORD|TOKEN|BREVO|ADMIN|CONTACT_/i.test(k)) env[k] = v;
  return { ...env, NODE_ENV: "production", CONTENT_OVERRIDES: overridesFile, BUILD_DIRECTORY: buildDir };
}

function runBuild(overridesFile, buildDir) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, [cliPath(), "build"], { cwd: sourceDir(), env: buildEnv(overridesFile, buildDir), stdio: ["ignore", "pipe", "pipe"] });
    const onData = (chunk) => {
      for (const line of chunk.toString().split(/\r?\n/)) {
        // eslint-disable-next-line no-control-regex
        const clean = line.replace(/\u001b\[[0-9;]*m/g, "").trimEnd();
        if (clean && !/^\s*build\/(client|server)\/assets\//.test(clean)) build.log.push(clean);
      }
      if (build.log.length > 400) build.log.splice(0, build.log.length - 400);
    };
    child.stdout.on("data", onData);
    child.stderr.on("data", onData);
    const timer = setTimeout(() => { child.kill("SIGKILL"); reject(new Error("The build took too long and was stopped.")); }, BUILD_TIMEOUT_MS);
    child.on("error", (err) => { clearTimeout(timer); reject(err); });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolvePromise();
      else reject(new Error(`The build failed (exit code ${code}). See the build log for details.`));
    });
  });
}

/** Copies a finished build into a new release and switches `current` to it in one step. */
async function deploy(fromDir, id) {
  for (const page of ["index.html", "__spa-fallback.html", "services/index.html"]) {
    if (!existsSync(join(fromDir, page))) throw new Error(`The build is incomplete (missing ${page}).`);
  }
  const root = siteDir();
  if (!root) {
    // Local preview: replace build/client, which scripts/serve.mjs serves.
    const live = join(sourceDir(), "build", "client");
    const old = `${live}.old-${id}`;
    await mkdir(join(live, ".."), { recursive: true });
    if (existsSync(live)) await rename(live, old);
    await cp(fromDir, live, { recursive: true });
    await rm(old, { recursive: true, force: true });
    return;
  }
  const releases = join(root, "releases");
  const dest = join(releases, id);
  await mkdir(releases, { recursive: true });
  await rm(dest, { recursive: true, force: true });
  await cp(fromDir, dest, { recursive: true });

  const current = join(root, "current");
  const tmp = join(root, `current.${id}.tmp`);
  await rm(tmp, { force: true });
  await symlink(dest, tmp, "junction");
  try {
    await rename(tmp, current); // atomic on Linux: requests see the old or the new site, never neither
  } catch {
    await rm(current, { recursive: false, force: true }).catch(() => {});
    await rename(tmp, current);
  }

  // Keep the newest releases (and whatever `current` points at).
  const live = await readlink(current).catch(() => dest);
  const old = (await readdir(releases)).sort().reverse().slice(RELEASES_KEEP);
  await Promise.all(old.filter((n) => resolve(releases, n) !== resolve(live)).map((n) => rm(join(releases, n), { recursive: true, force: true })));
  siteReady = true;
}

const newId = () => new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");

/**
 * Builds into its own folder (SOURCE_DIR/.publish/<id>), never build/, so a
 * failed or half-finished build cannot reach the live site or the defaults.
 */
async function buildAndDeploy(overrides, id) {
  const file = join(contentDir(), `.build-${id}.json`);
  const out = join(sourceDir(), ".publish", id);
  await writeJson(file, overrides);
  try {
    await runBuild(file, out);
    await deploy(join(out, "client"), id);
  } finally {
    await rm(file, { force: true });
    await rm(out, { recursive: true, force: true });
  }
}

/** Publishes the saved draft. Runs in the background; poll getContentState().build. */
export function publish(revision) {
  return exclusive(async () => {
    if (build.state === "building") return { status: 409, error: "A publish is already in progress." };
    if (!publishingAvailable()) return { status: 503, error: "Publishing is not available on this server (the site source is missing)." };
    const draft = await readDraft();
    if (revision !== draft.revision) return { status: 409, error: "The draft changed since you loaded it. Reload and try again." };
    const { value, errors } = sanitizeOverrides(draft.overrides);
    if (errors.length) return { status: 422, error: "The draft has problems. Fix them and save before publishing.", errors };

    const id = newId();
    Object.assign(build, { state: "building", startedAt: new Date().toISOString(), finishedAt: null, error: null, versionId: id, log: [] });
    log("info", "content: publish started", { id });

    void (async () => {
      try {
        await buildAndDeploy(value, id);
        const version = { id, publishedAt: new Date().toISOString(), summary: summarize(value), overrides: value };
        await writeJson(join(files.history(), `${id}.json`), version);
        await writeJson(files.published(), { id, publishedAt: version.publishedAt, overrides: value });
        const old = (await readdir(files.history())).filter((n) => n.endsWith(".json")).sort().reverse().slice(HISTORY_KEEP);
        await Promise.all(old.map((n) => rm(join(files.history(), n), { force: true })));
        Object.assign(build, { state: "succeeded", finishedAt: new Date().toISOString() });
        log("info", "content: published", { id });
      } catch (err) {
        Object.assign(build, { state: "failed", finishedAt: new Date().toISOString(), error: err.message });
        log("error", "content: publish failed; the live site is unchanged", { id, reason: err.message });
      }
    })();
    return { status: 202, build: { ...build, log: [] } };
  });
}

/**
 * On start-up (Docker): make sure SITE_DIR/current exists, then rebuild with
 * the published edits so a new image (new code) still carries them. The
 * previous release keeps serving until the rebuild finishes.
 */
export async function initSite() {
  const root = siteDir();
  if (!root) return;
  const hasCurrent = await lstat(join(root, "current")).then(() => true, () => false);
  const published = await readJson(files.published(), EMPTY_PUBLISHED);
  const edited = Object.keys(published.overrides ?? {}).length > 0;
  try {
    if (!hasCurrent || !edited) await deploy(join(sourceDir(), "build", "client"), `${newId()}-base`);
    else siteReady = true;
    log("info", "content: site ready", { edits: edited });
  } catch (err) {
    log("error", "content: could not prepare the site", { reason: err.message });
  }
  if (edited) {
    const id = `${newId()}-startup`;
    Object.assign(build, { state: "building", startedAt: new Date().toISOString(), finishedAt: null, error: null, versionId: published.id, log: [] });
    try {
      await buildAndDeploy(sanitizeOverrides(published.overrides).value, id);
      Object.assign(build, { state: "succeeded", finishedAt: new Date().toISOString() });
      log("info", "content: rebuilt with published edits");
    } catch (err) {
      Object.assign(build, { state: "failed", finishedAt: new Date().toISOString(), error: `Start-up rebuild failed: ${err.message}` });
      log("error", "content: start-up rebuild failed; serving the previous release", { reason: err.message });
    }
  }
}
