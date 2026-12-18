/**
 * Editable content: the layer of admin edits applied on top of the defaults
 * in app/config/site.ts and app/content/*.
 *
 * Code holds the defaults. The admin stores only what differs from them
 * ("overrides"), so code changes to anything not edited in the admin still
 * come through. Overrides are validated here, by the same rules, in the
 * browser (admin forms) and on the server (server/content.mjs, which runs
 * this file directly with Node's TypeScript support). Keep it free of
 * runtime imports and use only erasable TypeScript syntax.
 *
 * All values are plain text. Links must be http(s). Nothing is rendered as HTML.
 */
import type { SiteConfig, SocialKey } from "~/config/site";
import type { PriceBasis, Project, ProjectCategoryKey, RateCardItem, Service, ServiceKey } from "~/types/content";

/* ------------------------------------------------------------------ shape */

export interface SiteFields {
  tagline: string;
  description: string;
  url: string;
  email: string;
  phone: string;
  location: string;
  discoveryCallUrl: string;
  ogImage: string;
  founderName: string;
  founderRole: string;
  social: Record<SocialKey, string>;
}

export const SERVICE_FIELDS = ["name", "summary", "idealFor", "deliverables", "pricing", "pricingNote", "notes"] as const;
export type ServiceFields = Pick<Service, (typeof SERVICE_FIELDS)[number]>;

export const PROJECT_FIELDS = [
  "title", "client", "summary", "year", "category", "industry", "overview",
  "deliverables", "objectives", "workCompleted", "stack", "liveUrl", "featured", "order",
] as const;
export type ProjectFields = Pick<Project, (typeof PROJECT_FIELDS)[number]>;

export interface ContentOverrides {
  site?: Partial<Omit<SiteFields, "social">> & { social?: Partial<Record<SocialKey, string>> };
  services?: Partial<Record<ServiceKey, Partial<ServiceFields>>>;
  /** When present, replaces the whole rate card. */
  rateCard?: RateCardItem[];
  projects?: Record<string, Partial<ProjectFields>>;
}

export const SOCIAL_KEYS: SocialKey[] = ["linkedin", "facebook", "instagram", "x", "github"];
export const SERVICE_KEYS: ServiceKey[] = [
  "website-development", "custom-applications", "technical-auditing", "business-automation", "additional-services",
];
export const CATEGORY_KEYS: ProjectCategoryKey[] = ["business-websites", "ecommerce", "blog-technical-seo"];
export const PRICE_BASES: PriceBasis[] = ["fixed", "from", "per-hour", "per-day", "per-month"];

/* ------------------------------------------------------------- validation */

type Errors = string[];
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

function text(v: unknown, label: string, e: Errors, max = 300, required = false): string | undefined {
  if (v === undefined) return undefined;
  if (typeof v !== "string") { e.push(`${label}: must be text.`); return undefined; }
  // Single paragraph: collapse whitespace; strip control characters.
  const s = v.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
  if (required && !s) { e.push(`${label} cannot be empty.`); return undefined; }
  if (s.length > max) { e.push(`${label}: keep it under ${max} characters.`); return undefined; }
  return s;
}

function list(v: unknown, label: string, e: Errors, maxItems = 40, max = 300): string[] | undefined {
  if (v === undefined) return undefined;
  if (!Array.isArray(v)) { e.push(`${label}: must be a list.`); return undefined; }
  const items = v.map((x, i) => text(x, `${label} (item ${i + 1})`, e, max)).filter((x): x is string => !!x);
  if (items.length > maxItems) { e.push(`${label}: at most ${maxItems} items.`); return undefined; }
  return items;
}

/** "" (cleared) or an absolute http(s) URL. */
export function isWebUrl(s: string) {
  try {
    const u = new URL(s);
    return (u.protocol === "https:" || u.protocol === "http:") && !!u.hostname.includes(".");
  } catch {
    return false;
  }
}

function url(v: unknown, label: string, e: Errors): string | undefined {
  const s = text(v, label, e, 500);
  if (s === undefined || s === "") return s;
  if (!isWebUrl(s)) { e.push(`${label}: enter a full web address starting with https://`); return undefined; }
  return s;
}

/** A site path ("/images/…") or a full web address. */
function pathOrUrl(v: unknown, label: string, e: Errors): string | undefined {
  const s = text(v, label, e, 500);
  if (s === undefined || s === "") return s;
  if (/^\/(?!\/)[\w\-./]+$/.test(s) || isWebUrl(s)) return s;
  e.push(`${label}: enter a path like /images/brand/share.png, or a full https:// address.`);
  return undefined;
}

function email(v: unknown, label: string, e: Errors): string | undefined {
  const s = text(v, label, e, 254);
  if (s === undefined || s === "") return s;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) { e.push(`${label}: enter a valid email address.`); return undefined; }
  return s.toLowerCase();
}

function int(v: unknown, label: string, e: Errors, min: number, max: number): number | null | undefined {
  if (v === undefined || v === null || v === "") return v === undefined ? undefined : null;
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n) || n < min || n > max) { e.push(`${label}: enter a number from ${min} to ${max}.`); return undefined; }
  return Math.round(n);
}

function oneOf<T extends string>(v: unknown, allowed: readonly T[], label: string, e: Errors): T | undefined {
  if (v === undefined) return undefined;
  if (typeof v === "string" && (allowed as readonly string[]).includes(v)) return v as T;
  e.push(`${label}: choose one of the listed options.`);
  return undefined;
}

const set = <T extends object, K extends keyof T>(o: T, k: K, v: T[K] | undefined) => { if (v !== undefined) o[k] = v; };

function sanitizeSite(v: unknown, e: Errors): ContentOverrides["site"] {
  if (!isObj(v)) return undefined;
  const o: NonNullable<ContentOverrides["site"]> = {};
  set(o, "tagline", text(v.tagline, "Tagline", e, 120, true));
  set(o, "description", text(v.description, "Site description", e, 400, true));
  set(o, "url", url(v.url, "Website address", e)?.replace(/\/+$/, ""));
  set(o, "email", email(v.email, "Contact email", e));
  set(o, "phone", text(v.phone, "Phone", e, 40));
  if (o.phone && !/^\+?[\d\s().-]{7,}$/.test(o.phone)) { e.push("Phone: use digits, spaces, brackets and +."); delete o.phone; }
  set(o, "location", text(v.location, "Location", e, 120));
  set(o, "discoveryCallUrl", url(v.discoveryCallUrl, "Booking link", e));
  set(o, "ogImage", pathOrUrl(v.ogImage, "Social share image", e));
  set(o, "founderName", text(v.founderName, "Founder name", e, 100));
  set(o, "founderRole", text(v.founderRole, "Founder role", e, 100));
  if (isObj(v.social)) {
    const social: Partial<Record<SocialKey, string>> = {};
    for (const k of SOCIAL_KEYS) set(social, k, url(v.social[k], `Social link (${k})`, e));
    if (Object.keys(social).length) o.social = social;
  }
  return Object.keys(o).length ? o : undefined;
}

function sanitizeService(v: unknown, name: string, e: Errors): Partial<ServiceFields> | undefined {
  if (!isObj(v)) return undefined;
  const o: Partial<ServiceFields> = {};
  set(o, "name", text(v.name, `${name}: name`, e, 80, true));
  set(o, "summary", text(v.summary, `${name}: summary`, e, 400, true));
  set(o, "idealFor", text(v.idealFor, `${name}: ideal for`, e, 200));
  set(o, "deliverables", list(v.deliverables, `${name}: services included`, e));
  set(o, "pricing", text(v.pricing, `${name}: pricing label`, e, 60));
  set(o, "pricingNote", text(v.pricingNote, `${name}: pricing note`, e, 400));
  set(o, "notes", list(v.notes, `${name}: notes`, e, 10, 500));
  return Object.keys(o).length ? o : undefined;
}

function sanitizePackage(v: unknown, i: number, e: Errors): RateCardItem | undefined {
  const label = `Package ${i + 1}`;
  if (!isObj(v)) { e.push(`${label}: invalid.`); return undefined; }
  const name = text(v.name, `${label}: name`, e, 100, true);
  const at = name ? `“${name}”` : label;
  const id = text(v.id, `${at}: id`, e, 60, true);
  if (id && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) e.push(`${at}: id must be lowercase words joined by hyphens.`);
  const item: RateCardItem = {
    id: id ?? "",
    service: oneOf(v.service, SERVICE_KEYS, `${at}: service`, e) ?? "website-development",
    name: name ?? "",
    description: text(v.description, `${at}: description`, e, 600, true) ?? "",
    inclusions: list(v.inclusions, `${at}: inclusions`, e, 40) ?? [],
    price: null,
  };
  if (isObj(v.price)) {
    const amount = int(v.price.amount, `${at}: price`, e, 1, 100_000_000);
    const currency = text(v.price.currency, `${at}: currency`, e, 3, true);
    if (currency && !/^[A-Z]{3}$/.test(currency)) e.push(`${at}: currency must be a 3-letter code such as USD or NGN.`);
    const basis = oneOf(v.price.basis, PRICE_BASES, `${at}: price basis`, e);
    if (typeof amount === "number" && currency && basis) item.price = { amount, currency, basis };
    else if (amount === null) e.push(`${at}: enter a price, or choose “Priced on request”.`);
  } else if (v.price !== null && v.price !== undefined) e.push(`${at}: invalid price.`);
  set(item, "timeline", text(v.timeline, `${at}: timeline`, e, 60) || undefined);
  if (v.highlighted === true) item.highlighted = true;
  set(item, "highlightLabel", text(v.highlightLabel, `${at}: highlight label`, e, 60) || undefined);
  set(item, "inclusionsTitle", text(v.inclusionsTitle, `${at}: inclusions heading`, e, 60) || undefined);
  if (isObj(v.extra)) {
    const title = text(v.extra.title, `${at}: extra block title`, e, 100);
    const body = text(v.extra.body, `${at}: extra block text`, e, 600);
    if (title && body) item.extra = { title, body };
  }
  const notes = list(v.notes, `${at}: notes`, e, 10, 500);
  if (notes?.length) item.notes = notes;
  return item;
}

function sanitizeProject(v: unknown, slug: string, e: Errors): Partial<ProjectFields> | undefined {
  if (!isObj(v)) return undefined;
  const at = `Project ${slug}`;
  const o: Partial<ProjectFields> = {};
  set(o, "title", text(v.title, `${at}: title`, e, 120, true));
  set(o, "client", text(v.client, `${at}: client`, e, 120));
  set(o, "summary", text(v.summary, `${at}: summary`, e, 400, true));
  const year = int(v.year, `${at}: year`, e, 1990, 2100);
  if (year !== undefined) (o as Record<string, unknown>).year = year;
  set(o, "category", oneOf(v.category, CATEGORY_KEYS, `${at}: category`, e));
  set(o, "industry", text(v.industry, `${at}: industry`, e, 120));
  set(o, "overview", text(v.overview, `${at}: overview`, e, 2000));
  set(o, "deliverables", list(v.deliverables, `${at}: services delivered`, e));
  set(o, "objectives", list(v.objectives, `${at}: objectives`, e, 20, 400));
  set(o, "workCompleted", list(v.workCompleted, `${at}: work completed`, e, 30, 400));
  set(o, "stack", list(v.stack, `${at}: technologies`, e, 30, 60));
  set(o, "liveUrl", url(v.liveUrl, `${at}: live site`, e));
  if (typeof v.featured === "boolean") o.featured = v.featured;
  const order = int(v.order, `${at}: display order`, e, 0, 999);
  if (order !== undefined) (o as Record<string, unknown>).order = order;
  return Object.keys(o).length ? o : undefined;
}

/** Validates untrusted overrides. Unknown keys are dropped; problems are listed in `errors`. */
export function sanitizeOverrides(input: unknown): { value: ContentOverrides; errors: string[] } {
  const e: Errors = [];
  const value: ContentOverrides = {};
  if (!isObj(input)) return { value, errors: input === undefined || input === null ? [] : ["Invalid content."] };

  const site = sanitizeSite(input.site, e);
  if (site) value.site = site;

  if (isObj(input.services)) {
    const services: NonNullable<ContentOverrides["services"]> = {};
    for (const k of SERVICE_KEYS) {
      const s = sanitizeService(input.services[k], k, e);
      if (s) services[k] = s;
    }
    if (Object.keys(services).length) value.services = services;
  }

  if (input.rateCard !== undefined) {
    if (!Array.isArray(input.rateCard) || input.rateCard.length > 40) e.push("Rate card: at most 40 packages.");
    else {
      const items = input.rateCard.map((p, i) => sanitizePackage(p, i, e)).filter((p): p is RateCardItem => !!p);
      const ids = items.map((p) => p.id);
      const dupe = ids.find((id, i) => ids.indexOf(id) !== i);
      if (dupe) e.push(`Rate card: two packages share the id “${dupe}”.`);
      value.rateCard = items;
    }
  }

  if (isObj(input.projects)) {
    const projects: NonNullable<ContentOverrides["projects"]> = {};
    for (const [slug, p] of Object.entries(input.projects).slice(0, 200)) {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) continue;
      const clean = sanitizeProject(p, slug, e);
      if (clean) projects[slug] = clean;
    }
    if (Object.keys(projects).length) value.projects = projects;
  }

  return { value, errors: e };
}

/* ----------------------------------------------------------------- apply */

const blankToUndefined = <T extends object>(o: T): T => {
  const out = { ...o } as Record<string, unknown>;
  for (const [k, v] of Object.entries(out)) if (v === "" || v === null) out[k] = undefined;
  return out as T;
};

export function siteFields(site: SiteConfig): SiteFields {
  return {
    tagline: site.tagline, description: site.description, url: site.url,
    email: site.contact.email, phone: site.contact.phone, location: site.contact.location,
    discoveryCallUrl: site.discoveryCallUrl, ogImage: site.ogImage,
    founderName: site.founder.name, founderRole: site.founder.role, social: { ...site.social },
  };
}

export function applySite(base: SiteConfig, o?: ContentOverrides["site"]): SiteConfig {
  if (!o) return base;
  const f = { ...siteFields(base), ...o, social: { ...base.social, ...o.social } };
  return {
    ...base,
    tagline: f.tagline, description: f.description, url: f.url,
    contact: { email: f.email, phone: f.phone, location: f.location },
    discoveryCallUrl: f.discoveryCallUrl, ogImage: f.ogImage,
    founder: { ...base.founder, name: f.founderName, role: f.founderRole },
    social: f.social,
  };
}

export function applyServices(base: Service[], o?: ContentOverrides["services"]): Service[] {
  if (!o) return base;
  return base.map((s) => {
    const edit = o[s.key];
    if (!edit) return s;
    const merged = blankToUndefined({ ...s, ...edit });
    return { ...merged, deliverables: merged.deliverables ?? [], notes: merged.notes?.length ? merged.notes : undefined };
  });
}

export const applyRateCard = (base: RateCardItem[], o?: ContentOverrides["rateCard"]) => o ?? base;

export function applyProjects(base: Project[], o?: ContentOverrides["projects"]): Project[] {
  if (!o) return base;
  return base.map((p) => {
    const edit = o[p.slug];
    return edit ? { ...blankToUndefined({ ...p, ...edit }), deliverables: edit.deliverables ?? p.deliverables } : p;
  });
}

/* ------------------------------------------------------------------ diff */

/** Empty string, null, undefined and [] all mean "nothing". */
const norm = (v: unknown) => (v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0) ? null : v);
const same = (a: unknown, b: unknown) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));

/** Overrides needed to turn `base` into `edited`: only the fields that differ. */
export function diffSite(base: SiteFields, edited: SiteFields): ContentOverrides["site"] {
  const o: Record<string, unknown> = {};
  for (const k of Object.keys(base) as (keyof SiteFields)[]) {
    if (k === "social") continue;
    if (!same(base[k], edited[k])) o[k] = edited[k];
  }
  const social: Partial<Record<SocialKey, string>> = {};
  for (const k of SOCIAL_KEYS) if (!same(base.social[k], edited.social[k])) social[k] = edited.social[k];
  if (Object.keys(social).length) o.social = social;
  return Object.keys(o).length ? (o as ContentOverrides["site"]) : undefined;
}

export function diffServices(base: Service[], edited: Service[]): ContentOverrides["services"] {
  const out: NonNullable<ContentOverrides["services"]> = {};
  for (const s of base) {
    const e = edited.find((x) => x.key === s.key);
    if (!e) continue;
    const o: Record<string, unknown> = {};
    for (const k of SERVICE_FIELDS) if (!same(s[k], e[k])) o[k] = e[k] ?? "";
    if (Object.keys(o).length) out[s.key] = o as Partial<ServiceFields>;
  }
  return Object.keys(out).length ? out : undefined;
}

export const diffRateCard = (base: RateCardItem[], edited: RateCardItem[]) =>
  JSON.stringify(base) === JSON.stringify(edited) ? undefined : edited;

export function diffProjects(base: Project[], edited: Project[]): ContentOverrides["projects"] {
  const out: NonNullable<ContentOverrides["projects"]> = {};
  for (const p of base) {
    const e = edited.find((x) => x.slug === p.slug);
    if (!e) continue;
    const o: Record<string, unknown> = {};
    for (const k of PROJECT_FIELDS) if (!same(p[k], e[k])) o[k] = e[k] ?? (k === "year" || k === "order" ? null : k === "featured" ? false : "");
    if (Object.keys(o).length) out[p.slug] = o as Partial<ProjectFields>;
  }
  return Object.keys(out).length ? out : undefined;
}
