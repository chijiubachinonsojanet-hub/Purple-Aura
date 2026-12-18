import { Check, Info } from "lucide-react";
import { cn } from "~/lib/cn";
import { formatPrice } from "~/lib/format";
import type { RateCardItem } from "~/types/content";
import { Badge } from "~/components/ui/Badge";
import { Button } from "~/components/ui/Button";

interface RateCardItemCardProps {
  item: RateCardItem;
  /** Where "Get started" leads, e.g. /contact?topic=new-website. */
  ctaHref?: string;
  /** Lay the inclusions out in two columns (for long lists on wide cards). */
  columns?: 1 | 2;
}

/**
 * A package on the rate card: name, price, description, inclusions,
 * optional explained block and fine print, and a call to action.
 * `highlighted` packages use the deep-purple surface.
 */
export function RateCardItemCard({ item, ctaHref = "/contact", columns = 1 }: RateCardItemCardProps) {
  const dark = !!item.highlighted;
  const priceLabel = item.price?.basis === "from" ? "Starting price" : "Package price";
  return (
    <article
      aria-labelledby={`pkg-${item.id}`}
      className={cn(
        "relative flex h-full flex-col rounded-xl border p-7 sm:p-9",
        dark ? "border-aura-800 bg-aura-900 text-aura-200 shadow-lift" : "border-line bg-white text-ink-500 shadow-soft",
      )}
    >
      {dark && <span aria-hidden className="absolute inset-x-9 top-0 h-px bg-gradient-to-r from-transparent via-gold-300 to-transparent" />}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 id={`pkg-${item.id}`} className={cn("text-display-4", dark ? "text-ivory-50" : "text-ink-900")}>
          {item.name}
        </h3>
        {dark && item.highlightLabel && <Badge tone="gold">{item.highlightLabel}</Badge>}
      </div>

      <p className="mt-6">
        <span className={cn("block text-[0.6875rem] font-semibold uppercase tracking-[0.16em]", dark ? "text-aura-300" : "text-ink-500")}>
          {priceLabel}
        </span>
        <span className={cn("mt-1 block font-display text-display-2 leading-none", dark ? "text-ivory-50" : "text-aura-800")}>
          {formatPrice(item.price)}
        </span>
      </p>
      <p className={cn("mt-5 text-[0.9375rem] leading-relaxed", dark ? "text-aura-100" : "text-ink-700")}>{item.description}</p>

      {item.inclusions.length > 0 && (
        <div className={cn("mt-8 border-t pt-7", dark ? "border-line-dark" : "border-line")}>
          <h4 className={cn("text-xs font-semibold uppercase tracking-[0.14em]", dark ? "text-gold-300" : "text-gold-700")}>
            {item.inclusionsTitle ?? "Package includes"}
          </h4>
          <ul className={cn("mt-5 grid gap-x-8 gap-y-3 text-sm", columns === 2 && "sm:grid-cols-2")}>
            {item.inclusions.map((inc) => (
              <li key={inc} className="flex gap-3">
                <Check aria-hidden strokeWidth={2.25} className={cn("mt-0.5 size-4 shrink-0", dark ? "text-gold-300" : "text-gold-500")} />
                <span className={dark ? "text-aura-100" : "text-ink-700"}>{inc}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {item.extra && (
        <div className={cn("mt-8 rounded-lg p-5", dark ? "bg-aura-800/60" : "bg-aura-50")}>
          <h4 className={cn("font-display text-lg", dark ? "text-ivory-50" : "text-ink-900")}>{item.extra.title}</h4>
          <p className={cn("mt-2 text-sm leading-relaxed", dark ? "text-aura-100" : "text-ink-700")}>{item.extra.body}</p>
        </div>
      )}

      {item.notes && item.notes.length > 0 && (
        <ul className={cn("mt-6 space-y-2 text-xs leading-relaxed", dark ? "text-aura-300" : "text-ink-500")}>
          {item.notes.map((n) => (
            <li key={n} className="flex gap-2">
              <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
              <span>{n}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto pt-9">
        <Button href={ctaHref} variant={dark ? "inverse" : "primary"} className="w-full" arrow>
          Get started<span className="sr-only">: {item.name}</span>
        </Button>
      </div>
    </article>
  );
}
