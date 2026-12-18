/**
 * Content editor: shared state for /admin/content/* and the form controls
 * its pages use. Edits are kept as a local working copy of the draft
 * overrides; "Save draft" stores them, "Publish" rebuilds the live site.
 */
import { createContext, useContext, useEffect, useId, useState, type ReactNode } from "react";
import { defaultSite, type SiteConfig } from "~/config/site";
import { defaultProjects } from "~/content/projects";
import { defaultRateCard, defaultServices } from "~/content/services";
import {
  applyProjects, applyRateCard, applyServices, applySite, diffProjects, diffRateCard, diffServices, diffSite,
  siteFields, type ContentOverrides, type SiteFields,
} from "~/lib/content-overrides";
import { cn } from "~/lib/cn";
import type { Project, RateCardItem, Service } from "~/types/content";
import type { ContentState } from "./api";

export interface Effective {
  site: SiteConfig;
  services: Service[];
  rateCard: RateCardItem[];
  projects: Project[];
}

export function effectiveContent(o: ContentOverrides): Effective {
  return {
    site: applySite(defaultSite, o.site),
    services: applyServices(defaultServices, o.services),
    rateCard: applyRateCard(defaultRateCard, o.rateCard),
    projects: applyProjects(defaultProjects, o.projects),
  };
}

const prune = (o: ContentOverrides): ContentOverrides =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as ContentOverrides;

export const withSite = (o: ContentOverrides, fields: SiteFields) => prune({ ...o, site: diffSite(siteFields(defaultSite), fields) });
export const withServices = (o: ContentOverrides, list: Service[]) => prune({ ...o, services: diffServices(defaultServices, list) });
export const withRateCard = (o: ContentOverrides, list: RateCardItem[]) => prune({ ...o, rateCard: diffRateCard(defaultRateCard, list) });
export const withProjects = (o: ContentOverrides, list: Project[]) => prune({ ...o, projects: diffProjects(defaultProjects, list) });

/** Stable comparison (key order independent). */
export function sameContent(a: ContentOverrides, b: ContentOverrides) {
  const sort = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(sort)
      : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sort((v as Record<string, unknown>)[k])]))
        : v;
  return JSON.stringify(sort(prune(a))) === JSON.stringify(sort(prune(b)));
}

export interface ContentEditor {
  state: ContentState;
  working: ContentOverrides;
  effective: Effective;
  update: (fn: (o: ContentOverrides) => ContentOverrides) => void;
  /** Problems in the working copy (same rules as the server). */
  errors: string[];
  dirty: boolean;
  /** Copies a version ("defaults", "published" or a history id) into the draft. */
  restore: (id: string) => Promise<void>;
}

export const ContentEditorContext = createContext<ContentEditor | null>(null);

export function useContentEditor() {
  const ctx = useContext(ContentEditorContext);
  if (!ctx) throw new Error("useContentEditor must be used inside the content layout");
  return ctx;
}

/* ------------------------------------------------------------- controls */

const control =
  "w-full rounded-md border border-line bg-ivory-50 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-300 transition-[border-color,box-shadow] duration-200 hover:border-aura-200 focus:border-aura-500 focus:ring-4 focus:ring-aura-100 focus:outline-none";

export function Field({ label, hint, children, className, changed }: {
  label: string; hint?: ReactNode; children: (id: string) => ReactNode; className?: string; changed?: boolean;
}) {
  const id = useId();
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="flex items-center gap-2 text-[0.8125rem] font-semibold text-ink-700">
        {label}
        {changed && <span className="rounded-full bg-gold-200 px-1.5 py-px text-[0.625rem] font-bold tracking-wide text-gold-700 uppercase">Edited</span>}
      </label>
      {children(id)}
      {hint && <p className="text-xs text-ink-500">{hint}</p>}
    </div>
  );
}

export function TextInput({ label, hint, value, onChange, placeholder, type = "text", className, changed, maxLength }: {
  label: string; hint?: ReactNode; value: string; onChange: (v: string) => void; placeholder?: string;
  type?: "text" | "url" | "email" | "tel" | "number"; className?: string; changed?: boolean; maxLength?: number;
}) {
  return (
    <Field label={label} hint={hint} className={className} changed={changed}>
      {(id) => (
        <input id={id} type={type} value={value} placeholder={placeholder} maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)} className={control} />
      )}
    </Field>
  );
}

export function TextArea({ label, hint, value, onChange, rows = 3, placeholder, className, changed, maxLength }: {
  label: string; hint?: ReactNode; value: string; onChange: (v: string) => void; rows?: number; placeholder?: string;
  className?: string; changed?: boolean; maxLength?: number;
}) {
  return (
    <Field label={label} hint={hint} className={className} changed={changed}>
      {(id) => (
        <textarea id={id} rows={rows} value={value} placeholder={placeholder} maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)} className={cn(control, "resize-y leading-relaxed")} />
      )}
    </Field>
  );
}

/** A list edited as text, one item per line. */
export function LinesInput({ label, hint, value, onChange, rows = 5, className, changed }: {
  label: string; hint?: ReactNode; value: string[]; onChange: (v: string[]) => void; rows?: number; className?: string; changed?: boolean;
}) {
  const [text, setText] = useState(value.join("\n"));
  const parse = (t: string) => t.split("\n").map((s) => s.trim()).filter(Boolean);
  // Follow outside changes (restore, discard) without disturbing typing.
  useEffect(() => {
    if (JSON.stringify(parse(text)) !== JSON.stringify(value)) setText(value.join("\n"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <Field label={label} changed={changed} className={className}
      hint={<>{hint ?? "One item per line."} <span className="tabular-nums">{value.length} {value.length === 1 ? "item" : "items"}</span></>}>
      {(id) => (
        <textarea id={id} rows={rows} value={text}
          onChange={(e) => { setText(e.target.value); onChange(parse(e.target.value)); }}
          className={cn(control, "resize-y leading-relaxed")} />
      )}
    </Field>
  );
}

export function SelectInput<T extends string>({ label, hint, value, onChange, options, className, changed }: {
  label: string; hint?: ReactNode; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; className?: string; changed?: boolean;
}) {
  return (
    <Field label={label} hint={hint} className={className} changed={changed}>
      {(id) => (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className={control}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}
    </Field>
  );
}

export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn("relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors", checked ? "bg-aura-700" : "bg-ink-300")}
      >
        <span className={cn("absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform", checked && "translate-x-4")} />
      </button>
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-[0.8125rem] font-semibold text-ink-700">{label}</span>
        {hint && <span className="block text-xs text-ink-500">{hint}</span>}
      </label>
    </div>
  );
}

/** Group of fields with a heading. */
export function FormSection({ title, description, children, action }: { title: string; description?: ReactNode; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="grid gap-6 border-b border-line py-8 first:pt-0 last:border-0 last:pb-0 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
      <div>
        <h2 className="font-sans text-[0.9375rem] font-semibold text-ink-900">{title}</h2>
        {description && <p className="mt-1 text-[0.8125rem] text-ink-500">{description}</p>}
        {action && <div className="mt-4">{action}</div>}
      </div>
      <div className="grid min-w-0 gap-5">{children}</div>
    </section>
  );
}
