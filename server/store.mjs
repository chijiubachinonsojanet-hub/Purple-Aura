/**
 * Enquiry store: every contact-form submission is kept in a JSON file so it
 * can be reviewed and tracked in the admin (/admin), independent of Brevo.
 *
 *   DATA_DIR (default ./data) / enquiries.json
 *
 * Writes are atomic (temp file + rename) and serialised through a promise
 * chain, so concurrent requests never interleave. The file is small
 * (a few thousand enquiries at most), so it is read once and kept in memory.
 */
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

export const STATUSES = ["new", "in-progress", "replied", "archived"];
const MAX_NOTES = 5000;

const dir = () => resolve(process.env.DATA_DIR?.trim() || "data");
const file = () => join(dir(), "enquiries.json");

let cache = null; // Enquiry[] (newest first)
let queue = Promise.resolve();

async function load() {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(await readFile(file(), "utf8"));
    cache = Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
    cache = [];
  }
  return cache;
}

async function persist() {
  await mkdir(dir(), { recursive: true });
  const tmp = `${file()}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(cache, null, 2), "utf8");
  await rename(tmp, file());
}

/** Runs `fn` with exclusive access to the list, then saves. */
function mutate(fn) {
  const run = queue.then(async () => {
    const list = await load();
    const result = fn(list);
    await persist();
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

export async function listEnquiries() {
  await queue;
  return load();
}

/** Saves a validated enquiry. `delivery`: "pending" | "sent" | "failed" | "dry-run". */
export function addEnquiry(contact, delivery = "pending") {
  const now = new Date().toISOString();
  const enquiry = {
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
    status: "new",
    delivery,
    notes: "",
    topic: contact.topic,
    name: contact.name,
    email: contact.email,
    phone: contact.phone,
    company: contact.company,
    website: contact.website,
    message: contact.message,
  };
  return mutate((list) => { list.unshift(enquiry); return enquiry; });
}

/** Applies allowed changes (status, notes, delivery). Returns the enquiry or null. */
export function updateEnquiry(id, changes) {
  return mutate((list) => {
    const e = list.find((x) => x.id === id);
    if (!e) return null;
    if (STATUSES.includes(changes.status)) e.status = changes.status;
    if (typeof changes.notes === "string") e.notes = changes.notes.slice(0, MAX_NOTES);
    if (typeof changes.delivery === "string") e.delivery = changes.delivery;
    e.updatedAt = new Date().toISOString();
    return e;
  });
}

export function deleteEnquiry(id) {
  return mutate((list) => {
    const i = list.findIndex((x) => x.id === id);
    if (i === -1) return false;
    list.splice(i, 1);
    return true;
  });
}

export const storePath = () => file();
