import { useState } from "react";
import { ChevronDown, RotateCcw } from "lucide-react";
import { LinesInput, TextArea, TextInput, useContentEditor, withServices } from "~/components/admin/content-editor";
import { serviceIcons } from "~/components/services/serviceIcons";
import { AdminButton, Pill } from "~/components/admin/ui";
import { defaultServices } from "~/content/services";
import { cn } from "~/lib/cn";
import type { Service } from "~/types/content";

export default function EditServices() {
  const { effective, update } = useContentEditor();
  const [open, setOpen] = useState<string | null>(effective.services[0]?.key ?? null);

  const setService = (key: string, patch: Partial<Service>) =>
    update((o) => withServices(o, effective.services.map((s) => (s.key === key ? { ...s, ...patch } : s))));

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-500">
        The five service lines are fixed (each has its own icon and section on the Services page); their wording is yours to edit.
        Packages and prices are under <strong className="text-ink-700">Pricing</strong>.
      </p>
      {effective.services.map((s) => {
        const base = defaultServices.find((d) => d.key === s.key)!;
        const edited = JSON.stringify(base) !== JSON.stringify(s);
        const isOpen = open === s.key;
        const Icon = serviceIcons[s.key];
        const diff = <K extends keyof Service>(k: K) => JSON.stringify(s[k] ?? "") !== JSON.stringify(base[k] ?? "");
        return (
          <section key={s.key} className="overflow-hidden rounded-lg border border-line bg-ivory-50 shadow-hairline">
            <h2>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : s.key)}
                className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-ivory-100 md:px-6"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-md bg-aura-50 text-aura-600">
                  {Icon && <Icon aria-hidden className="size-5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-sans text-[0.9375rem] font-semibold text-ink-900">{s.name}</span>
                  <span className="block truncate text-[0.8125rem] text-ink-500">{s.summary}</span>
                </span>
                {edited && <Pill tone="warn">Edited</Pill>}
                <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-ink-500 transition-transform", isOpen && "rotate-180")} />
              </button>
            </h2>
            {isOpen && (
              <div className="grid gap-5 border-t border-line px-5 py-6 md:px-6">
                <TextInput label="Name" value={s.name} onChange={(v) => setService(s.key, { name: v })} maxLength={80} changed={diff("name")} />
                <TextArea label="Summary" value={s.summary} onChange={(v) => setService(s.key, { summary: v })} rows={3} maxLength={400}
                  hint="The business problem this service solves, in one or two sentences." changed={diff("summary")} />
                <LinesInput label="Services included" value={s.deliverables} onChange={(v) => setService(s.key, { deliverables: v })}
                  rows={6} changed={diff("deliverables")} hint="Listed under “Services include”. One per line; leave empty to hide." />
                <div className="grid gap-5 sm:grid-cols-[14rem_minmax(0,1fr)]">
                  <TextInput label="Pricing label" value={s.pricing ?? ""} onChange={(v) => setService(s.key, { pricing: v })}
                    placeholder="Project-based" hint="Used when the service has no packages." changed={diff("pricing")} />
                  <TextInput label="Pricing note" value={s.pricingNote ?? ""} onChange={(v) => setService(s.key, { pricingNote: v })}
                    placeholder="How quotes are produced" changed={diff("pricingNote")} />
                </div>
                <LinesInput label="Notes (fine print)" value={s.notes ?? []} onChange={(v) => setService(s.key, { notes: v })}
                  rows={3} changed={diff("notes")} hint="Shown under the service’s packages. One per line." />
                {edited && (
                  <div className="flex justify-end">
                    <AdminButton size="sm" variant="ghost" icon={RotateCcw}
                      onClick={() => update((o) => withServices(o, effective.services.map((x) => (x.key === s.key ? base : x))))}>
                      Reset this service to the code default
                    </AdminButton>
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
