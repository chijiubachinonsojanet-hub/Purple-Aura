import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Copy, Plus, RotateCcw, Star, Trash2 } from "lucide-react";
import {
  LinesInput, SelectInput, TextArea, TextInput, Toggle, useContentEditor, withRateCard,
} from "~/components/admin/content-editor";
import { AdminButton, Pill } from "~/components/admin/ui";
import { defaultRateCard } from "~/content/services";
import { PRICE_BASES } from "~/lib/content-overrides";
import { cn } from "~/lib/cn";
import { formatPrice } from "~/lib/format";
import type { PriceBasis, RateCardItem, ServiceKey } from "~/types/content";

const BASIS_LABEL: Record<PriceBasis, string> = {
  fixed: "Fixed price", from: "Starting from", "per-hour": "Per hour", "per-day": "Per day", "per-month": "Per month",
};
const newId = () => `package-${Date.now().toString(36)}`;

export default function EditPricing() {
  const { effective, update } = useContentEditor();
  const items = effective.rateCard;
  const [open, setOpen] = useState<string | null>(null);
  const serviceOptions = effective.services.map((s) => ({ value: s.key, label: s.name }));

  const setAll = (list: RateCardItem[]) => update((o) => withRateCard(o, list));
  const setItem = (id: string, patch: Partial<RateCardItem>) => setAll(items.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const move = (i: number, by: number) => {
    const list = [...items];
    const [it] = list.splice(i, 1);
    list.splice(i + by, 0, it!);
    setAll(list);
  };
  const add = (from?: RateCardItem) => {
    const item: RateCardItem = from
      ? { ...structuredClone(from), id: newId(), name: `${from.name} (copy)`, highlighted: false }
      : { id: newId(), service: "website-development", name: "New package", description: "", inclusions: [], price: { amount: 0, currency: "USD", basis: "fixed" } };
    setAll([...items, item]);
    setOpen(item.id);
  };
  const edited = JSON.stringify(items) !== JSON.stringify(defaultRateCard);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-500">Packages appear on the Services page under their service, in this order.</p>
        <div className="flex gap-2">
          {edited && <AdminButton size="sm" variant="ghost" icon={RotateCcw} onClick={() => setAll(defaultRateCard)}>Reset to code defaults</AdminButton>}
          <AdminButton size="sm" variant="primary" icon={Plus} onClick={() => add()}>Add package</AdminButton>
        </div>
      </div>

      {items.length === 0 && (
        <p className="rounded-lg border border-dashed border-aura-200 px-6 py-10 text-center text-sm text-ink-500">
          No packages. Each service will show its pricing label instead.
        </p>
      )}

      {items.map((r, i) => {
        const isOpen = open === r.id;
        const service = effective.services.find((s) => s.key === r.service);
        return (
          <section key={r.id} className="overflow-hidden rounded-lg border border-line bg-ivory-50 shadow-hairline">
            <div className="flex items-center gap-2 pr-3">
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : r.id)}
                className="flex min-w-0 flex-1 items-center gap-4 px-5 py-4 text-left hover:bg-ivory-100 md:px-6">
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-sans text-[0.9375rem] font-semibold text-ink-900">{r.name || "Untitled package"}</span>
                    {r.highlighted && <Star aria-label="Highlighted" className="size-3.5 shrink-0 fill-gold-400 text-gold-500" />}
                  </span>
                  <span className="block truncate text-[0.8125rem] text-ink-500">{service?.name}</span>
                </span>
                <span className="shrink-0 font-semibold text-aura-800 tabular-nums">{formatPrice(r.price)}</span>
                <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-ink-500 transition-transform", isOpen && "rotate-180")} />
              </button>
              <div className="flex shrink-0 gap-0.5">
                <IconBtn label={`Move ${r.name} up`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="size-4" /></IconBtn>
                <IconBtn label={`Move ${r.name} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown className="size-4" /></IconBtn>
              </div>
            </div>

            {isOpen && (
              <div className="grid gap-5 border-t border-line px-5 py-6 md:px-6">
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextInput label="Package name" value={r.name} onChange={(v) => setItem(r.id, { name: v })} maxLength={100} />
                  <SelectInput<ServiceKey> label="Service" value={r.service} onChange={(v) => setItem(r.id, { service: v })} options={serviceOptions} />
                </div>
                <TextArea label="Description" value={r.description} onChange={(v) => setItem(r.id, { description: v })} rows={3} maxLength={600} />

                <fieldset className="rounded-lg border border-line p-4">
                  <legend className="px-1 text-[0.8125rem] font-semibold text-ink-700">Price</legend>
                  <Toggle label="Priced on request" hint="Hide the price and invite an enquiry instead." checked={r.price === null}
                    onChange={(on) => setItem(r.id, { price: on ? null : { amount: 0, currency: "USD", basis: "fixed" } })} />
                  {r.price && (
                    <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_7rem_minmax(0,1fr)]">
                      <TextInput label="Amount" type="number" value={String(r.price.amount)}
                        onChange={(v) => setItem(r.id, { price: { ...r.price!, amount: v === "" ? 0 : Number(v) } })} />
                      <TextInput label="Currency" value={r.price.currency} maxLength={3}
                        onChange={(v) => setItem(r.id, { price: { ...r.price!, currency: v.toUpperCase() } })} hint="USD, NGN…" />
                      <SelectInput<PriceBasis> label="Basis" value={r.price.basis} onChange={(v) => setItem(r.id, { price: { ...r.price!, basis: v } })}
                        options={PRICE_BASES.map((b) => ({ value: b, label: BASIS_LABEL[b] }))} />
                    </div>
                  )}
                  <p className="mt-3 text-xs text-ink-500">Shown as: <strong className="text-ink-700">{formatPrice(r.price)}</strong></p>
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-[14rem_minmax(0,1fr)]">
                  <TextInput label="List heading" value={r.inclusionsTitle ?? ""} placeholder="Package includes"
                    onChange={(v) => setItem(r.id, { inclusionsTitle: v || undefined })} />
                  <div />
                </div>
                <LinesInput label="What’s included" value={r.inclusions} onChange={(v) => setItem(r.id, { inclusions: v })} rows={8} />

                <div className="grid gap-4 rounded-lg border border-line p-4">
                  <Toggle label="Highlight this package" hint="Emphasised on the page. Use for one package per service at most."
                    checked={!!r.highlighted} onChange={(on) => setItem(r.id, { highlighted: on || undefined, highlightLabel: on ? r.highlightLabel : undefined })} />
                  {r.highlighted && (
                    <TextInput label="Highlight label" value={r.highlightLabel ?? ""} placeholder="Most popular"
                      onChange={(v) => setItem(r.id, { highlightLabel: v || undefined })} />
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-[14rem_minmax(0,1fr)]">
                  <TextInput label="Extra block title" value={r.extra?.title ?? ""} placeholder="Optional"
                    onChange={(v) => setItem(r.id, { extra: v || r.extra?.body ? { title: v, body: r.extra?.body ?? "" } : undefined })} />
                  <TextArea label="Extra block text" value={r.extra?.body ?? ""} rows={2}
                    onChange={(v) => setItem(r.id, { extra: v || r.extra?.title ? { title: r.extra?.title ?? "", body: v } : undefined })}
                    hint="A short explained feature, shown with the package. Needs both a title and text." />
                </div>
                <LinesInput label="Notes (fine print)" value={r.notes ?? []} onChange={(v) => setItem(r.id, { notes: v.length ? v : undefined })} rows={3} />

                <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-5">
                  <AdminButton size="sm" variant="ghost" icon={Copy} onClick={() => add(r)}>Duplicate</AdminButton>
                  <AdminButton size="sm" variant="danger" icon={Trash2}
                    onClick={() => { if (window.confirm(`Remove “${r.name}” from the rate card? You can restore it from History after publishing, or discard your changes before saving.`)) setAll(items.filter((x) => x.id !== r.id)); }}>
                    Remove package
                  </AdminButton>
                </div>
              </div>
            )}
          </section>
        );
      })}
      {edited && <p className="pt-1 text-xs text-ink-500"><Pill tone="warn">Edited</Pill> The rate card differs from the code defaults.</p>}
    </div>
  );
}

function IconBtn({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick}
      className="grid size-8 place-items-center rounded-md text-ink-500 hover:bg-aura-50 hover:text-aura-800 disabled:opacity-30 disabled:hover:bg-transparent [&_svg]:pointer-events-none">
      {children}
    </button>
  );
}
