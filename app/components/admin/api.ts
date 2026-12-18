/**
 * Admin client: types and calls for the admin API (server/admin.mjs).
 * The session lives in an HttpOnly cookie, so nothing is stored in the browser.
 */
import type { ContentOverrides } from "~/lib/content-overrides";
import { topicByKey } from "~/lib/contact-form";

export type EnquiryStatus = "new" | "in-progress" | "replied" | "archived";
export type Delivery = "pending" | "sent" | "failed" | "dry-run";

export interface Enquiry {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: EnquiryStatus;
  delivery: Delivery;
  notes: string;
  topic: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  website: string;
  message: string;
}

export interface SystemStatus {
  brevo: {
    apiKey: boolean;
    senderEmail: boolean;
    recipient: string;
    listId: number | null;
    attributeMapping: boolean;
    sendConfirmation: boolean;
    dryRun: boolean;
  };
  security: { sessionSecretPersistent: boolean; allowedOrigins: number; trustProxy: boolean };
  storage: { path: string; enquiries: number };
  runtime: { node: string; uptimeSec: number };
}

export interface Session {
  configured: boolean;
  authenticated: boolean;
}

export interface BuildState {
  state: "idle" | "building" | "succeeded" | "failed";
  startedAt: string | null;
  finishedAt: string | null;
  error: string | null;
  versionId: string | null;
  log: string[];
}

export interface DraftState { revision: number; updatedAt: string | null; overrides: ContentOverrides }

export interface ContentState {
  draft: DraftState;
  published: { id: string | null; publishedAt: string | null; overrides: ContentOverrides };
  history: { id: string; publishedAt: string; summary: string }[];
  build: BuildState;
  publishing: { available: boolean; mode: "release" | "in-place" };
}

export class ApiError extends Error {
  status: number;
  /** Field-level problems (validation). */
  details: string[];
  constructor(status: number, message: string, details: string[] = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function call<T>(path: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  let res: Response;
  try {
    res = await fetch(`/api/admin${path}`, {
      ...rest,
      credentials: "same-origin",
      headers: { Accept: "application/json", ...(json !== undefined && { "Content-Type": "application/json" }) },
      body: json !== undefined ? JSON.stringify(json) : undefined,
    });
  } catch {
    throw new ApiError(0, "Could not reach the server. Check your connection and try again.");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body.error ?? `Request failed (${res.status}).`, Array.isArray(body.errors) ? body.errors : []);
  return body as T;
}

export const adminApi = {
  session: () => call<Session>("/session"),
  login: (password: string) => call<{ ok: true }>("/login", { method: "POST", json: { password } }),
  logout: () => call<{ ok: true }>("/logout", { method: "POST", json: {} }),
  enquiries: () => call<{ enquiries: Enquiry[] }>("/enquiries").then((r) => r.enquiries),
  update: (id: string, changes: Partial<Pick<Enquiry, "status" | "notes">>) =>
    call<{ enquiry: Enquiry }>(`/enquiries/${id}`, { method: "PATCH", json: changes }).then((r) => r.enquiry),
  remove: (id: string) => call<{ ok: true }>(`/enquiries/${id}`, { method: "DELETE" }),
  status: () => call<SystemStatus>("/status"),
  content: () => call<ContentState>("/content"),
  saveDraft: (revision: number, overrides: ContentOverrides) =>
    call<{ draft: DraftState }>("/content/draft", { method: "PUT", json: { revision, overrides } }).then((r) => r.draft),
  publish: (revision: number) => call<{ build: BuildState }>("/content/publish", { method: "POST", json: { revision } }),
  restore: (id: string) => call<{ draft: DraftState }>("/content/restore", { method: "POST", json: { id } }).then((r) => r.draft),
};

/* ---------------------------------------------------------------- display */

export const STATUS_META: Record<EnquiryStatus, { label: string; className: string; dot: string }> = {
  new: { label: "New", className: "bg-aura-100 text-aura-800", dot: "bg-aura-600" },
  "in-progress": { label: "In progress", className: "bg-gold-200 text-gold-700", dot: "bg-gold-500" },
  replied: { label: "Replied", className: "bg-success/10 text-success", dot: "bg-success" },
  archived: { label: "Archived", className: "border border-line text-ink-500", dot: "bg-ink-300" },
};
export const STATUS_ORDER: EnquiryStatus[] = ["new", "in-progress", "replied", "archived"];

export const DELIVERY_LABEL: Record<Delivery, string> = {
  pending: "Sending",
  sent: "Emailed via Brevo",
  failed: "Email not sent",
  "dry-run": "Dry run (not emailed)",
};

export const topicLabel = (key: string) => topicByKey(key)?.label ?? "Not specified";

const DAY = 86_400_000;

export function formatDate(iso: string, withTime = false) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime && { hour: "2-digit", minute: "2-digit" }),
  }).format(new Date(iso));
}

/** "Just now", "3h ago", "Yesterday", "4 days ago", then a date. */
export function timeAgo(iso: string, now = Date.now()) {
  const diff = now - new Date(iso).getTime();
  if (diff < 60_000) return "Just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < DAY) return `${Math.floor(diff / 3_600_000)}h ago`;
  if (diff < 2 * DAY) return "Yesterday";
  if (diff < 7 * DAY) return `${Math.floor(diff / DAY)} days ago`;
  return formatDate(iso);
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")).toUpperCase() || "?";
}

/** CSV export. Cells that a spreadsheet would run as a formula are neutralised. */
export function enquiriesToCsv(list: Enquiry[]) {
  const cols: [string, (e: Enquiry) => string][] = [
    ["Received", (e) => e.createdAt],
    ["Status", (e) => STATUS_META[e.status].label],
    ["Topic", (e) => topicLabel(e.topic)],
    ["Name", (e) => e.name],
    ["Company", (e) => e.company],
    ["Email", (e) => e.email],
    ["Phone", (e) => e.phone],
    ["Website", (e) => e.website],
    ["Message", (e) => e.message],
    ["Notes", (e) => e.notes],
    ["Email delivery", (e) => DELIVERY_LABEL[e.delivery]],
  ];
  const cell = (v: string) => {
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  return [cols.map(([h]) => cell(h)).join(","), ...list.map((e) => cols.map(([, f]) => cell(f(e))).join(","))].join("\r\n");
}

export function downloadFile(name: string, content: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob(["﻿", content], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
