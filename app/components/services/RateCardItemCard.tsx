import { Check } from "lucide-react";
import { primaryCta } from "~/config/site";
import { cn } from "~/lib/cn";
import { formatPrice } from "~/lib/format";
import type { RateCardItem } from "~/types/content";
import { Badge } from "~/components/ui/Badge";
import { Button } from "~/components/ui/Button";

/**
 * A single package or rate on the rate card.
 * `highlighted` items use the deep-purple surface to stand out.
 */
export function RateCardItemCard({ item }: { item: RateCardItem }) {
  const dark = item.highlighted;
  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-lg border p-8",
        dark
          ? "border-aura-800 bg-aura-900 text-aura-200 shadow-lift"
          : "border-line bg-ivory-50 text-ink-500",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className={cn("text-display-4", dark && "text-ivory-50")}>{item.name}</h3>
        {dark && <Badge tone="gold">Recommended</Badge>}
      </div>
      <p className="mt-3 text-sm">{item.description}</p>

      <p className={cn("mt-8 font-display text-display-3", dark ? "text-ivory-50" : "text-aura-800")}>
        {formatPrice(item.price)}
      </p>
      {item.timeline && <p className="mt-1 text-xs uppercase tracking-[0.14em]">Typical timeline: {item.timeline}</p>}

      {item.inclusions.length > 0 && (
        <ul className={cn("mt-8 space-y-3 border-t pt-8 text-sm", dark ? "border-line-dark" : "border-line")}>
          {item.inclusions.map((inc) => (
            <li key={inc} className="flex gap-3">
              <Check aria-hidden className={cn("mt-0.5 size-4 shrink-0", dark ? "text-gold-300" : "text-gold-500")} />
              <span className={dark ? "text-aura-100" : "text-ink-700"}>{inc}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto pt-10">
        <Button href={primaryCta.to} variant={dark ? "inverse" : "secondary"} className="w-full">
          Discuss this package
        </Button>
      </div>
    </article>
  );
}
