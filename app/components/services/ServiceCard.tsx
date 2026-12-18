import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { cn } from "~/lib/cn";
import type { Service } from "~/types/content";
import { serviceIcons } from "./serviceIcons";

interface ServiceCardProps {
  service: Service;
  /** Zero-based index, shown as a quiet numeral ("01"). */
  index?: number;
  /** Link to the service's section on /services (default true). */
  linked?: boolean;
  className?: string;
}

/**
 * Service overview card: icon, numeral, name, summary and an
 * "Explore service" link to /services#<key>.
 *
 * The whole card is clickable through a stretched link on the title,
 * so it remains a single, clearly labelled tab stop.
 */
export function ServiceCard({ service, index, linked = true, className }: ServiceCardProps) {
  const Icon = serviceIcons[service.key];
  const href = `/services#${service.key}`;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-lg border border-line bg-ivory-50 p-8 md:p-9",
        "transition-[transform,box-shadow,border-color] duration-500 ease-aura",
        linked &&
          "hover:-translate-y-1 hover:border-aura-200 hover:shadow-lift focus-within:border-aura-300",
        // Gold rule that draws in across the top edge on hover
        "before:absolute before:inset-x-9 before:top-0 before:h-px before:origin-left before:scale-x-0 before:bg-gold-500 before:transition-transform before:duration-500 before:ease-aura",
        linked && "hover:before:scale-x-100",
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <span className="inline-flex size-13 items-center justify-center rounded-md bg-aura-50 text-aura-700 ring-1 ring-aura-100 transition-colors duration-500 ease-aura group-hover:bg-aura-700 group-hover:text-ivory-50 group-hover:ring-aura-700">
          <Icon aria-hidden className="size-6" strokeWidth={1.5} />
        </span>
        {index !== undefined && (
          <span className="font-display text-sm text-gold-700 tabular-nums">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>

      <h3 className="mt-8 text-display-4">
        {linked ? (
          <Link to={href} className="outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-aura-600">
            {service.name}
          </Link>
        ) : (
          service.name
        )}
      </h3>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-500">{service.summary}</p>

      {service.deliverables.length > 0 && (
        <ul className="mt-6 space-y-2 border-t border-line pt-6 text-sm text-ink-700">
          {service.deliverables.map((d) => (
            <li key={d} className="flex gap-3">
              <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-gold-500" />
              {d}
            </li>
          ))}
        </ul>
      )}

      {linked && (
        <span aria-hidden className="mt-auto inline-flex items-center gap-2 pt-8 text-sm font-semibold text-aura-700">
          Explore service
          <ArrowRight className="size-4 transition-transform duration-300 ease-aura group-hover:translate-x-1" />
        </span>
      )}
    </article>
  );
}
